from typing import Literal
from datetime import date
from pydantic import Field
from demo.models import Model, Stage

Classification = Literal[
    "CASE FACT",
    "CASE RULE",
    "IMPORTED DATA",
    "SYNTHETIC SANDBOX DATA",
    "CALCULATED RESULT",
    "ASSUMPTION",
    "DATA NOT AVAILABLE",
]
Currency = Literal["IDR"]


class Cedant(Model):
    id: str
    name: str
    classification: Classification = "CASE FACT"
    reference: str


class BusinessLine(Model):
    id: str
    name: str
    calculation_supported: bool
    classification: Classification = "CASE FACT"
    reference: str


class ReportingPeriod(Model):
    id: str
    label: str
    year: int
    quarter: int = Field(ge=1, le=4)
    start: date
    end: date
    accounting_frequency: Literal["quarterly"] = "quarterly"
    reference: str = "Case pp.8,12 · Jan 2025–Jun 2026; quarterly accounting"


class TreatyReference(Model):
    id: str
    name: str
    cedant_id: str
    business_line_id: str
    classification: Classification = "ASSUMPTION"
    evidence: str


class Account(Model):
    id: str
    label: str
    cedant_id: str
    business_line_id: str
    treaty_id: str
    currency: Currency = "IDR"
    classification: Classification = "SYNTHETIC SANDBOX DATA"
    evidence: str


class AccountCycle(Model):
    id: str
    account_id: str
    period_id: str
    dataset_id: str
    calculator_id: Literal["term-life-sandbox-v1"]
    classification: Classification = "SYNTHETIC SANDBOX DATA"
    evidence: str


class SourceRecord(Model):
    id: str
    name: str
    category: Literal["reference_document", "operational_source", "sandbox_fixture"]
    classification: Classification
    bytes_accessible: bool
    in_repository: bool
    imported: bool = False
    reference: str
    evidence: str
    file_name: str | None = None
    size_bytes: int | None = None
    sha256: str | None = None
    pages: int | None = None


class SourceCoverage(Model):
    reference_documents_available: int
    reference_documents: int
    original_groups_available: int
    original_groups: int
    imported_groups: int
    sandbox_fixtures: int


class Catalog(Model):
    cedants: list[Cedant]
    business_lines: list[BusinessLine]
    periods: list[ReportingPeriod]
    treaties: list[TreatyReference]
    accounts: list[Account]
    cycles: list[AccountCycle]
    sources: list[SourceRecord]
    source_coverage: SourceCoverage
    default_period: str = "2026-Q2"
    currency: Currency = "IDR"
    environment: Literal["SANDBOX"] = "SANDBOX"
    actual_account_total: int | None = None
    historical_observations: int = 0


class PortfolioFilters(Model):
    cedant: str = "all"
    business_line: str = "all"
    period: str = "2026-Q2"
    treaty: str = "all"


class Coverage(Model):
    configured_accounts: int
    observed_cycles: int
    accounts_without_cycle: int
    imported_cycles: int
    synthetic_cycles: int
    covered_cedants: int
    selected_case_cedants: int
    accessible_original_groups: int = 0
    described_original_groups: int = 7
    actual_account_total: int | None = None
    classification: Classification = "SYNTHETIC SANDBOX DATA"
    evidence: str = (
        "Only explicitly registered account cycles are counted. Actual case statement population is unknown."
    )


class CycleSummary(Model):
    cycle_id: str
    account_id: str
    account_label: str
    cedant_id: str
    cedant_name: str
    business_line_id: str
    business_line_name: str
    treaty_id: str
    treaty_name: str
    period_id: str
    period_label: str
    classification: Classification
    currency: Currency
    revision: int
    assessed_at: str
    release_status: str
    release_passed: int
    release_required: int
    settlement_status: str
    settlement_passed: int
    settlement_required: int
    blocking_records: int
    validation_passed: int
    validation_evaluated: int
    claim_reviews_pending: int
    premium_records: int
    source_available: int
    source_required: int
    draft_statement: str
    source_premium: str
    controlled_premium: str
    controlled_commission: str
    claim: str
    dataset_id: str
    signed_off_at: str | None
    reconciliation_reviewed: bool
    bank_reference: str
    bank_receipt_date: str | None
    allocated: str | None
    released_version_id: str | None
    controlled_statement: str
    expected_statement: str
    reconciliation_difference: str
    bank_received: str | None
    bank_residual: str | None
    evidence: str


class FinancialExposure(Model):
    draft_statement: str | None
    controlled_statement: str | None
    expected_statement: str | None
    expected_net_adjustment: str | None
    unresolved_difference: str | None
    unreleased_statement: str | None
    bank_received: str | None
    bank_residual: str | None
    contributing_cycles: int
    unreleased_cycles: int
    bank_evidenced_cycles: int
    currency: Currency = "IDR"
    classification: Classification = "CALCULATED RESULT"
    source_classification: Classification = "SYNTHETIC SANDBOX DATA"
    evidence: str = (
        "Integer IDR sums of selected cycles. Unreleased = current controlled statement before recorded release. Missing bank evidence is null, not zero."
    )


class StatusCount(Model):
    id: str
    label: str
    count: int
    denominator: int


class WorkItem(Model):
    id: str
    account_id: str
    cycle_id: str
    period_id: str
    cedant_name: str
    entity: str
    title: str
    status: str
    view: Literal["validation", "claims", "reconciliation"]
    difference: str | None
    evidence: str
    priority: str = "High"
    category: str = "Premium validation"
    owner: str = "TA Analyst (role)"
    due_date: str | None = None
    due_basis: str = "CASE RULE D+45; ASSUMPTION calendar days"
    age_days: int = 0
    age_basis: str = (
        "Cycle simulation clock − dataset observation time; never live today"
    )
    next_action: str = "Inspect"
    inspection_id: str | None = None
    classification: Classification = "SYNTHETIC SANDBOX DATA"


class Comparison(Model):
    id: str
    label: str
    observed_cycles: int
    configured_accounts: int
    blocked_cycles: int
    released_cycles: int
    controlled_statement: str | None
    expected_statement: str | None


class PeriodCoverage(Model):
    period_id: str
    label: str
    observed_cycles: int
    imported_cycles: int
    synthetic_cycles: int
    configured_accounts: int
    selected: bool


class TrendObservation(Model):
    period_id: str
    label: str
    source_premium: str | None
    controlled_premium: str | None
    expected_premium: str | None
    observed_cycles: int
    imported_cycles: int
    synthetic_cycles: int
    classification: Classification = "CALCULATED RESULT"


class Portfolio(Model):
    trends: list[TrendObservation] = []

    filters: PortfolioFilters
    period: ReportingPeriod
    coverage: Coverage
    accounts: list[Account]
    cycles: list[CycleSummary]
    financial: FinancialExposure
    release_statuses: list[StatusCount]
    settlement_statuses: list[StatusCount]
    processing: list[Stage]
    included_premium_records: int
    validation_passed: int
    validation_evaluated: int
    blocking_records: int
    claim_reviews_pending: int
    included_claim_records: int
    work_queue: list[WorkItem]
    comparisons: list[Comparison]
    period_coverage: list[PeriodCoverage]
    available_treaties: list[TreatyReference]
    classification: Classification = "SYNTHETIC SANDBOX DATA"
    provenance: str = (
        "Twelve deterministic TL sandbox observations. Input rates/ages are assumptions, not original case operations; canonical Bahtera Q2 2026 is retained."
    )
