from fastapi import APIRouter, Query
from demo.routes import Session
from demo.models import Snapshot
from .models import (
    UploadRequest,
    MappingRequest,
    CommitRequest,
    ImportPreview,
    ImportHistory,
)
from .intake import upload, remap, commit, history, FIELDS

router = APIRouter(tags=["Controlled CSV intake"])


@router.post(
    "/accounts/{account_id}/cycles/{period}/imports/preview",
    response_model=ImportPreview,
)
def preview_source(
    account_id: str, period: str, request: UploadRequest, session: Session
):
    return upload(session, account_id, period, request)


@router.post(
    "/accounts/{account_id}/cycles/{period}/imports/{id}/mapping",
    response_model=ImportPreview,
)
def map_source(
    account_id: str, period: str, id: str, request: MappingRequest, session: Session
):
    return remap(session, account_id, period, id, request.mapping)


@router.post(
    "/accounts/{account_id}/cycles/{period}/imports/{id}/commit",
    response_model=Snapshot,
)
def accept_source(
    account_id: str, period: str, id: str, request: CommitRequest, session: Session
):
    return commit(session, account_id, period, id, request)


@router.get(
    "/accounts/{account_id}/cycles/{period}/imports", response_model=ImportHistory
)
def read_history(account_id: str, period: str, session: Session):
    return history(session, account_id, period)


from .models import OperationalRegister
from .register import register
from portfolio.models import PortfolioFilters
from demo.service import LOCK


@router.get("/operations/register", response_model=OperationalRegister)
def read_register(
    session: Session,
    cedant: str = "all",
    business_line: str = Query("all", alias="businessLine"),
    period: str = "2026-Q2",
    treaty: str = "all",
):
    with LOCK:
        return register(
            session,
            PortfolioFilters(
                cedant=cedant, business_line=business_line, period=period, treaty=treaty
            ),
        )
