"""Aggregate only registered observations; absent data produces null money and zero coverage."""

from fastapi import HTTPException
from datetime import date, datetime, timedelta
from demo.models import Scope, Snapshot, Stage
from demo.service import get_state, snapshot, action
from .catalog import (
    ACCOUNTS,
    BUSINESS_LINES,
    CEDANTS,
    CYCLES,
    PERIODS,
    TREATIES,
    source_coverage,
)
from .models import (
    Account,
    AccountCycle,
    Comparison,
    Coverage,
    CycleSummary,
    FinancialExposure,
    PeriodCoverage,
    Portfolio,
    PortfolioFilters,
    StatusCount,
    WorkItem,
    TrendObservation,
)


def selected_accounts(filters: PortfolioFilters) -> list[Account]:
    for value, values, name in [
        (filters.cedant, CEDANTS, "cedant"),
        (filters.business_line, BUSINESS_LINES, "business line"),
        (filters.treaty, TREATIES, "treaty"),
    ]:
        if value != "all" and value not in {entry.id for entry in values}:
            raise HTTPException(422, f"Unknown {name} filter.")
    if filters.period not in {entry.id for entry in PERIODS}:
        raise HTTPException(422, "Unknown reporting quarter.")
    contextual = [
        t
        for t in TREATIES
        if (filters.cedant == "all" or t.cedant_id == filters.cedant)
        and (
            filters.business_line == "all"
            or t.business_line_id == filters.business_line
        )
    ]
    if filters.treaty != "all" and filters.treaty not in {t.id for t in contextual}:
        raise HTTPException(
            422, "Treaty does not belong to the selected cedant/business line."
        )
    return [
        a
        for a in ACCOUNTS
        if (filters.cedant == "all" or a.cedant_id == filters.cedant)
        and (
            filters.business_line == "all"
            or a.business_line_id == filters.business_line
        )
        and (filters.treaty == "all" or a.treaty_id == filters.treaty)
    ]


def resolve_cycle(account_id: str, period: str) -> tuple[Account, AccountCycle]:
    account = next((a for a in ACCOUNTS if a.id == account_id), None)
    if account is None:
        raise HTTPException(
            404, "Account is not registered. No case account has been inferred."
        )
    if period not in {p.id for p in PERIODS}:
        raise HTTPException(422, "Unknown reporting quarter.")
    cycle = next(
        (c for c in CYCLES if c.account_id == account_id and c.period_id == period),
        None,
    )
    if cycle is None:
        raise HTTPException(
            404,
            "DATA NOT AVAILABLE: no source-backed cycle is registered for this account and quarter.",
        )
    if (
        account.business_line_id != "term-life"
        or cycle.calculator_id != "term-life-sandbox-v1"
    ):
        raise HTTPException(422, "No supported calculator for this product.")
    return account, cycle


def contextual_snapshot(
    value: Snapshot, account: Account, cycle: AccountCycle
) -> Snapshot:
    cedant = next(c for c in CEDANTS if c.id == account.cedant_id)
    treaty = next(t for t in TREATIES if t.id == account.treaty_id)
    period = next(p for p in PERIODS if p.id == cycle.period_id)
    line = next(b for b in BUSINESS_LINES if b.id == account.business_line_id)
    value.scope = Scope(
        account_id=account.id,
        cycle_id=cycle.id,
        cedant_id=cedant.id,
        cedant_name=cedant.name,
        treaty_id=treaty.id,
        treaty_name=treaty.name,
        period_id=period.id,
        period_label=period.label,
        currency=account.currency,
        business_line_id=line.id,
        business_line_name=line.name,
    )
    for entry in [*value.records, *value.sources]:
        entry.account_id = account.id
        entry.cycle_id = cycle.id
    return value


def read_cycle(session: str, account_id: str, period: str) -> Snapshot:
    account, cycle = resolve_cycle(account_id, period)
    return contextual_snapshot(
        snapshot(get_state(session, account.id, cycle.id)), account, cycle
    )


def apply_cycle_action(
    session: str,
    account_id: str,
    period: str,
    name: str,
    revision: int,
    reason: str,
    record_id: str | None = None,
) -> Snapshot:
    account, cycle = resolve_cycle(account_id, period)
    value = action(
        get_state(session, account.id, cycle.id), name, revision, reason, record_id
    )
    return contextual_snapshot(value, account, cycle)


def amount_sum(values: list[str]) -> str | None:
    return str(sum(int(value) for value in values)) if values else None


def portfolio(
    session: str, filters: PortfolioFilters, include_trends: bool = True
) -> Portfolio:
    accounts = selected_accounts(filters)
    ids = {a.id for a in accounts}
    observations = [
        c for c in CYCLES if c.account_id in ids and c.period_id == filters.period
    ]
    snapshots = [read_cycle(session, c.account_id, c.period_id) for c in observations]
    summaries = []
    queue = []
    for value, cycle in zip(snapshots, observations):
        account = next(a for a in accounts if a.id == cycle.account_id)
        s = value.scope
        f = value.financial
        summaries.append(
            CycleSummary(
                cycle_id=cycle.id,
                account_id=account.id,
                account_label=account.label,
                cedant_id=s.cedant_id,
                cedant_name=s.cedant_name,
                business_line_id=s.business_line_id,
                business_line_name=s.business_line_name,
                treaty_id=s.treaty_id,
                treaty_name=s.treaty_name,
                period_id=s.period_id,
                period_label=s.period_label,
                classification=value.premium_classification,
                currency=s.currency,
                revision=value.revision,
                assessed_at=value.assessed_at,
                release_status=value.release.status,
                release_passed=value.release.satisfied,
                release_required=value.release.required,
                settlement_status=value.settlement.status,
                settlement_passed=value.settlement.satisfied,
                settlement_required=value.settlement.required,
                blocking_records=value.blocking_count,
                validation_passed=value.quality["validationPassed"],
                validation_evaluated=value.quality["validationEvaluated"],
                claim_reviews_pending=int(value.claim.review_required),
                premium_records=len(value.records),
                source_available=value.provenance.sources_available,
                source_required=value.provenance.sources_required,
                draft_statement=f.draft_statement,
                source_premium=f.source_premium,
                controlled_premium=f.controlled_premium,
                controlled_commission=f.controlled_commission,
                claim=f.claim,
                dataset_id=value.dataset_id,
                signed_off_at=next(
                    (
                        g.updated_at
                        for g in value.release.gates
                        if g.id == "analyst-sign-off" and g.status == "passed"
                    ),
                    None,
                ),
                reconciliation_reviewed=f.reconciliation_reviewed,
                bank_reference=value.bank_reference,
                bank_receipt_date=value.bank_receipt_date,
                allocated=f.allocated,
                released_version_id=next(
                    (
                        v.id
                        for v in reversed(value.released_versions)
                        if v.run_id == value.provenance.run_id
                    ),
                    None,
                ),
                controlled_statement=f.controlled_statement,
                expected_statement=f.expected_statement,
                reconciliation_difference=f.reconciliation_difference,
                bank_received=f.bank_received,
                bank_residual=f.residual,
                evidence=cycle.evidence,
            )
        )
        for rule in value.validation:
            if rule.status == "blocked":
                queue.append(
                    WorkItem(
                        id=f"{cycle.id}/{rule.id}",
                        account_id=account.id,
                        cycle_id=cycle.id,
                        period_id=cycle.period_id,
                        cedant_name=s.cedant_name,
                        entity=rule.record_id,
                        title="Premium mismatch",
                        status="blocked",
                        view="validation",
                        difference=rule.difference,
                        evidence=rule.rule_source.reference,
                        inspection_id=rule.id,
                        classification=value.premium_classification,
                    )
                )
        if value.claim.review_required:
            queue.append(
                WorkItem(
                    id=f"{cycle.id}/{value.claim.id}",
                    account_id=account.id,
                    cycle_id=cycle.id,
                    period_id=cycle.period_id,
                    cedant_name=s.cedant_name,
                    entity=value.claim.id,
                    title="Contestability review",
                    status="attention",
                    view="claims",
                    difference=None,
                    evidence=value.claim.rule_source.reference,
                )
            )
        if value.release.status == "ready_for_approval":
            queue.append(
                WorkItem(
                    id=f"{cycle.id}/release",
                    account_id=account.id,
                    cycle_id=cycle.id,
                    period_id=cycle.period_id,
                    cedant_name=s.cedant_name,
                    entity=account.id,
                    title="Statement ready for release",
                    status="ready_for_approval",
                    view="reconciliation",
                    difference=None,
                    evidence="All required release gates passed; explicit release remains required.",
                )
            )
        if value.settlement.status in {"awaiting_bank", "allocation_pending"}:
            queue.append(
                WorkItem(
                    id=f"{cycle.id}/settlement",
                    account_id=account.id,
                    cycle_id=cycle.id,
                    period_id=cycle.period_id,
                    cedant_name=s.cedant_name,
                    entity=account.id,
                    title="Bank evidence / allocation",
                    status=value.settlement.status,
                    view="reconciliation",
                    difference=value.financial.residual,
                    evidence="Settlement is separate from statement release.",
                )
            )
        if value.release.status == "review_required" and not value.blocking_count:
            next_gate = next(
                (
                    g
                    for g in value.release.gates
                    if g.status != "passed" and g.id not in {"claims-review"}
                ),
                None,
            )
            if next_gate:
                queue.append(
                    WorkItem(
                        id=f"{cycle.id}/{next_gate.id}",
                        account_id=account.id,
                        cycle_id=cycle.id,
                        period_id=cycle.period_id,
                        cedant_name=s.cedant_name,
                        entity=account.id,
                        title=next_gate.label,
                        status="review_required",
                        view="reconciliation",
                        difference=f.reconciliation_difference,
                        evidence="Eligible order remains enforced by cycle controls.",
                    )
                )
    # Work age uses each cycle's simulation clock, never the wall clock.
    for item in queue:
        value = next(v for v in snapshots if v.scope.cycle_id == item.cycle_id)
        state = get_state(session, item.account_id, item.cycle_id)
        item.due_date = (
            date.fromisoformat(state.cutoff)
            + timedelta(days=60 if "settlement" in item.id else 45)
        ).isoformat()
        item.due_basis = f"CASE RULE: {'settlement' if 'settlement' in item.id else 'statement'} D+{60 if 'settlement' in item.id else 45}; ASSUMPTION: work item targets this cycle deadline, calendar days; employee SLA unverified"
        item.age_days = max(0, (state.clock.date() - state.observed_at.date()).days)
        item.category = (
            "Claims review"
            if item.view == "claims"
            else (
                "Premium validation"
                if item.view == "validation"
                else (
                    "Cash allocation"
                    if "settlement" in item.id
                    else "Statement controls"
                )
            )
        )
        item.priority = (
            "Critical"
            if item.status == "blocked"
            else "High" if item.status == "attention" else "Normal"
        )
        item.next_action = (
            "Inspect and correct"
            if item.view == "validation"
            else "Review claim" if item.view == "claims" else "Review controls"
        )
    priority = {
        "blocked": 0,
        "attention": 1,
        "ready_for_approval": 2,
        "awaiting_bank": 3,
        "allocation_pending": 3,
    }
    queue.sort(
        key=lambda item: (priority.get(item.status, 4), item.cedant_name, item.id)
    )
    fs = [v.financial for v in snapshots]
    financial = FinancialExposure(
        source_classification=(
            "IMPORTED DATA"
            if any(v.premium_classification == "IMPORTED DATA" for v in snapshots)
            else "SYNTHETIC SANDBOX DATA"
        ),
        draft_statement=amount_sum([f.draft_statement for f in fs]),
        controlled_statement=amount_sum([f.controlled_statement for f in fs]),
        expected_statement=amount_sum([f.expected_statement for f in fs]),
        expected_net_adjustment=amount_sum([f.net_adjustment for f in fs]),
        unresolved_difference=amount_sum([f.reconciliation_difference for f in fs]),
        unreleased_statement=(
            str(
                sum(
                    int(v.financial.controlled_statement)
                    for v in snapshots
                    if v.release.status != "released"
                )
            )
            if snapshots
            else None
        ),
        bank_received=amount_sum(
            [f.bank_received for f in fs if f.bank_received is not None]
        ),
        bank_residual=amount_sum([f.residual for f in fs if f.residual is not None]),
        contributing_cycles=len(fs),
        unreleased_cycles=sum(v.release.status != "released" for v in snapshots),
        bank_evidenced_cycles=sum(f.bank_received is not None for f in fs),
    )

    def statuses(attribute, definitions):
        return [
            StatusCount(
                id=id,
                label=label,
                count=sum(getattr(v, attribute).status == id for v in snapshots),
                denominator=len(snapshots),
            )
            for id, label in definitions
        ]

    stages = []
    for id, label in [
        ("received", "Received"),
        ("standardized", "Standardized"),
        ("validated", "Validated"),
        ("reconciled", "Reconciled"),
        ("cleared", "Ready"),
    ]:
        matching = [
            (v, next(s for s in v.pipeline[0].stages if s.id == id)) for v in snapshots
        ]
        stages.append(
            Stage(
                id=id,
                label=label,
                count=sum(s.count for _, s in matching),
                held_count=sum(s.held_count for _, s in matching),
                record_ids=[
                    f"{v.scope.cycle_id}/{r}" for v, s in matching for r in s.record_ids
                ],
                held_record_ids=[
                    f"{v.scope.cycle_id}/{r}"
                    for v, s in matching
                    for r in s.held_record_ids
                ],
            )
        )
    cedants = [c for c in CEDANTS if filters.cedant == "all" or c.id == filters.cedant]
    comparisons = []
    for cedant in cedants:
        rows = [s for s in summaries if s.cedant_id == cedant.id]
        comparisons.append(
            Comparison(
                id=cedant.id,
                label=cedant.name,
                observed_cycles=len(rows),
                configured_accounts=sum(a.cedant_id == cedant.id for a in accounts),
                blocked_cycles=sum(r.release_status == "blocked" for r in rows),
                released_cycles=sum(r.release_status == "released" for r in rows),
                controlled_statement=amount_sum([r.controlled_statement for r in rows]),
                expected_statement=amount_sum([r.expected_statement for r in rows]),
            )
        )
    coverage = Coverage(
        configured_accounts=len(accounts),
        observed_cycles=len(summaries),
        accounts_without_cycle=len(accounts) - len(summaries),
        imported_cycles=sum(
            v.premium_classification == "IMPORTED DATA" for v in snapshots
        ),
        synthetic_cycles=sum(
            v.premium_classification != "IMPORTED DATA" for v in snapshots
        ),
        covered_cedants=len({s.cedant_id for s in summaries}),
        selected_case_cedants=len(cedants),
        accessible_original_groups=source_coverage().original_groups_available,
        described_original_groups=source_coverage().original_groups,
    )
    contextual = [
        t
        for t in TREATIES
        if (filters.cedant == "all" or t.cedant_id == filters.cedant)
        and (
            filters.business_line == "all"
            or t.business_line_id == filters.business_line
        )
    ]
    period_coverage = []
    trends = []
    for period in PERIODS:
        rows = [c for c in CYCLES if c.account_id in ids and c.period_id == period.id]
        historical = (
            [read_cycle(session, c.account_id, c.period_id) for c in rows]
            if include_trends
            else []
        )
        imported = sum(
            get_state(session, c.account_id, c.id).premium_classification
            == "IMPORTED DATA"
            for c in rows
        )
        trends.append(
            TrendObservation(
                period_id=period.id,
                label=period.label,
                source_premium=amount_sum(
                    [v.financial.source_premium for v in historical]
                ),
                controlled_premium=amount_sum(
                    [v.financial.controlled_premium for v in historical]
                ),
                expected_premium=amount_sum(
                    [v.financial.expected_premium for v in historical]
                ),
                observed_cycles=len(rows),
                imported_cycles=imported,
                synthetic_cycles=len(rows) - imported,
            )
        )
        period_coverage.append(
            PeriodCoverage(
                period_id=period.id,
                label=period.label,
                observed_cycles=len(rows),
                imported_cycles=imported,
                synthetic_cycles=len(rows) - imported,
                configured_accounts=len(accounts),
                selected=period.id == filters.period,
            )
        )
    return Portfolio(
        trends=trends,
        filters=filters,
        period=next(p for p in PERIODS if p.id == filters.period),
        coverage=coverage,
        accounts=accounts,
        cycles=summaries,
        financial=financial,
        release_statuses=statuses(
            "release",
            [
                ("blocked", "Blocked"),
                ("review_required", "In review"),
                ("ready_for_approval", "Ready to release"),
                ("released", "Released"),
            ],
        ),
        settlement_statuses=statuses(
            "settlement",
            [
                ("not_started", "Not started"),
                ("awaiting_bank", "Awaiting bank"),
                ("allocation_pending", "Allocation pending"),
                ("reconciled", "Reconciled"),
            ],
        ),
        processing=stages,
        included_premium_records=sum(len(v.records) for v in snapshots),
        validation_passed=sum(v.quality["validationPassed"] for v in snapshots),
        validation_evaluated=sum(v.quality["validationEvaluated"] for v in snapshots),
        blocking_records=sum(v.blocking_count for v in snapshots),
        claim_reviews_pending=sum(v.claim.review_required for v in snapshots),
        included_claim_records=len(snapshots),
        work_queue=queue,
        comparisons=comparisons,
        period_coverage=period_coverage,
        available_treaties=contextual,
    )
