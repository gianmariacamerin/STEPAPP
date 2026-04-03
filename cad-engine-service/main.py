from fastapi import FastAPI

app = FastAPI(
    title="CAD Engine Service",
    description="Microservice for compiling CadQuery code into STEP files via OpenCASCADE",
    version="0.1.0",
)


@app.get("/")
async def root():
    return {"status": "ok", "message": "CAD Engine Service is running"}


@app.get("/health")
async def health():
    return {"status": "healthy"}
