import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from sqlalchemy.engine import make_url

# Load .env for local development. On Vercel the variables are already present
# in the environment, so this is a no-op there.
load_dotenv(Path(__file__).with_name(".env"))
load_dotenv()


def _create_engine():
    raw_url = os.getenv("DATABASE_URL")
    if not raw_url:
        raise RuntimeError(
            "DATABASE_URL is not set. Copy ngo-backend/.env.example to .env "
            "for local development, or add it in the Vercel project settings."
        )

    url = make_url(raw_url)

    # SQLAlchemy 2.1 defaults bare postgresql:// URLs to the psycopg (v3)
    # driver. Make that explicit so local and Vercel installations behave the
    # same way, while still respecting an explicit driver such as psycopg2.
    if url.drivername in ("postgres", "postgresql"):
        url = url.set(drivername="postgresql+psycopg")

    engine_args = {
        "pool_pre_ping": True,
        # Serverless functions are recycled often; drop stale connections.
        "pool_recycle": 300,
    }

    if url.get_backend_name() == "postgresql":
        # Supabase requires TLS. Local Postgres usually does not.
        remote = url.host and url.host not in ("localhost", "127.0.0.1", "::1")
        if remote and "sslmode" not in url.query:
            url = url.update_query_dict({"sslmode": "require"})
        engine_args["connect_args"] = {"connect_timeout": 15}
        # Keep the pool tiny: one warm connection per function instance is
        # enough and avoids exhausting Supabase's pooler under load.
        engine_args["pool_size"] = int(os.getenv("DB_POOL_SIZE", "2"))
        engine_args["max_overflow"] = 0

    return create_engine(url, **engine_args)


engine = _create_engine()
_schema_checked = False


def query(sql, **params):
    """Run one statement and return rows as plain dictionaries."""
    with engine.begin() as conn:
        result = conn.execute(text(sql), params)
        return [dict(r) for r in result.mappings()] if result.returns_rows else []


def ensure_schema_columns():
    """Add new columns idempotently if running against an older database."""
    global _schema_checked
    if _schema_checked:
        return

    rows = query(
        """
        select table_name, column_name
        from information_schema.columns
        where table_schema = 'public'
          and (
            (table_name = 'ngos' and column_name = 'phone')
            or (
              table_name = 'resources'
              and column_name in ('owner_completed', 'claimer_completed')
            )
          )
        """
    )
    existing = {(row["table_name"], row["column_name"]) for row in rows}
    if ("ngos", "phone") not in existing:
        query("alter table ngos add column if not exists phone text")
    if ("resources", "owner_completed") not in existing:
        query(
            "alter table resources add column if not exists owner_completed boolean not null default false"
        )
    if ("resources", "claimer_completed") not in existing:
        query(
            "alter table resources add column if not exists claimer_completed boolean not null default false"
        )
        query(
            "update resources set owner_completed = true, claimer_completed = true where status = 'completed'"
        )
    _schema_checked = True
