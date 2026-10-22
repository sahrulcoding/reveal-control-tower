"""Idempotent schema setup executed by the Vercel backend Build Command.

Reads only DATABASE_URL; never creates users, deletes rows, or overwrites demo
evidence. No database connection is made by importing the FastAPI entrypoint.
"""
from pathlib import Path
from database import connect


def main():
    try:
        with connect() as connection:
            connection.autocommit = True
            connection.execute((Path(__file__).parent / "migrations/001_demo_state.sql").read_text())
        print("REVEAL database schema 001 is available; existing evidence preserved.")
    except Exception as error:
        # A driver error may contain connection details. Do not print it.
        raise SystemExit(f"Schema setup failed ({type(error).__name__}). Check backend DATABASE_URL and Neon availability.") from None


if __name__ == "__main__":
    main()
