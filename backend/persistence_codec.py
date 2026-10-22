"""Versioned JSON codec, with a closed type registry (never pickle/eval)."""
import base64
from dataclasses import fields
from datetime import datetime
from pydantic import BaseModel
from demo.models import AuditEvent
from demo.state import DemoState
from operations.models import ImportPreview
from state_context import WorkingState

MODELS = {"AuditEvent": AuditEvent, "ImportPreview": ImportPreview}


def encode(value):
    if isinstance(value, datetime):
        return {"$type": "datetime", "value": value.isoformat()}
    if isinstance(value, bytes):
        return {"$type": "bytes", "value": base64.b64encode(value).decode("ascii")}
    if isinstance(value, BaseModel):
        name = type(value).__name__
        if name not in MODELS:
            raise ValueError("Unsupported persisted model")
        return {"$type": name, "value": value.model_dump(mode="json")}
    if isinstance(value, dict):
        return {k: encode(v) for k, v in value.items()}
    if isinstance(value, list):
        return [encode(v) for v in value]
    if value is None or type(value) in (str, int, bool):
        return value
    raise ValueError("Unsupported persisted value")


def decode(value):
    if isinstance(value, list):
        return [decode(v) for v in value]
    if not isinstance(value, dict):
        return value
    tag = value.get("$type")
    if tag == "datetime":
        return datetime.fromisoformat(value["value"])
    if tag == "bytes":
        return base64.b64decode(value["value"], validate=True)
    if tag in MODELS:
        return MODELS[tag].model_validate(value["value"])
    if tag:
        raise ValueError("Unknown persisted type")
    return {k: decode(v) for k, v in value.items()}


def dump_state(state: WorkingState) -> dict:
    return {
        "schema": 1,
        "cycles": [
            {"key": list(key) if isinstance(key, tuple) else [key],
             "state": {f.name: encode(getattr(value, f.name)) for f in fields(DemoState)}}
            for key, value in state.cycles.items()
        ],
        "previews": encode(state.previews),
    }


def load_state(payload: dict, owner: str) -> WorkingState:
    if payload.get("schema") != 1:
        raise ValueError("Unsupported state schema; migration required")
    state = WorkingState(owner=owner)
    for item in payload["cycles"]:
        key = item["key"]
        if len(key) not in (1, 2) or key[0] != owner:
            raise ValueError("Persisted session ownership mismatch")
        state.cycles[key[0] if len(key) == 1 else tuple(key)] = DemoState(**decode(item["state"]))
    state.previews = decode(payload["previews"])
    if any(v["session"] != owner for v in state.previews.values()):
        raise ValueError("Persisted preview ownership mismatch")
    return state
