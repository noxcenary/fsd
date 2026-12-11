import os

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError

import database  # loads .env first
import auth, admin, resources, needs, documents, recommendations

app = FastAPI(title="NGO ReSource API", version="1.0.0")

# Comma-separated list of browser origins allowed to call the API directly.
# When deployed through Vercel Services the browser uses the same-origin
# /api bridge, so this mainly matters for local development and for a
# separately deployed frontend.
_origins = [
    origin.strip().rstrip("/")
    for origin in os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    # Preview deployments get a fresh *.vercel.app hostname each time.
    allow_origin_regex=r"https://[a-z0-9-]+\.vercel\.app",
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def ensure_schema_middleware(request, call_next):
    # Skip / and /health so readiness checks never block on schema inspection.
    if request.url.path not in ("/", "/health"):
        database.ensure_schema_columns()
    return await call_next(request)


@app.exception_handler(SQLAlchemyError)
async def database_unavailable(_request, _exc):
    # Never leak connection strings or SQL to the browser.
    return JSONResponse(
        status_code=503,
        content={"detail": "Database is unavailable. Please try again shortly."},
    )


@app.get("/")
def root():
    return {"service": "NGO ReSource API", "status": "ok"}


@app.get("/health")
def health():
    try:
        database.query("select 1")
    except SQLAlchemyError as exc:
        raise HTTPException(503, "Database unavailable") from exc
    return {"status": "ok", "database": "connected"}


for module in (auth, admin, resources, needs, documents, recommendations):
    app.include_router(module.router)
