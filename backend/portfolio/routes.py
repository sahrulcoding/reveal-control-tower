from fastapi import APIRouter, HTTPException, Query
from demo.models import ActionRequest, AuditEvent, Snapshot
from demo.routes import Session
from demo.service import LOCK
from .catalog import catalog
from .models import Catalog, Portfolio, PortfolioFilters
from .service import apply_cycle_action, portfolio, read_cycle

router = APIRouter(tags=["Portfolio and account cycles"])


@router.get("/portfolio/catalog", response_model=Catalog)
def read_catalog():
    return catalog()


@router.get("/portfolio", response_model=Portfolio)
def read_portfolio(
    session: Session,
    cedant: str = "all",
    business_line: str = Query("all", alias="businessLine"),
    period: str = "2026-Q2",
    treaty: str = "all",
):
    with LOCK:
        return portfolio(
            session,
            PortfolioFilters(
                cedant=cedant, business_line=business_line, period=period, treaty=treaty
            ),
        )


@router.get("/accounts/{account_id}/cycles/{period}/snapshot", response_model=Snapshot)
def read_account_cycle(account_id: str, period: str, session: Session):
    with LOCK:
        return read_cycle(session, account_id, period)


@router.get(
    "/accounts/{account_id}/cycles/{period}/audit", response_model=list[AuditEvent]
)
def read_account_audit(account_id: str, period: str, session: Session):
    with LOCK:
        return read_cycle(session, account_id, period).audit


@router.post(
    "/accounts/{account_id}/cycles/{period}/actions/{name}", response_model=Snapshot
)
def execute_account_action(
    account_id: str,
    period: str,
    name: str,
    request: ActionRequest,
    session: Session,
    record_id: str | None = Query(None, alias="recordId"),
):
    if name not in {
        "reset",
        "validate",
        "correct",
        "claim-review",
        "recon-review",
        "sign-off",
        "release",
        "advance-bank",
        "allocate",
    }:
        raise HTTPException(404, "Unknown account workflow operation.")
    with LOCK:
        return apply_cycle_action(
            session,
            account_id,
            period,
            name,
            request.expected_revision,
            request.reason,
            record_id,
        )
