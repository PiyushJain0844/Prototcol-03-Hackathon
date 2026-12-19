import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from backend.app.api.routes import router as api_router
from backend.app.core.config import get_settings
from backend.app.database.session import check_db_connection, init_db

logger = logging.getLogger("udyamsakhi")
settings = get_settings()


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description="AI-powered entrepreneurship companion backend for Indian women founders.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response


@app.exception_handler(Exception)
async def global_exception_handler(_: Request, exc: Exception):
    # Log type only (avoid dumping sensitive request bodies or stack traces to clients)
    logger.error("Unhandled server exception: %s", type(exc).__name__)
    return JSONResponse(
        status_code=500,
        content={"detail": "An unexpected server error occurred. Please try again."},
    )


app.include_router(api_router)


@app.get("/")
def root():
    return {
        "name": "UdyamSakhi API",
        "tagline": "From Skills to Startups. From Ideas to Independence.",
        "docs": "/docs",
        "health": "/health",
        "api_health": "/api/health",
    }


@app.get("/health")
def health():
    db_ok = check_db_connection()
    status_code = 200 if db_ok else 503
    return JSONResponse(
        status_code=status_code,
        content={
            "status": "ok" if db_ok else "degraded",
            "app_name": settings.APP_NAME,
            "environment": settings.APP_ENV,
            "database": f"{settings.database_backend}-connected" if db_ok else "disconnected",
            "ai_mode": "gemini-live" if settings.ai_enabled else "curated-fallback",
            "gemini_model": settings.GEMINI_MODEL,
        },
    )
