"""Bounded UTF-8 CSV pilot. Parsing/mapping never executes formulas or changes a cycle."""

import base64
import binascii
import csv
import io
import re
from copy import deepcopy
from datetime import datetime, timedelta, timezone
from decimal import Decimal, InvalidOperation
from hashlib import sha256
from uuid import uuid4
from fastapi import HTTPException
from demo.calculations import calculate
from demo.models import AuditEvent
from demo.service import get_state, snapshot, LOCK, SESSIONS
from portfolio.service import resolve_cycle, contextual_snapshot
from .models import (
    FieldDefinition,
    ImportPreview,
    UploadRequest,
    CommitRequest,
    RowIssue,
    ImportHistory,
)

MAX_BYTES = 1_048_576
MAX_ROWS = 500
SCHEMA_VERSION = "tl-csv-pilot-v1"
FIELDS = [
    FieldDefinition(
        id=id, label=label, required=required, kind=kind, constraint=constraint
    )
    for id, label, required, kind, constraint in [
        (
            "policy_id",
            "Policy identifier",
            True,
            "identifier",
            "Unique 1–80 safe identifier characters",
        ),
        (
            "standard_premium",
            "Reported standard premium",
            True,
            "integer IDR",
            "0–1,000,000,000,000; no thousands separators",
        ),
        (
            "extra_premium",
            "Extra premium",
            True,
            "integer IDR",
            "0–1,000,000,000,000; excluded from commission",
        ),
        (
            "reinsured_amount",
            "Reinsured amount",
            True,
            "integer IDR",
            "1–1,000,000,000,000",
        ),
        (
            "rate_per_mille",
            "Supplied TL rate per mille",
            True,
            "decimal",
            "0 < rate ≤ 100; up to 6 decimal places",
        ),
        (
            "period_factor",
            "Period factor",
            True,
            "decimal",
            "0 < factor ≤ 1; explicit, never inferred",
        ),
        ("age", "Age", False, "integer", "0–120; optional; not used to look up a rate"),
        ("sex", "Sex", False, "enum", "M/F/U; optional; not used to look up a rate"),
    ]
]
REQUIRED = {f.id for f in FIELDS if f.required}
PREVIEWS: dict[str, dict] = {}
MAX_RETAINED_INPUT_BYTES = 32 * 1024 * 1024
MAX_RETAINED_IMPORT_ROWS = 10_000


def retained_input_bytes():
    # Conservative: accepted previews can reference the same bytes as imports.
    return sum(len(v["raw"]) for v in PREVIEWS.values()) + sum(
        len(source["raw"]) for state in SESSIONS.values() for source in state.imports
    )


def _prune():
    now = datetime.now(timezone.utc)
    for id, value in list(PREVIEWS.items()):
        if value["expires"] < now:
            PREVIEWS.pop(id, None)


def _owned(session, account_id, period, id):
    _prune()
    value = PREVIEWS.get(id)
    if not value or (value["session"], value["account"], value["period"]) != (
        session,
        account_id,
        period,
    ):
        raise HTTPException(
            404,
            "Preview unavailable or expired. Upload the CSV again; no source has been accepted.",
        )
    return value


def _rows(raw: bytes):
    try:
        text = raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        raise HTTPException(
            422, "CSV must use UTF-8 encoding. Binary spreadsheets are not supported."
        )
    if "\0" in text:
        raise HTTPException(422, "Binary/NUL content is not valid CSV.")
    try:
        reader = csv.reader(io.StringIO(text, newline=""), strict=True)
        rows = list(reader)
    except (csv.Error, UnicodeError):
        raise HTTPException(
            422,
            "Malformed CSV quoting or oversized field. Export a plain UTF-8 CSV and retry.",
        )
    if not rows or len(rows) < 2:
        raise HTTPException(422, "CSV requires one header and at least one data row.")
    headers = [h.strip() for h in rows[0]]
    if len(headers) > 32 or any(
        not h or len(h) > 100 or h.startswith(("=", "+", "-", "@")) for h in headers
    ):
        raise HTTPException(
            422,
            "Use 1–32 non-empty headers, at most 100 characters, without formula prefixes.",
        )
    if len({h.casefold() for h in headers}) != len(headers):
        raise HTTPException(
            422, "Duplicate header names are ambiguous. Rename them before mapping."
        )
    data = rows[1:]
    if len(data) > MAX_ROWS:
        raise HTTPException(
            422,
            f"CSV pilot supports at most {MAX_ROWS} data rows. Split the file into a separate verified input; no partial acceptance.",
        )
    if any(len(v) > 1000 for row in data for v in row):
        raise HTTPException(422, "A cell exceeds the 1,000-character pilot limit.")
    return headers, data


def _evaluate(value, mapping):
    headers, rows = value["headers"], value["rows"]
    allowed = {f.id for f in FIELDS}
    if any(field not in allowed for field in mapping):
        raise HTTPException(422, "Mapping contains an unsupported canonical field.")
    selected = [column for column in mapping.values() if column]
    errors = []
    if len(set(selected)) != len(selected):
        errors.append(
            RowIssue(
                row=None,
                field="mapping",
                code="duplicate_mapping",
                message="Each source column can map to one canonical field only.",
            )
        )
    for f in FIELDS:
        if f.required and not mapping.get(f.id):
            errors.append(
                RowIssue(
                    row=None,
                    field=f.id,
                    code="missing_mapping",
                    message="Select a source column for this required field.",
                )
            )
        elif mapping.get(f.id) and mapping[f.id] not in headers:
            errors.append(
                RowIssue(
                    row=None,
                    field=f.id,
                    code="unknown_column",
                    message="Mapped source column is not present in this file.",
                )
            )
    mapped = sum(bool(mapping.get(f)) and mapping[f] in headers for f in REQUIRED)
    complete = not errors
    records = []
    seen = {}
    duplicate_rows = set()
    bad_rows = set()
    for index, row in enumerate(rows, start=2):
        if len(row) != len(headers):
            errors.append(
                RowIssue(
                    row=index,
                    field="row",
                    code="invalid_shape",
                    message="Row has a different number of cells than the header.",
                )
            )
            bad_rows.add(index)
            continue
        raw = dict(zip(headers, row))
        record = {}
        before = len(errors)
        if not complete:
            continue
        for f in FIELDS:
            column = mapping.get(f.id)
            cell = raw.get(column, "").strip() if column else ""
            if not cell:
                if f.required:
                    errors.append(
                        RowIssue(
                            row=index,
                            field=f.id,
                            code="missing_value",
                            message="Required value is missing.",
                        )
                    )
                else:
                    record[f.id] = None
                continue
            try:
                if cell.startswith(("=", "+", "@")):
                    raise ValueError()
                if f.id == "policy_id":
                    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_.:/-]{0,79}", cell):
                        raise ValueError()
                    record[f.id] = cell
                    if cell in seen:
                        duplicate_rows.update((seen[cell], index))
                        errors.append(
                            RowIssue(
                                row=index,
                                field=f.id,
                                code="duplicate",
                                message="Policy identifier appears more than once in this file.",
                            )
                        )
                    else:
                        seen[cell] = index
                elif f.kind in {"integer IDR", "integer"}:
                    if not re.fullmatch(r"\d{1,13}", cell):
                        raise ValueError()
                    number = int(cell)
                    if (
                        number > (120 if f.id == "age" else 1_000_000_000_000)
                        or f.id == "reinsured_amount"
                        and number == 0
                    ):
                        raise ValueError()
                    record[f.id] = number if f.id == "age" else str(number)
                elif f.kind == "decimal":
                    if not re.fullmatch(r"\d{1,3}(?:\.\d{1,6})?", cell):
                        raise ValueError()
                    number = Decimal(cell)
                    if not 0 < number <= (1 if f.id == "period_factor" else 100):
                        raise ValueError()
                    record[f.id] = str(number)
                else:
                    if cell.upper() not in {"M", "F", "U"}:
                        raise ValueError()
                    record[f.id] = cell.upper()
            except (ValueError, InvalidOperation):
                errors.append(
                    RowIssue(
                        row=index,
                        field=f.id,
                        code="invalid_format",
                        message=f.constraint,
                    )
                )
        if len(errors) > before:
            bad_rows.add(index)
        else:
            record["_row"] = index
            records.append(record)
    bad_rows.update(duplicate_rows)
    records = [r for r in records if r["_row"] not in bad_rows]
    canonical = [
        dict(
            id=r["policy_id"],
            source_standard_premium=r["standard_premium"],
            extra_premium=r["extra_premium"],
            reinsured_amount=r["reinsured_amount"],
            rate_per_mille=r["rate_per_mille"],
            period_factor=r["period_factor"],
            age=r["age"],
            sex=r["sex"],
            source_reference=f"CSV {value['file_name']} · SHA256 {value['sha']} · row {r['_row']}",
        )
        for r in records
    ]
    f = calculate(canonical, {}, 0, None, None, False) if canonical else None
    value["mapping"], value["records"] = dict(mapping), canonical
    value["view"] = ImportPreview(
        id=value["id"],
        account_id=value["account"],
        cycle_id=f"{value['account']}@{value['period']}",
        period_id=value["period"],
        file_name=value["file_name"],
        size_bytes=len(value["raw"]),
        sha256=value["sha"],
        uploaded_at=value["uploaded"].isoformat(),
        expires_at=value["expires"].isoformat(),
        base_revision=value["revision"],
        schema_version=SCHEMA_VERSION,
        state=value["state"],
        headers=headers,
        preview_rows=rows[:10],
        fields=FIELDS,
        mapping=mapping,
        mapped_required=mapped,
        required_fields=len(REQUIRED),
        total_rows=len(rows),
        accepted_rows=len(canonical),
        rejected_rows=len(rows) - len(canonical),
        errors=errors,
        can_commit=complete
        and not errors
        and bool(canonical)
        and value["state"] == "preview",
        source_premium=f.source_premium if f else None,
        expected_premium=f.expected_premium if f else None,
        duplicates=len(duplicate_rows),
        missing_values=sum(e.code == "missing_value" for e in errors),
        invalid_formats=sum(
            e.code in {"invalid_format", "invalid_shape"} for e in errors
        ),
        mapping_complete=complete,
        accepted_revision=value.get("accepted_revision"),
    )
    return value["view"].model_copy(deep=True)


def upload(session, account_id, period, request: UploadRequest):
    resolve_cycle(account_id, period)
    name = request.file_name.replace("\\", "/").split("/")[-1]
    if not name.lower().endswith(".csv") or request.media_type not in {
        "text/csv",
        "application/csv",
        "text/plain",
        "application/vnd.ms-excel",
        "",
    }:
        raise HTTPException(
            415,
            "Supported input: plain UTF-8 .csv only. XLSX/XLSM and binary files require a separate safe parser; export CSV for this pilot.",
        )
    try:
        raw = base64.b64decode(request.content_base64, validate=True)
    except (ValueError, binascii.Error):
        raise HTTPException(
            422, "File encoding is invalid. Select the source file again."
        )
    if len(raw) > MAX_BYTES:
        raise HTTPException(413, "CSV exceeds the 1 MiB pilot limit.")
    headers, rows = _rows(raw)
    with LOCK:
        _prune()
        state = get_state(session, account_id, f"{account_id}@{period}")
        if retained_input_bytes() + len(raw) > MAX_RETAINED_INPUT_BYTES:
            raise HTTPException(503, "Sandbox input memory capacity reached. Inactive sessions and previews expire automatically; existing sources are preserved.")
        own = [
            k
            for k, v in PREVIEWS.items()
            if (v["session"], v["account"], v["period"])
            == (session, account_id, period)
        ]
        while len(own) >= 4:
            PREVIEWS.pop(own.pop(0))
        if len(PREVIEWS) >= 48:
            raise HTTPException(
                503, "Preview capacity reached. Existing previews expire in 15 minutes."
            )
        now = datetime.now(timezone.utc)
        id = uuid4().hex
        value = dict(
            id=id,
            session=session,
            account=account_id,
            period=period,
            file_name=name,
            raw=raw,
            sha=sha256(raw).hexdigest(),
            headers=headers,
            rows=rows,
            uploaded=now,
            expires=now + timedelta(minutes=15),
            revision=state.revision,
            state="preview",
        )
        PREVIEWS[id] = value
        defaults = {
            f.id: next((h for h in headers if h.casefold() == f.id), "") for f in FIELDS
        }
        return _evaluate(value, defaults)


def remap(session, account_id, period, id, mapping):
    with LOCK:
        value = _owned(session, account_id, period, id)
        if value["state"] != "preview":
            raise HTTPException(
                409,
                "Accepted source mapping is immutable. Upload a new file for a new controlled revision.",
            )
        return _evaluate(value, mapping)


def history(session, account_id, period):
    resolve_cycle(account_id, period)
    with LOCK:
        _prune()
        state = get_state(session, account_id, f"{account_id}@{period}")
        return ImportHistory(
            previews=[
                v["view"].model_copy(deep=True)
                for v in PREVIEWS.values()
                if (v["session"], v["account"], v["period"])
                == (session, account_id, period)
            ],
            accepted=[
                {k: v for k, v in x.items() if k not in {"raw", "records", "mapping"}}
                for x in state.imports
            ],
        )


def commit(session, account_id, period, id, request: CommitRequest):
    with LOCK:
        value = _owned(session, account_id, period, id)
        account, cycle = resolve_cycle(account_id, period)
        state = get_state(session, account_id, cycle.id)
        if state.released_at:
            raise HTTPException(
                409,
                "Released statement is frozen. Create a new sandbox run before accepting another source; prior released versions remain retained.",
            )
        if (
            state.revision != request.expected_revision
            or value["revision"] != state.revision
        ):
            raise HTTPException(
                409,
                "Cycle changed since preview. Upload again against the current revision; this source has not been accepted.",
            )
        if not value["view"].can_commit or value["state"] != "preview":
            raise HTTPException(
                409,
                "Resolve every mapping/row error before acceptance. No partial import is allowed.",
            )
        if len(state.imports) >= 10:
            raise HTTPException(
                409,
                "Session limit: 10 accepted inputs per cycle. No prior source is discarded; start a fresh session for more inputs.",
            )
        retained_rows = sum(len(source["records"]) for item in SESSIONS.values()
                            for source in item.imports)
        if retained_input_bytes() + len(value["raw"]) > MAX_RETAINED_INPUT_BYTES:
            raise HTTPException(503, "Sandbox input memory capacity reached. Existing sources and this preview are preserved. Try after inactive sessions expire.")
        if retained_rows + len(value["records"]) > MAX_RETAINED_IMPORT_ROWS:
            raise HTTPException(503, "Sandbox retained-row capacity reached. Existing source versions are preserved. Try after inactive sessions expire.")
        prior = snapshot(state)
        metadata = dict(
            id=id,
            file_name=value["file_name"],
            size_bytes=len(value["raw"]),
            sha256=value["sha"],
            uploaded_at=value["uploaded"].isoformat(),
            accepted_at=datetime.now(timezone.utc).isoformat(),
            accepted_rows=len(value["records"]),
            rejected_rows=0,
            total_rows=len(value["rows"]),
            mapped_required=len(REQUIRED),
            required_fields=len(REQUIRED),
            schema_version=SCHEMA_VERSION,
            classification="IMPORTED DATA",
            revision=state.revision + 1,
            active=True,
        )
        for old in state.imports:
            old["active"] = False
        state.imports.append(
            {
                **metadata,
                "raw": value["raw"],
                "records": deepcopy(value["records"]),
                "mapping": dict(value["mapping"]),
            }
        )
        state.records = deepcopy(value["records"])
        state.overrides = {}
        state.active_import_id = id
        state.observed_at = state.clock
        state.source_hash = value["sha"]
        state.dataset_id = f"csv/{id}"
        state.premium_classification = "IMPORTED DATA"
        state.reconciliation_reviewed_at = state.claim_reviewed_at = (
            state.signed_off_at
        ) = None
        state.clock += timedelta(minutes=1)
        state.revision += 1
        current = snapshot(state)
        state.events.append(
            AuditEvent(
                account_id=account_id,
                cycle_id=cycle.id,
                id=f"DEMO-EVT-{len(state.events)+1:03d}",
                sequence=len(state.events) + 1,
                run_id=state.run_id,
                timestamp=state.clock.isoformat(),
                recorded_at=metadata["accepted_at"],
                actor="TA Analyst — Demo",
                action="CSV source accepted into controlled cycle",
                entity=id,
                previous={
                    "revision": prior.revision,
                    "sourceHash": prior.source_hash,
                    "statement": prior.financial.controlled_statement,
                },
                current={
                    "revision": state.revision,
                    "sourceHash": value["sha"],
                    "acceptedRows": len(state.records),
                    "statement": current.financial.controlled_statement,
                },
                reason=request.reason,
                source=f"IMPORTED DATA · {name if (name:=value['file_name']) else 'CSV'} · SHA256 {value['sha']}",
                demo_marker="USER / DEMO ACTION",
            )
        )
        state.notice = "CSV source accepted. Premium validation and calculations refreshed; review/sign-off require a new assessment."
        value["state"], value["accepted_revision"] = "accepted", state.revision
        _evaluate(value, value["mapping"])
        return contextual_snapshot(snapshot(state), account, cycle)
