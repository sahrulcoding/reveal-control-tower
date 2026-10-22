from typing import Literal
from pydantic import Field
from demo.models import Model


class FieldDefinition(Model):
    id: str
    label: str
    required: bool
    kind: str
    constraint: str


class UploadRequest(Model):
    file_name: str = Field(min_length=1, max_length=180)
    media_type: str = Field(max_length=100)
    content_base64: str = Field(min_length=1, max_length=1_400_000)


class MappingRequest(Model):
    mapping: dict[str, str] = Field(max_length=8)


class CommitRequest(Model):
    expected_revision: int = Field(ge=0)
    confirmed: Literal[True]
    reason: str = Field(min_length=8, max_length=300)


class RowIssue(Model):
    row: int | None
    field: str
    code: str
    message: str


class ImportPreview(Model):
    id: str
    account_id: str
    cycle_id: str
    period_id: str
    file_name: str
    size_bytes: int
    sha256: str
    uploaded_at: str
    expires_at: str
    base_revision: int
    schema_version: str
    classification: Literal["IMPORTED DATA"] = "IMPORTED DATA"
    origin_note: str = (
        "User-uploaded input; original case origin and rate authority are not verified. Claims remain synthetic."
    )
    state: Literal["preview", "accepted"]
    headers: list[str]
    preview_rows: list[list[str]]
    fields: list[FieldDefinition]
    mapping: dict[str, str]
    mapped_required: int
    required_fields: int
    total_rows: int
    accepted_rows: int
    rejected_rows: int
    errors: list[RowIssue]
    can_commit: bool
    source_premium: str | None
    expected_premium: str | None
    duplicates: int
    missing_values: int
    invalid_formats: int
    mapping_complete: bool
    accepted_revision: int | None = None


class ImportHistory(Model):
    previews: list[ImportPreview]
    accepted: list[dict[str, str | int | bool | None]]
    persistence: str = (
        "PostgreSQL session storage. Accepted sources and audit evidence survive server restarts; unaccepted previews expire after 15 minutes."
    )


from portfolio.models import (
    PortfolioFilters,
    CycleSummary,
    WorkItem,
    FinancialExposure,
    StatusCount,
)


class OperationalRegister(Model):
    filters: PortfolioFilters
    period_scope: str
    cycles: list[CycleSummary]
    work_items: list[WorkItem]
    financial: FinancialExposure
    release_statuses: list[StatusCount]
    settlement_statuses: list[StatusCount]
    observed_cycles: int
    imported_cycles: int
    synthetic_cycles: int
    configured_accounts: int
    provenance: str = (
        "Versioned TL sandbox inputs. Uploaded premiums are separately classified; claims/bank context remains synthetic. Not actual case statements."
    )
