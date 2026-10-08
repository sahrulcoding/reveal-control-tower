from typing import Literal
from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel


class Model(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel, populate_by_name=True, extra="forbid"
    )


class ActionRequest(Model):
    expected_revision: int = Field(ge=0)
    reason: str = Field(default="", max_length=300)


class Scope(Model):
    account_id: str = "DEMO-ACCT-01"
    cycle_id: str = "DEMO-ACCT-01@2026-Q2"
    business_line_id: str = "term-life"
    business_line_name: str = "Term Life"
    cedant_id: str = "bahtera"
    cedant_name: str = "Bahtera Life"
    treaty_id: str = "demo-tl"
    treaty_name: str = "Demo TL treaty"
    period_id: str = "2026-Q2"
    period_label: str = "Q2 2026"
    currency: Literal["IDR"] = "IDR"


class Source(Model):
    account_id: str = "DEMO-ACCT-01"
    cycle_id: str = "DEMO-ACCT-01@2026-Q2"
    classification: Literal[
        "SYNTHETIC SANDBOX DATA", "IMPORTED DATA", "CALCULATED RESULT"
    ] = "SYNTHETIC SANDBOX DATA"
    id: str
    name: str
    kind: str
    available: bool
    required_for: Literal["release", "settlement"]
    mapping_status: str
    record_count: int
    available_at: str
    reference: str
    evidence: str


class Record(Model):
    account_id: str = "DEMO-ACCT-01"
    cycle_id: str = "DEMO-ACCT-01@2026-Q2"
    age: int | None = None
    sex: str | None = None
    classification: str = "SYNTHETIC SANDBOX DATA"
    id: str
    source_standard_premium: str
    extra_premium: str
    controlled_standard_premium: str
    expected_standard_premium: str
    reinsured_amount: str
    rate_per_mille: str
    period_factor: str
    stage: str
    hold_origin: str | None = None
    source_reference: str
    corrected: bool


class RuleSource(Model):
    label: str
    reference: str
    caveat: str


class ValidationResult(Model):
    id: str
    rule_id: str
    rule_name: str
    severity: Literal["blocking", "warning", "info"]
    record_id: str
    source_value: str
    controlled_value: str
    expected_value: str
    difference: str
    status: Literal["passed", "blocked"]
    workflow_state: str
    reason: str
    rule_source: RuleSource
    evidence: list[str]
    evaluated_at: str


class Gate(Model):
    id: str
    label: str
    status: Literal["passed", "attention", "blocked", "not_started", "not_assessed"]
    reason: str
    evidence: list[str]
    dependency: list[str]
    updated_at: str
    action: str | None = None
    eligible: bool = False


class ControlSummary(Model):
    status: str
    satisfied: int
    required: int
    gates: list[Gate]
    recorded_at: str | None = None


class Financial(Model):
    applied_premium_effect: str = "0"
    applied_commission_effect: str = "0"
    claims_adjustment: str = "0"
    bank_statement_difference: str | None = None
    source_premium: str
    expected_premium: str
    controlled_premium: str
    source_commission_base: str
    controlled_commission_base: str
    source_commission: str
    expected_commission: str
    controlled_commission: str
    claim: str
    draft_statement: str
    expected_statement: str
    controlled_statement: str
    premium_correction: str
    commission_effect: str
    net_adjustment: str
    remaining_premium_difference: str
    reconciliation_difference: str
    applied_adjustment: str
    bank_received: str | None = None
    allocated: str | None = None
    residual: str | None = None
    commission_rate: str
    statement_basis: str
    reconciliation_reviewed: bool


class CalculationTrace(Model):
    id: str
    title: str
    source_value: str
    controlled_value: str
    expected_value: str
    formula: str
    parameters: list[str]
    rule_source: RuleSource
    result: str
    financial_effect: str
    evidence: list[str]


class Stage(Model):
    id: str
    label: str
    count: int
    held_count: int
    record_ids: list[str]
    held_record_ids: list[str]


class Pipeline(Model):
    dataset: str
    included: int
    stages: list[Stage]


class Claim(Model):
    id: str
    amount: str
    inception_date: str
    event_date: str
    reported_date: str
    signal: str
    contestability_end: str
    review_required: bool
    reason: str
    review_status: str
    reviewed_at: str | None = None
    reviewed_by: str | None = None
    evidence: list[str]
    source_reference: str
    rule_source: RuleSource
    adjudication: str


class AuditEvent(Model):
    account_id: str = "DEMO-ACCT-01"
    cycle_id: str = "DEMO-ACCT-01@2026-Q2"
    id: str
    sequence: int
    run_id: str
    timestamp: str
    recorded_at: str | None
    actor: str
    action: str
    entity: str
    previous: dict[str, str | int | bool | None]
    current: dict[str, str | int | bool | None]
    reason: str
    source: str
    demo_marker: Literal["USER / DEMO ACTION", "DEMO DATA — synthetic"]


class Provenance(Model):
    label: Literal["DEMO DATA — synthetic"] = "DEMO DATA — synthetic"
    run_id: str
    as_of: str
    cutoff_date: str = "2026-06-30"
    demo_clock: str
    sources_available: int
    sources_required: int
    source_summary: str


class StatementVersion(Model):
    id: str
    account_id: str
    cycle_id: str
    run_id: str
    revision: int
    released_at: str
    source_hash: str
    source_classification: str
    financial: Financial
    records: list[Record]
    evidence: list[str]
    label: str = "SANDBOX INTERNAL PREVIEW · not externally issued"


class TimelineReference(Model):
    category: str
    days_after_cutoff: int
    due_date: str
    rule_classification: Literal["CASE RULE"] = "CASE RULE"
    reference: str = "Case p.12 · quarterly accounting D+30 / D+45 / D+60"
    convention: str = "ASSUMPTION · calendar days; working-day convention not verified"


class Snapshot(Model):
    dataset_id: str = "canonical-tl-synthetic-v1"
    premium_classification: str = "SYNTHETIC SANDBOX DATA"
    source_hash: str = ""
    source_context: str = "Synthetic premium, claim, draft and bank scenario"
    released_versions: list[StatementVersion] = []
    bank_reference: str = "SYN-BANK-001"
    bank_receipt_date: str | None = None
    timelines: list[TimelineReference] = []
    imports: list[dict[str, str | int | bool | None]] = []

    revision: int
    scope: Scope
    provenance: Provenance
    assessed_at: str
    responsible_role: str = "TA Analyst — Demo"
    records: list[Record]
    sources: list[Source]
    validation: list[ValidationResult]
    pipeline: list[Pipeline]
    blocking_count: int
    quality: dict[str, int]
    financial: Financial
    calculations: list[CalculationTrace]
    release: ControlSummary
    settlement: ControlSummary
    claim: Claim
    audit: list[AuditEvent]
    controlled_ae: str = "Not calculated"
    ae_reason: str = "Exposure and mortality basis are not integrated in this demo."
    evidence_note: str
    notice: str
