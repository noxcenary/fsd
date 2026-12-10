"""Create the schema and optionally bootstrap an administrator.

Usage (from ngo-backend/):

    python -m scripts.init_db
    python -m scripts.init_db --reset-admin

Reads DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_NAME from the
environment (or ngo-backend/.env).
"""

import argparse
import os
import sys
from pathlib import Path
from uuid import uuid4

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

import bcrypt  # noqa: E402
from dotenv import load_dotenv  # noqa: E402

load_dotenv(BACKEND_DIR / ".env")

from database import query  # noqa: E402


def apply_schema():
    sql = (BACKEND_DIR / "schema.sql").read_text(encoding="utf-8")
    statements = [s.strip() for s in sql.split(";") if s.strip()]
    for statement in statements:
        query(statement)
    print(f"Schema ready ({len(statements)} statements applied).")

    # Repair rows that were inserted with an empty/invalid status (for example
    # by an older seed script); the admin queue only looks at 'pending'.
    repaired = query(
        """update ngos set status = 'pending'
           where status not in ('pending', 'approved', 'rejected')
           returning id"""
    )
    if repaired:
        print(f"Repaired {len(repaired)} NGO row(s) with an invalid status.")


def seed_admin(reset=False):
    email = os.getenv("ADMIN_EMAIL", "").strip().lower()
    password = os.getenv("ADMIN_PASSWORD", "")
    name = os.getenv("ADMIN_NAME", "Platform Admin")

    if not email or not password:
        print("ADMIN_EMAIL / ADMIN_PASSWORD not set; skipped admin bootstrap.")
        return

    if len(password) < 8:
        # The admin account is provisioned by an operator, not through the
        # public registration form, so a short password is allowed with a
        # warning instead of blocking the bootstrap.
        print("Warning: ADMIN_PASSWORD is shorter than 8 characters.")

    password_hash = bcrypt.hashpw(
        password.encode("utf-8")[:72], bcrypt.gensalt()
    ).decode()
    existing = query("select id, role from ngos where email = :e", e=email)

    if existing:
        if reset:
            query(
                """update ngos
                   set password_hash = :h, role = 'admin', status = 'approved'
                   where email = :e""",
                h=password_hash,
                e=email,
            )
            print(f"Admin {email} already existed; password and role were reset.")
        else:
            print(f"Admin {email} already exists; left untouched.")
        return

    query(
        """insert into ngos
             (name, email, password_hash, registration_no, city, role, status)
           values (:name, :email, :h, :reg, :city, 'admin', 'approved')""",
        name=name,
        email=email,
        h=password_hash,
        reg=f"ADMIN-{uuid4().hex[:12]}",
        city=os.getenv("ADMIN_CITY", "Delhi"),
    )
    print(f"Created admin {email}.")


def main():
    parser = argparse.ArgumentParser(description="Initialise the NGO ReSource database")
    parser.add_argument(
        "--reset-admin",
        action="store_true",
        help="reset the configured admin password if the account exists",
    )
    args = parser.parse_args()

    apply_schema()
    seed_admin(reset=args.reset_admin)


if __name__ == "__main__":
    main()
