import os
from functools import lru_cache
from pathlib import Path

try:
    from dotenv import load_dotenv

    root_env = Path(__file__).resolve().parents[3] / ".env"
    if root_env.exists():
        load_dotenv(root_env)
    else:
        load_dotenv()
except ImportError:
    pass


def normalize_database_url(raw_url: str) -> str:
    """Normalize PostgreSQL URL schemes for SQLAlchemy 2 compatibility."""
    url = (raw_url or "").strip() or "sqlite:///./udyamsakhi.db"
    if url.startswith("postgres://"):
        return "postgresql://" + url[len("postgres://") :]
    return url


class Settings:
    """Application settings loaded from environment variables."""

    APP_NAME: str = os.getenv("APP_NAME", "UdyamSakhi API")
    APP_ENV: str = os.getenv("APP_ENV", "development").strip().lower()
    DEBUG: bool = os.getenv("DEBUG", "false" if os.getenv("APP_ENV") == "production" else "true").lower() in (
        "1",
        "true",
        "yes",
    )
    DATABASE_URL: str = normalize_database_url(os.getenv("DATABASE_URL", "sqlite:///./udyamsakhi.db"))
    FRONTEND_URL: str = os.getenv("FRONTEND_URL", "").strip().rstrip("/")
    CORS_ORIGINS_RAW: str = os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173",
    )
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "").strip()
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-2.0-flash").strip()

    @property
    def is_production(self) -> bool:
        return self.APP_ENV == "production"

    @property
    def database_backend(self) -> str:
        if self.DATABASE_URL.startswith("sqlite"):
            return "sqlite"
        if self.DATABASE_URL.startswith("postgresql"):
            return "postgresql"
        return self.DATABASE_URL.split(":", 1)[0]

    @property
    def cors_origins(self) -> list[str]:
        origins = [o.strip().rstrip("/") for o in self.CORS_ORIGINS_RAW.split(",") if o.strip()]
        if self.FRONTEND_URL and self.FRONTEND_URL not in origins:
            origins.append(self.FRONTEND_URL)
        # Deduplicate while preserving order
        return list(dict.fromkeys(origins))

    @property
    def ai_enabled(self) -> bool:
        return bool(self.GEMINI_API_KEY)


@lru_cache
def get_settings() -> Settings:
    return Settings()
