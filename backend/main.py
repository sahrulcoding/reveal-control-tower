from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.responses import JSONResponse
from hosting import api_key, require_api_key, production, session_secret
from database import database_url
from state_middleware import StateMiddleware
from demo.routes import router as demo_router
from portfolio.routes import router as portfolio_router

from operations.routes import router as intake_router

api_key()  # Refuse production startup without credentials.
session_secret()
if production():
    database_url()  # Validation only; no database work during serverless import.
app = FastAPI(title="REVEAL Control Tower API", version="0.4.0",
              docs_url=None, redoc_url=None, openapi_url=None)


@app.middleware("http")
async def public_boundary(request: Request, call_next):
    # Reject credentials before FastAPI parses a potentially large JSON body.
    if request.url.path not in {"/", "/health", "/health/"}:
        try:
            require_api_key(request)
        except HTTPException as error:
            return JSONResponse({"detail": error.detail}, status_code=error.status_code,
                                headers={"Cache-Control": "no-store"})
    length = request.headers.get("content-length", "0")
    if not length.isdigit() or len(length) > 10:
        return JSONResponse({"detail": "Invalid content length"}, status_code=400)
    if int(length) > 2 * 1024 * 1024:
        return JSONResponse({"detail": "Request exceeds the sandbox upload limit"}, status_code=413)
    response = await call_next(request)
    response.headers["Cache-Control"] = "no-store"
    return response


@app.get("/")
def root():
    return {"status": "ok", "service": "REVEAL Control Tower Backend"}


@app.get("/health")
def health():
    return {"status": "healthy", "service": "REVEAL API"}


app.include_router(demo_router, dependencies=[Depends(require_api_key)])
app.include_router(portfolio_router, dependencies=[Depends(require_api_key)])

app.include_router(intake_router, dependencies=[Depends(require_api_key)])
app.add_middleware(StateMiddleware)
