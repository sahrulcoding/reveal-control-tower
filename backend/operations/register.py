"""Single aggregation basis for My Work, statement and cash registers."""

from fastapi import HTTPException
from portfolio.catalog import PERIODS
from portfolio.models import PortfolioFilters, FinancialExposure, StatusCount
from portfolio.service import portfolio, amount_sum
from .models import OperationalRegister


def register(session: str, filters: PortfolioFilters) -> OperationalRegister:
    periods = [p.id for p in PERIODS] if filters.period == "all" else [filters.period]
    views = [
        portfolio(
            session, filters.model_copy(update={"period": period}), include_trends=False
        )
        for period in periods
    ]
    cycles = [c for v in views for c in v.cycles]
    queue = [w for v in views for w in v.work_queue]
    priority = {"Critical": 0, "High": 1, "Normal": 2}
    queue.sort(
        key=lambda w: (priority[w.priority], w.due_date or "9999", w.cedant_name, w.id)
    )
    f = FinancialExposure(
        source_classification=(
            "IMPORTED DATA"
            if any(v.coverage.imported_cycles for v in views)
            else "SYNTHETIC SANDBOX DATA"
        ),
        draft_statement=amount_sum([c.draft_statement for c in cycles]),
        controlled_statement=amount_sum([c.controlled_statement for c in cycles]),
        expected_statement=amount_sum([c.expected_statement for c in cycles]),
        expected_net_adjustment=amount_sum(
            [
                v.financial.expected_net_adjustment
                for v in views
                if v.financial.expected_net_adjustment is not None
            ]
        ),
        unresolved_difference=amount_sum([c.reconciliation_difference for c in cycles]),
        unreleased_statement=(
            str(
                sum(
                    int(c.controlled_statement)
                    for c in cycles
                    if c.release_status != "released"
                )
            )
            if cycles
            else None
        ),
        bank_received=amount_sum(
            [c.bank_received for c in cycles if c.bank_received is not None]
        ),
        bank_residual=amount_sum(
            [c.bank_residual for c in cycles if c.bank_residual is not None]
        ),
        contributing_cycles=len(cycles),
        unreleased_cycles=sum(c.release_status != "released" for c in cycles),
        bank_evidenced_cycles=sum(c.bank_received is not None for c in cycles),
    )

    def statuses(name):
        return [
            StatusCount(
                id=s.id,
                label=s.label,
                count=sum(
                    next(x.count for x in getattr(v, name) if x.id == s.id)
                    for v in views
                ),
                denominator=len(cycles),
            )
            for s in getattr(views[0], name)
        ]

    return OperationalRegister(
        filters=filters,
        period_scope=(
            "All six quarters" if filters.period == "all" else views[0].period.label
        ),
        cycles=cycles,
        work_items=queue,
        financial=f,
        release_statuses=statuses("release_statuses"),
        settlement_statuses=statuses("settlement_statuses"),
        observed_cycles=len(cycles),
        imported_cycles=sum(v.coverage.imported_cycles for v in views),
        synthetic_cycles=sum(v.coverage.synthetic_cycles for v in views),
        configured_accounts=views[0].coverage.configured_accounts,
    )
