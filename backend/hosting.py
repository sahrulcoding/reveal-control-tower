"""Server credentials and signed browser identity for the competition demo."""
import os
import re
import time
import base64
import hashlib
import hmac
from hmac import compare_digest
from fastapi import HTTPException, Request


def production() -> bool:
    return os.environ.get("REVEAL_ENV") == "production" or bool(os.environ.get("VERCEL")) or bool(os.environ.get("RENDER"))


def api_key() -> str:
    key = os.environ.get("REVEAL_API_KEY", "")
    if production() and len(key) < 32:
        raise RuntimeError("REVEAL_API_KEY must contain at least 32 characters in production")
    return key


def session_secret() -> str:
    secret = os.environ.get("REVEAL_SESSION_SECRET", "")
    if production() and len(secret) < 32:
        raise RuntimeError("REVEAL_SESSION_SECRET must contain at least 32 characters in production")
    return secret


def session_owner(request: Request) -> str:
    owner = request.headers.get("X-Demo-Session", "")
    if not re.fullmatch(r"[a-zA-Z0-9_-]{8,80}", owner):
        raise HTTPException(401, "A browser session is required")
    secret = session_secret()
    if secret:
        token = request.headers.get("X-Reveal-Session", "")
        parts = token.split(".")
        if len(token) > 200 or len(parts) != 3:
            raise HTTPException(401, "Signed browser session required")
        identity, expires, signature = parts
        now = int(time.time())
        if (identity != owner or not re.fullmatch(r"[a-f0-9-]{36}", identity)
                or not re.fullmatch(r"\d{10}", expires)
                or not now < int(expires) <= now + 8 * 60 * 60):
            raise HTTPException(401, "Browser session expired or invalid")
        expected = base64.urlsafe_b64encode(hmac.new(secret.encode(), f"{identity}.{expires}".encode(), hashlib.sha256).digest()).decode().rstrip("=")
        if not compare_digest(signature.encode(), expected.encode()):
            raise HTTPException(401, "Browser session signature is invalid")
    return owner


def require_api_key(request: Request) -> None:
    key = api_key()
    supplied = request.headers.get("X-Reveal-Api-Key", "")
    if key and not compare_digest(supplied.encode(), key.encode()):
        raise HTTPException(401, "Server credentials required")
