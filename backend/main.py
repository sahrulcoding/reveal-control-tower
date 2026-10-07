from fastapi import FastAPI

app = FastAPI(
    title="REVEAL Control Tower API",
    version="0.1.0"
)

@app.get("/")
def root():
    return {
        "status": "ok",
        "service": "REVEAL Control Tower Backend"
    }

@app.get("/health")
def health():
    return {
        "status": "healthy"
    }