from collections.abc import Generator
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker, Session

from backend.app.core.config import get_settings

settings = get_settings()

connect_args = {"check_same_thread": False} if settings.DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(
    settings.DATABASE_URL,
    connect_args=connect_args,
    future=True,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine, future=True)

Base = declarative_base()


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db() -> None:
    from sqlalchemy import text
    from backend.app.models import entities  # noqa: F401

    Base.metadata.create_all(bind=engine)

    # Lightweight idempotent SQLite column migrations for evolved studio tables
    if settings.DATABASE_URL.startswith("sqlite"):
        migrations = [
            ("brand_assets", "business_category", "TEXT DEFAULT 'Small Business'"),
            ("brand_assets", "business_description", "TEXT DEFAULT ''"),
            ("brand_assets", "brand_descriptions", "TEXT DEFAULT '[]'"),
            ("brand_assets", "logo_concepts", "TEXT DEFAULT '[]'"),
            ("brand_assets", "brand_introduction", "TEXT DEFAULT ''"),
            ("brand_assets", "generation_mode", "TEXT DEFAULT 'demo-fallback'"),
            ("brand_assets", "is_demo", "INTEGER DEFAULT 1"),
            ("brand_assets", "data_source_note", "TEXT DEFAULT ''"),
            ("marketing_campaigns", "content_type", "TEXT DEFAULT 'WhatsApp promotional message'"),
            ("marketing_campaigns", "platform", "TEXT DEFAULT 'WhatsApp'"),
            ("marketing_campaigns", "tone", "TEXT DEFAULT 'Friendly'"),
            ("marketing_campaigns", "content_length", "TEXT DEFAULT 'Medium'"),
            ("marketing_campaigns", "generation_mode", "TEXT DEFAULT 'demo-fallback'"),
            ("marketing_campaigns", "is_demo", "INTEGER DEFAULT 1"),
            ("marketing_campaigns", "data_source_note", "TEXT DEFAULT ''"),
        ]
        with engine.begin() as conn:
            for table, col, definition in migrations:
                cols = [row[1] for row in conn.execute(text(f"PRAGMA table_info({table})")).fetchall()]
                if col not in cols:
                    conn.execute(text(f"ALTER TABLE {table} ADD COLUMN {col} {definition}"))
