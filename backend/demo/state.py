from dataclasses import dataclass, field
from datetime import datetime
from .source_data import INITIAL_CLOCK
from .models import AuditEvent


@dataclass
class DemoState:
    account_id: str = "DEMO-ACCT-01"
    cycle_id: str = "DEMO-ACCT-01@2026-Q2"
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
