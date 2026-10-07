"""Single canonical synthetic account. Rates/amounts are not imported case data."""

from datetime import datetime

INITIAL_CLOCK = datetime.fromisoformat("2026-07-11T16:00:00+07:00")
BANK_AT = datetime.fromisoformat("2026-07-12T09:00:00+07:00")
BANK_AMOUNT = 442500
CLAIM_AMOUNT = 100000
RECORDS = [
    dict(
        id="SYN-POL-001",
        source_standard_premium="100000",
        extra_premium="0",
        reinsured_amount="100000000",
        rate_per_mille="1.2",
        period_factor="1.0",
        source_reference="Demo premium bordereau · row 1 · standard_premium",
    ),
    dict(
        id="SYN-POL-002",
        source_standard_premium="200000",
        extra_premium="0",
        reinsured_amount="200000000",
        rate_per_mille="1.0",
        period_factor="1.0",
        source_reference="Demo premium bordereau · row 2 · standard_premium",
    ),
    dict(
        id="SYN-POL-003",
        source_standard_premium="300000",
        extra_premium="0",
        reinsured_amount="300000000",
        rate_per_mille="1.0",
        period_factor="1.0",
        source_reference="Demo premium bordereau · row 3 · standard_premium",
    ),
]
PREMIUM_RULE = dict(
    label="DEMO RULE — synthetic",
    reference="UI_UX_MASTER_SPEC.md O.4 · DEMO-PREM-01",
    caveat="Invented TL rate configuration, not the case rate table. Integer IDR rounded half-up is a demo assumption.",
)
COMMISSION_RULE = dict(
    label="CASE RULE — Term Life",
    reference="Case Semifinal ABCC · S1 p.11 · item 10",
    caveat="12.5% of standard risk premium; extra premium excluded. No facultative business in this synthetic scope.",
)
CONTROL_RULE = dict(
    label="DEMO CONTROL DESIGN",
    reference="REVEAL functional demo control contract",
    caveat="Gate order and sign-off workflow are demonstration assumptions, not verified case policy.",
)
