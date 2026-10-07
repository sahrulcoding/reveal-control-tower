"""Pure integer-IDR/Decimal calculations. Rounding is an explicit demo design."""

from decimal import Decimal, ROUND_HALF_UP
from .models import Financial

COMMISSION_RATE = Decimal("0.125")  # CASE RULE: S1 p.11; standard risk premium only.


def idr(value: Decimal) -> int:
    return int(value.quantize(Decimal("1"), rounding=ROUND_HALF_UP))


def expected_premium(record: dict) -> int:
    return idr(
        Decimal(record["reinsured_amount"])
        * Decimal(record["rate_per_mille"])
        / Decimal("1000")
        * Decimal(record["period_factor"])
    )


def commission(standard_premium: int) -> int:
    return idr(Decimal(standard_premium) * COMMISSION_RATE)


def calculate(
    records: list[dict],
    overrides: dict[str, int],
    claim: int,
    bank: int | None,
    allocation: int | None,
    reviewed: bool,
) -> Financial:
    source_base = sum(int(record["source_standard_premium"]) for record in records)
    expected_base = sum(expected_premium(record) for record in records)
    controlled_base = sum(
        overrides.get(record["id"], int(record["source_standard_premium"]))
        for record in records
    )
    extra = sum(int(record["extra_premium"]) for record in records)
    source, expected, controlled = (
        source_base + extra,
        expected_base + extra,
        controlled_base + extra,
    )
    source_comm, expected_comm, controlled_comm = (
        commission(source_base),
        commission(expected_base),
        commission(controlled_base),
    )
    draft_net, expected_net, controlled_net = (
        source - source_comm - claim,
        expected - expected_comm - claim,
        controlled - controlled_comm - claim,
    )
    amounts = dict(
        source_premium=source,
        expected_premium=expected,
        controlled_premium=controlled,
        source_commission_base=source_base,
        controlled_commission_base=controlled_base,
        source_commission=source_comm,
        expected_commission=expected_comm,
        controlled_commission=controlled_comm,
        claim=claim,
        draft_statement=draft_net,
        expected_statement=expected_net,
        controlled_statement=controlled_net,
        premium_correction=expected - source,
        commission_effect=source_comm - expected_comm,
        net_adjustment=expected_net - draft_net,
        remaining_premium_difference=expected - controlled,
        reconciliation_difference=expected_net - controlled_net,
        applied_adjustment=controlled_net - draft_net,
    )
    return Financial(
        **{key: str(value) for key, value in amounts.items()},
        bank_received=None if bank is None else str(bank),
        allocated=None if allocation is None else str(allocation),
        residual=None if bank is None else str(bank - (allocation or 0)),
        commission_rate="12.5%",
        statement_basis="Original source retained; controlled values are demo working values until release.",
        reconciliation_reviewed=reviewed
    )


def contestability_window(inception: str, event: str) -> tuple[bool, str]:
    """CASE RULE: 24 calendar months (S1 p.12). End-day exclusivity is demo design."""
    from calendar import monthrange
    from datetime import date

    start, occurred = date.fromisoformat(inception), date.fromisoformat(event)
    end = start.replace(
        year=start.year + 2,
        day=min(start.day, monthrange(start.year + 2, start.month)[1]),
    )
    return start <= occurred < end, end.isoformat()
