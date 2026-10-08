from dataclasses import dataclass, field
from datetime import datetime
from .source_data import INITIAL_CLOCK, BANK_AT, BANK_AMOUNT, RECORDS, CLAIM_AMOUNT
from copy import deepcopy
from .models import AuditEvent


@dataclass
class DemoState:
    account_id: str = "DEMO-ACCT-01"
    cycle_id: str = "DEMO-ACCT-01@2026-Q2"
    records: list[dict] = field(default_factory=lambda: deepcopy(RECORDS))
    claim_basis: dict = field(
        default_factory=lambda: {
            "id": "SYN-CLM-001",
            "amount": str(CLAIM_AMOUNT),
            "inception": "2025-07-01",
            "event": "2026-06-10",
            "reported": "2026-06-15",
        }
    )
    cutoff: str = "2026-06-30"
    initial_clock: datetime = INITIAL_CLOCK
    observed_at: datetime = INITIAL_CLOCK
    source_received_at: datetime = INITIAL_CLOCK
    bank_at: datetime = BANK_AT
    expected_bank_amount: int = BANK_AMOUNT
    bank_reference: str = "SYN-BANK-001"
    dataset_id: str = "canonical-tl-synthetic-v1"
    source_hash: str = ""
    premium_classification: str = "SYNTHETIC SANDBOX DATA"
    imports: list[dict] = field(default_factory=list)
    active_import_id: str | None = None
    released_versions: list[dict] = field(default_factory=list)
    revision: int = 0
    generation: int = 1
    clock: datetime = INITIAL_CLOCK
    overrides: dict[str, int] = field(default_factory=dict)
    claim_reviewed_at: str | None = None
    reconciliation_reviewed_at: str | None = None
    signed_off_at: str | None = None
    released_at: str | None = None
    bank_available: bool = False
    bank_amount: int | None = None
    allocation: int | None = None
    events: list[AuditEvent] = field(default_factory=list)
    notice: str = (
        "Canonical synthetic scenario. Inspect the premium blocker before release."
    )

    @property
    def run_id(self) -> str:
        return f"demo-run-{self.generation:02d}"
