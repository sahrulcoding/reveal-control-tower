from typing import Annotated
from fastapi import APIRouter, Depends, Header, HTTPException
from .models import ActionRequest, AuditEvent, Snapshot
from .service import LOCK, action, get_state, snapshot

router = APIRouter(prefix="/demo", tags=["Functional synthetic demo"])


def session_id(
    x_demo_session: Annotated[
        str, Header(min_length=8, max_length=80, pattern=r"^[a-zA-Z0-9_-]+$")
    ] = "shared-demo",
) -> str:
    return x_demo_session


Session = Annotated[str, Depends(session_id)]


@router.get("/snapshot", response_model=Snapshot)
def read_snapshot(session: Session):
    with LOCK:
        return snapshot(get_state(session))


@router.get("/audit", response_model=list[AuditEvent])
def read_audit(session: Session):
    with LOCK:
        return list(get_state(session).events)


def execute(session: str, request: ActionRequest, name: str):
    with LOCK:
        return action(
            get_state(session), name, request.expected_revision, request.reason
        )


@router.post("/reset", response_model=Snapshot)
def reset(request: ActionRequest, session: Session):
    return execute(session, request, "reset")


@router.post("/validation/run", response_model=Snapshot)
def rerun(request: ActionRequest, session: Session):
    return execute(session, request, "validate")


@router.post("/exceptions/{id}/apply-correction", response_model=Snapshot)
def correct(id: str, request: ActionRequest, session: Session):
    if id != "DEMO-EX-01":
        raise HTTPException(404, "Unknown demo premium exception.")
    return execute(session, request, "correct")


@router.post("/claims/{id}/review", response_model=Snapshot)
def review_claim(id: str, request: ActionRequest, session: Session):
    if id != "SYN-CLM-001":
        raise HTTPException(404, "Unknown demo claim.")
    return execute(session, request, "claim-review")


@router.post("/reconciliation/review", response_model=Snapshot)
def review_reconciliation(request: ActionRequest, session: Session):
    return execute(session, request, "recon-review")


@router.post("/sign-off", response_model=Snapshot)
def sign_off(request: ActionRequest, session: Session):
    return execute(session, request, "sign-off")


@router.post("/release", response_model=Snapshot)
def release(request: ActionRequest, session: Session):
    return execute(session, request, "release")


@router.post("/scenario/advance-bank", response_model=Snapshot)
def advance_bank(request: ActionRequest, session: Session):
    return execute(session, request, "advance-bank")


@router.post("/reconciliation/allocate", response_model=Snapshot)
def allocate(request: ActionRequest, session: Session):
    return execute(session, request, "allocate")
