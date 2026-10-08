from datetime import datetime, timedelta, timezone, date
from copy import deepcopy
from threading import RLock
from time import monotonic
from fastapi import HTTPException
from .calculations import calculate, expected_premium, contestability_window
from .models import (
    AuditEvent,
    CalculationTrace,
    Claim,
    ControlSummary,
    Gate,
    Pipeline,
    Provenance,
    Record,
    RuleSource,
    Scope,
    Snapshot,
    Source,
    Stage,
    TimelineReference,
    ValidationResult,
)
from .source_data import (
    BANK_AMOUNT,
    BANK_AT,
    CLAIM_AMOUNT,
    COMMISSION_RULE,
    CONTROL_RULE,
    INITIAL_CLOCK,
    PREMIUM_RULE,
    RECORDS,
)
from .state import DemoState

LOCK = RLock()
SESSIONS: dict[str | tuple[str, str], DemoState] = {}
LAST_ACCESS: dict[str, float] = {}
MAX_CYCLE_STATES = 100
SESSION_IDLE_SECONDS = 1800


def expire_idle_sessions(now: float) -> None:
    """Reclaim whole inactive browser sessions, never evict an active account cycle."""
    owners = {key[0] if isinstance(key, tuple) else key for key in SESSIONS}
    for owner in list(LAST_ACCESS):
        if owner not in owners:
            LAST_ACCESS.pop(owner)
    expired = {owner for owner, at in LAST_ACCESS.items()
               if now - at >= SESSION_IDLE_SECONDS}
    for key in list(SESSIONS):
        owner = key[0] if isinstance(key, tuple) else key
        if owner in expired:
            SESSIONS.pop(key)
    for owner in expired:
        LAST_ACCESS.pop(owner)
    if expired:
        # Late import avoids the existing intake -> service dependency cycle.
        from operations.intake import PREVIEWS
        for preview_id, preview in list(PREVIEWS.items()):
            if preview["session"] in expired:
                PREVIEWS.pop(preview_id)


def initial_state(
    account_id="DEMO-ACCT-01", cycle_id="DEMO-ACCT-01@2026-Q2"
) -> DemoState:
    from operations.datasets import fixture

    data = fixture(account_id, cycle_id.split("@", 1)[1])
    state = DemoState(
        account_id=account_id,
        cycle_id=cycle_id,
        records=deepcopy(data["records"]),
        claim_basis=deepcopy(data["claim"]),
        cutoff=data["cutoff"],
        initial_clock=datetime.fromisoformat(data["clock"]),
        clock=datetime.fromisoformat(data["clock"]),
        observed_at=datetime.fromisoformat(data["observed_at"]),
        source_received_at=datetime.fromisoformat(data["received_at"]),
        bank_at=datetime.fromisoformat(data["bank_at"]),
        expected_bank_amount=data["bank_amount"],
        bank_reference=data["bank_reference"],
        dataset_id=data["dataset_id"],
        source_hash=data["source_hash"],
    )

    for timestamp, action, entity in [
        (
            state.observed_at.isoformat(),
            "Validation identified a premium blocker",
            state.records[0]["id"],
        ),
        (
            (state.observed_at + timedelta(minutes=1)).isoformat(),
            "Claim flagged for contestability review",
            state.claim_basis["id"],
        ),
    ]:
        state.events.append(
            AuditEvent(
                account_id=state.account_id,
                cycle_id=state.cycle_id,
                id=f"DEMO-EVT-{len(state.events)+1:03d}",
                sequence=len(state.events) + 1,
                run_id=state.run_id,
                timestamp=timestamp,
                recorded_at=None,
                actor="System",
                action=(
                    action
                    if account_id == "DEMO-ACCT-01" and cycle_id.endswith("2026-Q2")
                    else (
                        "Premium rules evaluated"
                        if entity == state.records[0]["id"]
                        else "Claim contestability window assessed"
                    )
                ),
                entity=entity,
                previous={},
                current={
                    "status": (
                        (
                            "blocked"
                            if any(r.status == "blocked" for r in validation(state))
                            else "passed"
                        )
                        if entity == state.records[0]["id"]
                        else (
                            "review_required"
                            if contestability_window(
                                state.claim_basis["inception"],
                                state.claim_basis["event"],
                            )[0]
                            else "passed"
                        )
                    )
                },
                reason="Canonical synthetic scenario event, not a real employee action.",
                source="DEMO DATA — synthetic",
                demo_marker="DEMO DATA — synthetic",
            )
        )
    return state


def get_state(
    session: str, account_id="DEMO-ACCT-01", cycle_id="DEMO-ACCT-01@2026-Q2"
) -> DemoState:
    # The original /demo API and first account workspace share the same state.
    # Other cycles use tuple keys; session IDs cannot collide with cycle keys.
    with LOCK:
        now = monotonic()
        expire_idle_sessions(now)
        # Reserve a full portfolio for each admitted browser. Otherwise a ninth
        # browser could create four cycles then fail midway through /portfolio.
        from portfolio.catalog import CYCLES
        owners = {key[0] if isinstance(key, tuple) else key for key in SESSIONS}
        if session not in owners and (len(owners) + 1) * len(CYCLES) > MAX_CYCLE_STATES:
            raise HTTPException(
                503,
                "Sandbox is at capacity. Inactive sessions expire after 30 minutes. Try again later; active work has been preserved.",
                headers={"Retry-After": "60"},
            )
        key = session if cycle_id == "DEMO-ACCT-01@2026-Q2" else (session, cycle_id)
        if key not in SESSIONS:
            if len(SESSIONS) >= MAX_CYCLE_STATES:
                raise HTTPException(503, "Sandbox cycle capacity reached. Try again later.",
                                    headers={"Retry-After": "60"})
            SESSIONS[key] = initial_state(account_id, cycle_id)
        LAST_ACCESS[session] = now
        return SESSIONS[key]


def validation(state: DemoState) -> list[ValidationResult]:
    results = []
    for index, record in enumerate(state.records):
        original = int(record["source_standard_premium"])
        controlled = state.overrides.get(record["id"], original)
        expected = expected_premium(record)
        difference = expected - controlled
        results.append(
            ValidationResult(
                id="DEMO-EX-01" if index == 0 else f"DEMO-VAL-{index+1:02d}",
                rule_id="DEMO-PREM-01",
                rule_name="Standard premium agrees with supplied TL rate basis",
                severity="blocking",
                record_id=record["id"],
                source_value=str(original),
                controlled_value=str(controlled),
                expected_value=str(expected),
                difference=str(difference),
                status="blocked" if difference else "passed",
                workflow_state=(
                    "needs_review"
                    if difference
                    else "resolved" if record["id"] in state.overrides else "passed"
                ),
                reason=(
                    "Controlled value differs from the expected supplied TL rate calculation."
                    if difference
                    else "Controlled value agrees with the supplied TL rate basis; original source retained."
                ),
                rule_source=RuleSource(
                    **(
                        dict(
                            label="IMPORTED DATA — supplied rate parameters",
                            reference=f"Accepted CSV · SHA256 {state.source_hash}",
                            caveat="User-supplied rates are not verified original treaty/actuarial tables. Calculated in the TL pilot sandbox only.",
                        )
                        if state.active_import_id
                        else PREMIUM_RULE
                    )
                ),
                evidence=[
                    record["source_reference"],
                    (
                        "User-supplied reinsured amount, rate and explicit period factor; authority unverified"
                        if state.active_import_id
                        else "Synthetic reinsured amount, rate and explicit period factor"
                    ),
                ],
                evaluated_at=state.clock.isoformat(),
            )
        )
    return results


def financial(state: DemoState):
    result = calculate(
        state.records,
        state.overrides,
        int(state.claim_basis["amount"]),
        state.bank_amount,
        state.allocation,
        bool(state.reconciliation_reviewed_at),
    )
    return result.model_copy(
        update={
            "applied_premium_effect": str(
                int(result.controlled_premium) - int(result.source_premium)
            ),
            "applied_commission_effect": str(
                int(result.source_commission) - int(result.controlled_commission)
            ),
            "bank_statement_difference": (
                None
                if result.bank_received is None or not state.released_at
                else str(int(result.bank_received) - int(result.controlled_statement))
            ),
        }
    )


def gate(
    state: DemoState,
    id: str,
    label: str,
    passed: bool,
    reason: str,
    dependency=None,
    pending="attention",
    action=None,
    eligible=False,
    evidence=None,
):
    return Gate(
        id=id,
        label=label,
        status="passed" if passed else pending,
        reason=reason,
        evidence=evidence or ["DEMO CONTROL DESIGN · fixed synthetic scenario"],
        dependency=dependency or [],
        updated_at=state.clock.isoformat(),
        action=action,
        eligible=eligible and not passed,
    )


def sources_for(state: DemoState) -> list[Source]:
    return [
        Source(
            id=id,
            name=name,
            kind=kind,
            available=available,
            required_for=purpose,
            mapping_status="mapped" if available else "not_available",
            account_id=state.account_id,
            cycle_id=state.cycle_id,
            classification=(
                state.premium_classification
                if id == "premium"
                else (
                    "CALCULATED RESULT"
                    if id == "statement"
                    else "SYNTHETIC SANDBOX DATA"
                )
            ),
            record_count=count,
            available_at=at,
            reference=reference,
            evidence=(
                "Uploaded CSV premium input; other source categories remain synthetic."
                if state.active_import_id and id == "premium"
                else "Versioned synthetic source; no original case annex imported."
            ),
        )
        for id, name, kind, available, purpose, count, at, reference in [
            (
                "premium",
                "Premium bordereau",
                "premium",
                bool(state.records),
                "release",
                len(state.records),
                state.source_received_at.isoformat(),
                f"{state.dataset_id} · {len(state.records)} premium rows · SHA256 {state.source_hash}",
            ),
            (
                "claims",
                "Claims register",
                "claims",
                state.claim_basis["amount"] is not None,
                "release",
                1,
                state.source_received_at.isoformat(),
                f"{state.dataset_id} · {state.claim_basis["id"]}",
            ),
            (
                "statement",
                "Draft statement",
                "statement",
                bool(state.records) and state.claim_basis["amount"] is not None,
                "release",
                1,
                state.source_received_at.isoformat(),
                "Demo draft RK · original source basis",
            ),
            (
                "bank",
                "Bank movement",
                "bank",
                state.bank_available,
                "settlement",
                1,
                state.bank_at.isoformat(),
                f"{state.bank_reference} · synthetic bank receipt",
            ),
        ]
    ]


def controls(state: DemoState, results: list[ValidationResult], f):
    sources = sources_for(state)
    sources_passed = all(
        source.available for source in sources if source.required_for == "release"
    )
    mapped_fields = {
        "id",
        "source_standard_premium",
        "extra_premium",
        "reinsured_amount",
        "rate_per_mille",
        "period_factor",
        "source_reference",
    }
    mapping_passed = (
        bool(state.records)
        and all(mapped_fields.issubset(record) for record in state.records)
        and state.claim_basis["amount"] is not None
    )
    premium_passed = all(result.status == "passed" for result in results)
    claim_passed = not contestability_window(
        state.claim_basis["inception"], state.claim_basis["event"]
    )[0] or bool(state.claim_reviewed_at)
    recon_passed = (
        bool(state.reconciliation_reviewed_at) and f.reconciliation_difference == "0"
    )
    prerequisites = (
        sources_passed
        and mapping_passed
        and premium_passed
        and claim_passed
        and recon_passed
    )
    release = [
        gate(
            state,
            "source-completeness",
            "Release sources available",
            sources_passed,
            "Premium, claim and draft statement are present in the synthetic dataset. Bank evidence belongs to settlement.",
            evidence=[
                f"{sum(source.available for source in sources if source.required_for=='release')} release sources available · source manifest"
            ],
        ),
        gate(
            state,
            "mapping",
            "Source mapping complete",
            mapping_passed,
            "All included synthetic records have the fields used by the demo rules.",
            evidence=[
                "Demo mapping schema · standard premium, reinsured amount, rate, claim"
            ],
        ),
        gate(
            state,
            "premium-validation",
            "Premium validation",
            premium_passed,
            (
                "No remaining premium mismatch."
                if premium_passed
                else "SYN-POL-001 differs from the expected premium basis."
            ),
            ["mapping"],
            "blocked",
            "/demo/exceptions/DEMO-EX-01/apply-correction",
            not premium_passed,
            [f"TL-PREM-01 · {len(results)} evaluated records"],
        ),
        gate(
            state,
            "claims-review",
            "Claim review recorded",
            claim_passed,
            (
                "Human demo review recorded; not automatic claim approval."
                if claim_passed
                else f"{state.claim_basis["id"]} requires a human review record."
            ),
            ["source-completeness"],
            action=f"/demo/claims/{state.claim_basis["id"]}/review",
            eligible=True,
            evidence=["Contestability flag · claim dates"],
        ),
        gate(
            state,
            "reconciliation-review",
            "Statement difference reviewed",
            recon_passed,
            (
                "Controlled statement agrees with the expected basis and the difference was reviewed."
                if recon_passed
                else "Review the draft-to-controlled bridge after premium validation passes."
            ),
            ["premium-validation"],
            "not_started",
            "/demo/reconciliation/review",
            premium_passed,
            ["Calculated statement bridge · original draft retained"],
        ),
        gate(
            state,
            "analyst-sign-off",
            "Analyst demo sign-off",
            bool(state.signed_off_at),
            (
                "Demo analyst sign-off recorded."
                if state.signed_off_at
                else "Sign-off requires every preceding release control to pass."
            ),
            [
                "source-completeness",
                "mapping",
                "premium-validation",
                "claims-review",
                "reconciliation-review",
            ],
            "not_started",
            "/demo/sign-off",
            prerequisites,
        ),
    ]
    satisfied = sum(item.status == "passed" for item in release)
    release_status = (
        "released"
        if state.released_at
        else (
            "blocked"
            if any(item.status == "blocked" for item in release)
            else (
                "ready_for_approval" if satisfied == len(release) else "review_required"
            )
        )
    )
    allocated = state.allocation is not None
    zero_residual = (
        bool(state.released_at)
        and state.bank_available
        and allocated
        and f.residual == "0"
    )
    settlement = [
        gate(
            state,
            "statement-released",
            "Statement released",
            bool(state.released_at),
            (
                "Demo statement release recorded."
                if state.released_at
                else "Settlement requires a released statement."
            ),
            pending="not_started",
            evidence=["Recorded demo release event"],
        ),
        gate(
            state,
            "bank-received",
            "Bank evidence available",
            state.bank_available,
            (
                "Synthetic bank movement is now available."
                if state.bank_available
                else f"Bank receipt is dated {state.bank_at.isoformat()}, after the current demo snapshot."
            ),
            ["statement-released"],
            "not_started",
            "/demo/scenario/advance-bank",
            bool(state.released_at),
            ["SYN-BANK-001 · future scenario receipt"],
        ),
        gate(
            state,
            "allocation",
            "Bank movement allocated",
            allocated,
            (
                "Bank movement allocated to the released statement."
                if allocated
                else "Allocation requires release and bank evidence."
            ),
            ["statement-released", "bank-received"],
            "not_started",
            "/demo/reconciliation/allocate",
            bool(state.released_at) and state.bank_available,
        ),
        gate(
            state,
            "unmatched",
            "Residual explained",
            zero_residual,
            (
                "Calculated unallocated residual is zero."
                if zero_residual
                else "Residual is unavailable before bank receipt, and unresolved before allocation."
            ),
            ["allocation"],
            "not_started",
            evidence=["Bank received − allocated statement amount"],
        ),
        gate(
            state,
            "settlement-reconciled",
            "Settlement reconciled",
            zero_residual,
            (
                "Allocation is complete and no unmatched residual remains."
                if zero_residual
                else "Settlement cannot complete until allocation and residual checks pass."
            ),
            ["allocation", "unmatched"],
            "not_started",
        ),
    ]
    settlement_status = (
        "reconciled"
        if zero_residual
        else (
            "allocation_pending"
            if state.bank_available
            else "awaiting_bank" if state.released_at else "not_started"
        )
    )
    return ControlSummary(
        status=release_status,
        satisfied=satisfied,
        required=len(release),
        gates=release,
        recorded_at=state.released_at,
    ), ControlSummary(
        status=settlement_status,
        satisfied=sum(item.status == "passed" for item in settlement),
        required=len(settlement),
        gates=settlement,
    )


def snapshot(state: DemoState) -> Snapshot:
    results, f = validation(state), financial(state)
    release, settlement = controls(state, results, f)
    records = []
    for record, result in zip(state.records, results):
        stage = (
            "on_hold"
            if result.status == "blocked"
            else (
                "cleared"
                if state.signed_off_at
                else "reconciled" if state.reconciliation_reviewed_at else "validated"
            )
        )
        records.append(
            Record(
                **record,
                account_id=state.account_id,
                cycle_id=state.cycle_id,
                classification=state.premium_classification,
                controlled_standard_premium=result.controlled_value,
                expected_standard_premium=result.expected_value,
                stage=stage,
                hold_origin="validated" if stage == "on_hold" else None,
                corrected=record["id"] in state.overrides,
            )
        )
    stages = []
    for id, label in [
        ("received", "Received"),
        ("standardized", "Standardized"),
        ("validated", "Validated"),
        ("reconciled", "Reconciled"),
        ("cleared", "Ready"),
    ]:
        ids = [record.id for record in records if record.stage == id]
        held = [
            record.id
            for record in records
            if record.stage == "on_hold" and record.hold_origin == id
        ]
        stages.append(
            Stage(
                id=id,
                label=label,
                count=len(ids),
                held_count=len(held),
                record_ids=ids,
                held_record_ids=held,
            )
        )
    sources = sources_for(state)
    flagged, window_end = contestability_window(
        state.claim_basis["inception"], state.claim_basis["event"]
    )
    claim = Claim(
        id=state.claim_basis["id"],
        amount=state.claim_basis["amount"],
        inception_date=state.claim_basis["inception"],
        event_date=state.claim_basis["event"],
        reported_date=state.claim_basis["reported"],
        signal="Contestability review" if flagged else "No contestability flag",
        contestability_end=window_end,
        review_required=flagged and not bool(state.claim_reviewed_at),
        reason=(
            "Claim event falls within the 24-month contestability period stated in the case."
            if flagged
            else "Claim event is outside the case 24-month contestability window; no review flag."
        ),
        review_status=(
            "Review recorded"
            if state.claim_reviewed_at
            else "Review required" if flagged else "No review flag"
        ),
        reviewed_at=state.claim_reviewed_at,
        reviewed_by="TA Analyst — Demo" if state.claim_reviewed_at else None,
        evidence=[
            "Demo inception/event/report dates",
            "Supporting claim documents are not imported; demo review acknowledges this limitation.",
        ],
        source_reference=f"{state.dataset_id} · claims row 1 · {state.claim_basis["id"]}",
        rule_source=RuleSource(
            label="CASE RULE — Contestability",
            reference="S1 p.12 item 16 · 24 calendar months from inception",
            caveat="Attention flag only, not fraud/rejection. End-day exclusivity is a demo interpretation; real policy adjudication is not implemented.",
        ),
        adjudication="Not adjudicated. Recording demo review does not approve the claim or change its recognized amount.",
    )
    traces = [
        CalculationTrace(
            id="premium",
            title="Expected premium",
            source_value=f.source_premium,
            controlled_value=f.controlled_premium,
            expected_value=f.expected_premium,
            formula="Σ (reinsured amount × supplied rate per mille ÷ 1,000 × period factor) + extra premium",
            parameters=[
                f"{r['id']}: IDR {int(r['reinsured_amount']):,} × {r['rate_per_mille']}‰ × {r['period_factor']}"
                for r in state.records
            ],
            rule_source=RuleSource(
                **(
                    dict(
                        label="IMPORTED DATA — supplied rate parameters",
                        reference=f"Accepted CSV · SHA256 {state.source_hash}",
                        caveat="User-supplied rates are not verified original treaty/actuarial tables. Calculated in the TL pilot sandbox only.",
                    )
                    if state.active_import_id
                    else PREMIUM_RULE
                )
            ),
            result=f.expected_premium,
            financial_effect=f.premium_correction,
            evidence=[r.source_reference for r in records],
        ),
        CalculationTrace(
            id="commission",
            title="Controlled commission",
            source_value=f.source_commission,
            controlled_value=f.controlled_commission,
            expected_value=f.expected_commission,
            formula=f"IDR {int(f.controlled_commission_base):,} × 12.5%",
            parameters=[
                f"Controlled standard-risk premium base: IDR {int(f.controlled_commission_base):,}",
                "Commission rate: 12.5%",
                "Extra premium excluded",
            ],
            rule_source=RuleSource(**COMMISSION_RULE),
            result=f.controlled_commission,
            financial_effect=f.commission_effect,
            evidence=["S1 p.11 item 10", "Backend standard-risk premium total"],
        ),
        CalculationTrace(
            id="statement",
            title="Controlled statement",
            source_value=f.draft_statement,
            controlled_value=f.controlled_statement,
            expected_value=f.expected_statement,
            formula=f"IDR {int(f.controlled_premium):,} − IDR {int(f.controlled_commission):,} − IDR {int(f.claim):,}",
            parameters=[
                "Premium less commission less recognized reinsured claim",
                "Expected bridge: premium uplift plus commission effect",
            ],
            rule_source=RuleSource(
                label="DEMO RULE — synthetic",
                reference="UI_UX_MASTER_SPEC.md O.4 · statement arithmetic",
                caveat="TL pilot arithmetic. No taxes, profit commission or facultative lines are supported; extra premium is included in premium and excluded from commission.",
            ),
            result=f.controlled_statement,
            financial_effect=f.net_adjustment,
            evidence=[
                "Computed source and controlled record totals",
                "Recognized claim basis retained",
            ],
        ),
    ]
    available = sum(source.available for source in sources)
    return Snapshot(
        dataset_id=state.dataset_id,
        premium_classification=state.premium_classification,
        source_hash=state.source_hash,
        source_context=(
            "Uploaded premium input + synthetic claim/draft/bank context"
            if state.active_import_id
            else "Versioned synthetic TL fixture; rates and ages are assumptions"
        ),
        released_versions=deepcopy(state.released_versions),
        bank_reference=state.bank_reference,
        bank_receipt_date=(
            state.bank_at.date().isoformat() if state.bank_available else None
        ),
        imports=[
            {k: v for k, v in x.items() if k not in {"raw", "records", "mapping"}}
            for x in state.imports
        ],
        timelines=[
            TimelineReference(
                category=category,
                days_after_cutoff=days,
                due_date=(
                    date.fromisoformat(state.cutoff) + timedelta(days=days)
                ).isoformat(),
            )
            for category, days in [
                ("Bordereau", 30),
                ("Statement", 45),
                ("Settlement", 60),
            ]
        ],
        revision=state.revision,
        scope=Scope(account_id=state.account_id, cycle_id=state.cycle_id),
        provenance=Provenance(
            run_id=state.run_id,
            as_of=state.clock.isoformat(),
            cutoff_date=state.cutoff,
            demo_clock=state.clock.isoformat(),
            sources_available=available,
            sources_required=len(sources),
            source_summary=f"{available}/{len(sources)} demo sources available",
        ),
        assessed_at=state.clock.isoformat(),
        records=records,
        sources=sources,
        validation=results,
        pipeline=[Pipeline(dataset="premium", included=len(records), stages=stages)],
        blocking_count=sum(result.status == "blocked" for result in results),
        quality={
            "releaseSourcesAvailable": sum(
                s.available for s in sources if s.required_for == "release"
            ),
            "releaseSourcesRequired": sum(s.required_for == "release" for s in sources),
            "mappedRecords": len(records) + 1,
            "includedRecords": len(records) + 1,
            "validationPassed": sum(r.status == "passed" for r in results),
            "validationEvaluated": len(results),
        },
        financial=f,
        calculations=traces,
        release=release,
        settlement=settlement,
        claim=claim,
        audit=list(state.events),
        evidence_note="Backend synthetic row locators and rule traces are available. Original source files, exposure and mortality basis are not integrated.",
        notice=state.notice,
    )


def action(
    state: DemoState,
    name: str,
    expected_revision: int,
    reason: str = "",
    record_id: str | None = None,
) -> Snapshot:
    if expected_revision != state.revision:
        raise HTTPException(
            409, "Demo state changed. Refresh the current snapshot before retrying."
        )
    f, results = financial(state), validation(state)
    release, _ = controls(state, results, f)
    previous: dict = {}
    current: dict = {}
    entity, source, title = state.account_id, "DEMO CONTROL DESIGN", ""
    # Validate every prerequisite before touching state, time, revision or history.
    if name == "correct":
        if state.released_at:
            raise HTTPException(
                409,
                "Released statement is frozen. Reset creates a new sandbox run; prior versions remain retained.",
            )
        issue = (
            next((result for result in results if result.record_id == record_id), None)
            if record_id
            else next((r for r in results if r.status == "blocked"), None)
        )
        if issue is None:
            raise HTTPException(409, "No matching unresolved premium exception.")
        if issue.status != "blocked":
            raise HTTPException(409, "This premium exception is already resolved.")
        previous = {
            "controlledPremium": issue.controlled_value,
            "statement": f.controlled_statement,
        }
        state.overrides[issue.record_id] = int(issue.expected_value)
        updated = financial(state)
        current = {
            "controlledPremium": issue.expected_value,
            "statement": updated.controlled_statement,
        }
        entity, source, title = (
            issue.record_id,
            f"DEMO-PREM-01 · {state.premium_classification} · SHA256 {state.source_hash}",
            "Controlled premium correction applied",
        )
    elif name == "claim-review":
        if state.claim_reviewed_at:
            raise HTTPException(409, "Demo claim review has already been recorded.")
        previous = {"review": "required"}
        current = {"review": "recorded", "adjudication": "not_approved"}
        if not contestability_window(
            state.claim_basis["inception"], state.claim_basis["event"]
        )[0]:
            raise HTTPException(409, "This claim has no contestability review flag.")
        entity = state.claim_basis["id"]
        title = "Demo claim review recorded"
    elif name == "recon-review":
        if not all(r.status == "passed" for r in results):
            raise HTTPException(
                409, "Resolve premium validation before reviewing reconciliation."
            )
        if state.reconciliation_reviewed_at:
            raise HTTPException(409, "Reconciliation review is already recorded.")
        if f.reconciliation_difference != "0":
            raise HTTPException(
                409, "Controlled statement still differs from expected basis."
            )
        previous = {"review": "pending"}
        current = {"review": "recorded", "appliedAdjustment": f.applied_adjustment}
        title = "Statement reconciliation reviewed"
    elif name == "sign-off":
        if state.signed_off_at:
            raise HTTPException(409, "Analyst sign-off is already recorded.")
        if any(
            g.status != "passed" for g in release.gates if g.id != "analyst-sign-off"
        ):
            raise HTTPException(
                409, "All preceding release controls must pass before analyst sign-off."
            )
        previous = {"signOff": "pending"}
        current = {"signOff": "recorded"}
        title = "Demo analyst sign-off recorded"
    elif name == "release":
        if state.released_at:
            raise HTTPException(409, "Statement has already been released.")
        if release.satisfied != release.required:
            raise HTTPException(
                409,
                "Statement cannot release while required controls remain unresolved.",
            )
        previous = {"release": release.status}
        current = {"release": "released", "statement": f.controlled_statement}
        title = "Demo statement release recorded"
    elif name == "advance-bank":
        if not state.released_at:
            raise HTTPException(
                409, "Record statement release before advancing to bank receipt."
            )
        if state.bank_available:
            raise HTTPException(409, "Bank receipt is already available.")
        previous = {"bankAvailable": False, "demoClock": state.clock.isoformat()}
        current = {
            "bankAvailable": True,
            "bankReceived": str(state.expected_bank_amount),
            "demoClock": max(state.clock, state.bank_at).isoformat(),
        }
        entity = state.bank_reference
        title = "Demo scenario advanced to bank receipt"
    elif name == "allocate":
        if not state.released_at or not state.bank_available:
            raise HTTPException(
                409,
                "Allocation requires statement release and available bank evidence.",
            )
        if state.allocation is not None:
            raise HTTPException(409, "This bank movement is already allocated.")
        amount = int(f.controlled_statement)
        if amount <= 0:
            raise HTTPException(
                409,
                "Payable or zero statements require a separate outgoing-cash flow, outside this receipt pilot.",
            )
        if state.bank_amount is None or state.bank_amount < amount:
            raise HTTPException(
                409, "Bank evidence is insufficient for full statement allocation."
            )
        previous = {"allocated": None, "residual": str(state.bank_amount)}
        current = {
            "allocated": str(amount),
            "residual": str(state.bank_amount - amount),
        }
        entity = state.bank_reference
        title = "Demo bank movement allocated"
    elif name == "validate":
        previous = {"blockingRecords": sum(r.status == "blocked" for r in results)}
        current = dict(previous)
        source = "DEMO-PREM-01"
        title = "Validation engine rerun"
    elif name == "reset":
        previous = {
            "runId": state.run_id,
            "release": release.status,
            "statement": f.controlled_statement,
        }
        preserved_events, revision, generation = (
            state.events,
            state.revision,
            state.generation,
        )
        fresh = initial_state(state.account_id, state.cycle_id)
        fresh.revision, fresh.generation, fresh.events = (
            revision,
            generation + 1,
            preserved_events,
        )
        fresh.imports, fresh.released_versions = state.imports, state.released_versions
        for accepted in fresh.imports:
            accepted["active"] = False
        state.__dict__.update(fresh.__dict__)
        current = {
            "runId": state.run_id,
            "release": "blocked",
            "controlledOverrides": 0,
        }
        title = "Demo reset to canonical scenario"
    else:
        raise HTTPException(404, "Unsupported demo action.")
    if name == "advance-bank":
        state.clock = max(state.clock, state.bank_at)
        state.bank_available = True
        state.bank_amount = state.expected_bank_amount
    elif name != "reset":
        state.clock += timedelta(minutes=1)
    timestamp = state.clock.isoformat()
    if name == "claim-review":
        state.claim_reviewed_at = timestamp
    if name == "recon-review":
        state.reconciliation_reviewed_at = timestamp
    if name == "sign-off":
        state.signed_off_at = timestamp
    if name == "release":
        state.released_at = timestamp
        value = snapshot(state)
        state.released_versions.append(
            dict(
                id=f"{state.cycle_id}/{state.run_id}/r{state.revision+1}",
                account_id=state.account_id,
                cycle_id=state.cycle_id,
                run_id=state.run_id,
                revision=state.revision + 1,
                released_at=timestamp,
                source_hash=state.source_hash,
                source_classification=state.premium_classification,
                financial=value.financial.model_dump(),
                records=[r.model_dump() for r in value.records],
                evidence=[
                    state.dataset_id,
                    "CASE RULE: TL 12.5% standard-risk commission; synthetic claim context",
                ],
            )
        )
    if name == "allocate":
        state.allocation = int(f.controlled_statement)
    state.revision += 1
    sequence = len(state.events) + 1
    state.events.append(
        AuditEvent(
            account_id=state.account_id,
            cycle_id=state.cycle_id,
            id=f"DEMO-EVT-{sequence:03d}",
            sequence=sequence,
            run_id=state.run_id,
            timestamp=timestamp,
            recorded_at=datetime.now(timezone.utc).isoformat(),
            actor="System" if name == "validate" else "TA Analyst — Demo",
            action=title,
            entity=entity,
            previous=previous,
            current=current,
            reason=reason
            or "Explicit demo action; original source values are preserved.",
            source=source,
            demo_marker="USER / DEMO ACTION",
        )
    )
    state.notice = f"{title}." + (
        f" Controlled statement recalculated to IDR {int(financial(state).controlled_statement):,}."
        if name == "correct"
        else ""
    )
    return snapshot(state)
