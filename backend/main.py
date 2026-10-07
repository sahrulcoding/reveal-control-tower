from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from demo.routes import router as demo_router

app = FastAPI(title="REVEAL Control Tower API", version="0.2.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"status": "ok", "service": "REVEAL Control Tower Backend"}


@app.get("/health")
def health():
    return {"status": "healthy", "service": "REVEAL API"}


app.include_router(demo_router)
