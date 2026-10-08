"""Server credential boundary for the single-process competition sandbox."""
import os
from hmac import compare_digest
from fastapi import HTTPException, Request


def api_key() -> str:
    key = os.environ.get("REVEAL_API_KEY", "")
    production = (os.environ.get("REVEAL_ENV") == "production" or bool(os.environ.get("RENDER"))
                  or os.environ.get("REPLIT_DEPLOYMENT") == "1"
                  or os.environ.get("REVEAL_HOSTING_MODE") == "replit")
    if production and len(key) < 32:
        raise RuntimeError("REVEAL_API_KEY must contain at least 32 characters in production")
    return key


def require_api_key(request: Request) -> None:
    key = api_key()
    supplied = request.headers.get("X-Reveal-Api-Key", "")
    if key and not compare_digest(supplied.encode(), key.encode()):
        raise HTTPException(401, "Server credentials required")
