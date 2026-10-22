"""Commit all business state before sending a successful ASGI response."""
import logging
import anyio
from fastapi import HTTPException, Request
from fastapi.responses import JSONResponse
from starlette.concurrency import run_in_threadpool
from database import Transaction
from hosting import require_api_key, session_owner
from state_context import CURRENT

MAX_BODY = 2 * 1024 * 1024
MAX_RESPONSE = 4 * 1024 * 1024  # Below Vercel's 4.5 MB function payload ceiling.
logger = logging.getLogger(__name__)


class StateMiddleware:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http" or scope["path"] in {"/", "/health", "/health/"}:
            return await self.app(scope, receive, send)
        tx = token = None
        messages = []
        try:
            request = Request(scope)
            require_api_key(request)
            owner = session_owner(request)
            # Consume before locking a DB row, including chunked bodies.
            content, size = [], 0
            while True:
                msg = await receive()
                if msg["type"] == "http.disconnect":
                    return
                size += len(msg.get("body", b""))
                if size > MAX_BODY:
                    raise HTTPException(413, "Request exceeds the sandbox upload limit")
                content.append(msg.get("body", b""))
                if not msg.get("more_body", False):
                    break
            delivered = False

            async def replay():
                nonlocal delivered
                if not delivered:
                    delivered = True
                    return {"type": "http.request", "body": b"".join(content), "more_body": False}
                return await receive()

            response_size = 0

            async def collect(message):
                nonlocal response_size
                response_size += len(message.get("body", b""))
                if response_size > MAX_RESPONSE:
                    raise HTTPException(503, "Demo response is too large. Use a narrower account view; existing evidence is preserved.")
                messages.append(message)

            tx = await run_in_threadpool(Transaction, owner)
            token = CURRENT.set(tx.state)
            await self.app(scope, replay, collect)
            status = next(m["status"] for m in messages if m["type"] == "http.response.start")
            await run_in_threadpool(tx.finish, status < 400)
        except HTTPException as error:
            messages = []
            response = JSONResponse({"detail": error.detail}, status_code=error.status_code,
                                    headers={"Cache-Control": "no-store", **(error.headers or {})})
            await response(scope, receive, send)
        except Exception as error:
            # Never log database URLs, request bodies, headers or driver messages.
            logger.error("State transaction failed (%s)", type(error).__name__)
            messages = []
            response = JSONResponse({"detail": "Persistent control service unavailable. Refresh before retrying; contact the presenter if this continues."},
                                    status_code=503, headers={"Cache-Control": "no-store", "Retry-After": "5"})
            await response(scope, receive, send)
        finally:
            if token is not None:
                CURRENT.reset(token)
            if tx is not None:
                with anyio.CancelScope(shield=True):
                    await run_in_threadpool(tx.close)
        for message in messages:
            await send(message)
