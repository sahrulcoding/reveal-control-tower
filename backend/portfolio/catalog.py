"""Case scope is a reference catalog, not evidence of actual account statements."""

from datetime import date
from calendar import monthrange
from operations.datasets import fixture
from .models import (
    Account,
    AccountCycle,
    BusinessLine,
    Catalog,
    Cedant,
    ReportingPeriod,
    SourceRecord,
    SourceCoverage,
    TreatyReference,
)

CEDANTS = [
    Cedant(id="bahtera", name="Bahtera Life", reference="Case p.10 item 2"),
    Cedant(id="cakrawala", name="Cakrawala Life", reference="Case p.10 item 2"),
]
BUSINESS_LINES = [
    BusinessLine(
        id=id,
        name=name,
        calculation_supported=id == "term-life",
        reference="Case p.10 item 3",
    )
    for id, name in [
        ("personal-accident", "Personal Accident"),
        ("term-life", "Term Life"),
        ("credit-life", "Credit Life · decreasing benefit"),
        ("individual-bancassurance", "Individual Bancassurance"),
    ]
]
PERIODS = [
    ReportingPeriod(
        id=f"{year}-Q{quarter}",
        label=f"Q{quarter} {year}",
        year=year,
        quarter=quarter,
        start=date(year, quarter * 3 - 2, 1),
        end=date(year, quarter * 3, monthrange(year, quarter * 3)[1]),
    )
    for year, quarter in [
        (2025, 1),
        (2025, 2),
        (2025, 3),
        (2025, 4),
        (2026, 1),
        (2026, 2),
    ]
]
TREATIES = [
    TreatyReference(
        id=id,
        name="TL sandbox reference",
        cedant_id=cedant,
        business_line_id="term-life",
        evidence="Synthetic TL account reference only; no original treaty identifier or complete treaty file E is imported.",
    )
    for id, cedant in [("demo-tl", "bahtera"), ("sandbox-ck-tl", "cakrawala")]
]
ACCOUNTS = [
    Account(
        id=id,
        label="TL sandbox",
        cedant_id=cedant,
        business_line_id="term-life",
        treaty_id=treaty,
        evidence="ASSUMPTION: demonstration account mapped to a case cedant. Distinct versioned synthetic observations; these amounts are not original cedant metrics.",
    )
    for id, cedant, treaty in [
        ("DEMO-ACCT-01", "bahtera", "demo-tl"),
        ("SANDBOX-CK-TL", "cakrawala", "sandbox-ck-tl"),
    ]
]
CYCLES = [
    AccountCycle(
        id=f"{account.id}@{period.id}",
        account_id=account.id,
        period_id=period.id,
        dataset_id=fixture(account.id, period.id)["dataset_id"],
        calculator_id="term-life-sandbox-v1",
        evidence="Versioned deterministic TL sandbox observation. Input rates/ages are assumptions; not an original case statement. No historical release is assumed.",
    )
    for account in ACCOUNTS
    for period in PERIODS
]
SOURCES = [
    SourceRecord(
        id="case-pdf",
        name="Case Semifinal ABCC.pdf",
        category="reference_document",
        classification="CASE FACT",
        bytes_accessible=True,
        in_repository=False,
        file_name="01-Case-Semifinal-ABCC.pdf",
        size_bytes=11855056,
        pages=14,
        sha256="9901cb8a8e365d6f2c640c27c1139e65cba722e96b65d74e7efd5348340edb6e",
        reference="Supplied workspace PDF · pp.8–12",
        evidence="Accessible reference document, not an operational import. Describes A–G and supplies selected terms; original annex bytes are absent.",
    ),
    SourceRecord(
        id="guidebook-pdf",
        name="GUIDEBOOK SEMIFINAL JEJAK ABCC 2026.pdf",
        category="reference_document",
        classification="CASE FACT",
        bytes_accessible=True,
        in_repository=False,
        file_name="02-GUIDEBOOK-SEMIFINAL-JEJAK-ABCC-2026.pdf",
        size_bytes=64427956,
        pages=12,
        sha256="540eab34d509cff4327dbac4dc9b1d93c5d0cac0ffca308834dfe906590c8af2",
        reference="Supplied workspace PDF · scanned, OCR/visual inspection",
        evidence="Competition guidance only; no policy, premium, claim, cash or original rate dataset.",
    ),
    *[
        SourceRecord(
            id=f"original-{letter.lower()}",
            name=f"{letter} · {name}",
            category="operational_source",
            classification="DATA NOT AVAILABLE",
            bytes_accessible=False,
            in_repository=False,
            reference="Case p.9 · described artifact group",
            evidence=evidence,
        )
        for letter, name, evidence in [
            (
                "A",
                "Original cedant premium submissions",
                "Four differing formats described. Original filenames, rows and bytes unavailable; no upload/import claim.",
            ),
            (
                "B",
                "Original claim register",
                "Jan 2025–Jun 2026 register described; no original claim rows accessible.",
            ),
            (
                "C",
                "Original draft statements",
                "Unreconciled statements described. Actual number of account statements is unknown.",
            ),
            (
                "D",
                "Original bank movements",
                "Current-period bank movements described; original cash evidence unavailable.",
            ),
            (
                "E",
                "Original treaty terms",
                "Complete retention, commission and share file absent. Selected case PDF excerpts are reference facts only.",
            ),
            (
                "F",
                "Original reinsurance rate tables",
                "Age/sex tables described; actual rate values unavailable. TL synthetic rates are assumptions; unsupported products have no calculator.",
            ),
            (
                "G",
                "Original standardized schema",
                "106 fixed-number fields described; the actual field dictionary/mapping bytes are absent.",
            ),
        ]
    ],
    SourceRecord(
        id="tl-portfolio-fixtures",
        name="Versioned TL portfolio inputs",
        category="sandbox_fixture",
        classification="SYNTHETIC SANDBOX DATA",
        bytes_accessible=True,
        in_repository=True,
        file_name="backend/operations/datasets.py",
        reference="tl-portfolio-v2.1 · deterministic formula, no random API",
        evidence="Eleven distinct generated cycles plus the preserved canonical cycle. No original premium, rate or cash observations.",
    ),
    SourceRecord(
        id="canonical-tl-fixture",
        name="Canonical TL sandbox fixture",
        category="sandbox_fixture",
        classification="SYNTHETIC SANDBOX DATA",
        bytes_accessible=True,
        in_repository=True,
        file_name="backend/demo/source_data.py",
        reference="Versioned backend fixture · original functional demo",
        evidence="Three premium records, one recognized claim, synthetic statement and conditional bank receipt. Preserved Bahtera Q2 2026 regression fixture, never an imported cedant observation.",
    ),
]


def source_coverage() -> SourceCoverage:
    documents = [s for s in SOURCES if s.category == "reference_document"]
    original = [s for s in SOURCES if s.category == "operational_source"]
    return SourceCoverage(
        reference_documents_available=sum(s.bytes_accessible for s in documents),
        reference_documents=len(documents),
        original_groups_available=sum(s.bytes_accessible for s in original),
        original_groups=len(original),
        imported_groups=sum(s.imported for s in original),
        sandbox_fixtures=sum(s.category == "sandbox_fixture" for s in SOURCES),
    )


def catalog() -> Catalog:
    return Catalog(
        cedants=CEDANTS,
        business_lines=BUSINESS_LINES,
        periods=PERIODS,
        treaties=TREATIES,
        accounts=ACCOUNTS,
        cycles=CYCLES,
        sources=SOURCES,
        historical_observations=len(CYCLES),
        source_coverage=source_coverage(),
    )


def validate_catalog(value: Catalog) -> None:
    """Enforce referential integrity before exposing any workflow scope."""
    for collection in [
        value.cedants,
        value.business_lines,
        value.periods,
        value.treaties,
        value.accounts,
        value.cycles,
        value.sources,
    ]:
        if len({entry.id for entry in collection}) != len(collection):
            raise ValueError("Duplicate domain identifier")
    cedants = {v.id for v in value.cedants}
    lines = {v.id for v in value.business_lines}
    periods = {v.id for v in value.periods}
    treaties = {v.id: v for v in value.treaties}
    accounts = {v.id: v for v in value.accounts}
    seen = set()
    for treaty in value.treaties:
        if treaty.cedant_id not in cedants or treaty.business_line_id not in lines:
            raise ValueError("Treaty has an unknown cedant/business line")
    for account in value.accounts:
        treaty = treaties.get(account.treaty_id)
        if not treaty or (account.cedant_id, account.business_line_id) != (
            treaty.cedant_id,
            treaty.business_line_id,
        ):
            raise ValueError("Invalid account/treaty context")
    for cycle in value.cycles:
        account = accounts.get(cycle.account_id)
        if not account or cycle.period_id not in periods:
            raise ValueError("Cycle has an unknown account/period")
        if (cycle.account_id, cycle.period_id) in seen:
            raise ValueError("Duplicate quarterly cycle")
        seen.add((cycle.account_id, cycle.period_id))
        if (
            account.business_line_id != "term-life"
            or cycle.dataset_id != fixture(account.id, cycle.period_id)["dataset_id"]
            or cycle.classification != "SYNTHETIC SANDBOX DATA"
            or account.classification != "SYNTHETIC SANDBOX DATA"
        ):
            raise ValueError(
                "Unsupported product/dataset cannot use the TL sandbox engine"
            )


validate_catalog(catalog())
