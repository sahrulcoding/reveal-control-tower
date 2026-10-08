"""Versioned deterministic TL sandbox inputs. Never original cedant observations."""

from calendar import monthrange
from copy import deepcopy
from datetime import date, datetime, timedelta
from decimal import Decimal
from hashlib import sha256
import json
from demo.source_data import RECORDS, CLAIM_AMOUNT, BANK_AMOUNT, INITIAL_CLOCK, BANK_AT
from demo.calculations import calculate, expected_premium

VERSION = "tl-portfolio-v2.1"
PERIOD_IDS = [
    f"{y}-Q{q}"
    for y, q in [(2025, 1), (2025, 2), (2025, 3), (2025, 4), (2026, 1), (2026, 2)]
]
ACCOUNT_IDS = ["DEMO-ACCT-01", "SANDBOX-CK-TL"]


def fixture(account_id: str, period_id: str) -> dict:
    if account_id not in ACCOUNT_IDS or period_id not in PERIOD_IDS:
        raise ValueError("No registered TL fixture")
    year, quarter = int(period_id[:4]), int(period_id[-1])
    cutoff = date(year, quarter * 3, monthrange(year, quarter * 3)[1])
    canonical = account_id == ACCOUNT_IDS[0] and period_id == "2026-Q2"
    index = PERIOD_IDS.index(period_id)
    cedant = ACCOUNT_IDS.index(account_id)
    tag = f"SYN-{'BH' if not cedant else 'CK'}-TL-{year}Q{quarter}"
    if canonical:
        records = deepcopy(RECORDS)
        claim = {
            "id": "SYN-CLM-001",
            "amount": str(CLAIM_AMOUNT),
            "inception": "2025-07-01",
            "event": "2026-06-10",
            "reported": "2026-06-15",
        }
        clock, bank_at, bank_amount = INITIAL_CLOCK, BANK_AT, BANK_AMOUNT
        dataset_id = "canonical-tl-synthetic-v1"
    else:
        records = []
        for row in range(4 + (index + cedant) % 4):
            age = 24 + (row * 7 + index * 3 + cedant * 5) % 37
            sex = "F" if (row + index + cedant) % 2 else "M"
            rate = (
                Decimal("0.65")
                + Decimal(age) * Decimal("0.012")
                + (Decimal("0.08") if sex == "M" else 0)
            )
            amount = (80 + row * 35 + index * 11 + cedant * 28) * 1_000_000
            entry = dict(
                id=f"{tag}-P{row+1:03}",
                source_standard_premium="0",
                extra_premium=str(2500 if row % 3 == 1 else 0),
                reinsured_amount=str(amount),
                rate_per_mille=str(rate),
                period_factor="0.25",
                source_reference=f"{VERSION} · {tag} premium file · row {row+2}",
                age=age,
                sex=sex,
            )
            expected = expected_premium(entry)
            # Declared fixture exceptions: first row underreported; a subset has a second overreported row.
            mismatch = (
                (8000 + index * 1000 + cedant * 3000)
                if row == 0 and (index + cedant) % 3 != 0
                else (-4000 if row == 2 and index % 2 == 0 else 0)
            )
            entry["source_standard_premium"] = str(expected - mismatch)
            records.append(entry)
        occurred = cutoff - timedelta(days=18)
        inception = occurred.replace(
            year=occurred.year - (3 if (index + cedant) % 3 == 0 else 1)
        )
        claim = {
            "id": f"{tag}-C001",
            "amount": str(18000 + index * 4500 + cedant * 7000),
            "inception": inception.isoformat(),
            "event": occurred.isoformat(),
            "reported": (occurred + timedelta(days=4)).isoformat(),
        }
        clock = datetime.fromisoformat(
            (cutoff + timedelta(days=11)).isoformat() + "T16:00:00+07:00"
        )
        bank_at = datetime.fromisoformat(
            (cutoff + timedelta(days=12)).isoformat() + "T09:00:00+07:00"
        )
        # Future receipt is separate evidence. One explicit excess receipt demonstrates unmatched residual.
        bank_amount = int(
            calculate(
                records, {}, int(claim["amount"]), None, None, False
            ).expected_statement
        ) + (5000 if cedant and period_id == "2026-Q1" else 0)
        dataset_id = f"{VERSION}/{tag}"
    payload = dict(
        records=records,
        claim=claim,
        cutoff=cutoff.isoformat(),
        clock=clock.isoformat(),
        bank_at=bank_at.isoformat(),
        bank_amount=bank_amount,
        dataset_id=dataset_id,
        bank_reference="SYN-BANK-001" if canonical else f"{tag}-BANK001",
        received_at=(clock - timedelta(days=1 if canonical else 8 - index % 4))
        .replace(hour=9, minute=0)
        .isoformat(),
        observed_at=(clock - timedelta(days=0 if canonical else 7 - index % 4))
        .replace(hour=9, minute=15)
        .isoformat(),
    )
    payload["source_hash"] = sha256(
        json.dumps(payload, sort_keys=True, separators=(",", ":")).encode()
    ).hexdigest()
    return payload
