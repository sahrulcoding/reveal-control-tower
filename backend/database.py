"""One short-lived pooled connection and transaction per operational request."""
import json
import os
from urllib.parse import urlsplit, parse_qs
import psycopg
from psycopg.types.json import Jsonb
from fastapi import HTTPException
from hosting import production
from persistence_codec import dump_state, load_state

MAX_SESSIONS = 64
MAX_PAYLOAD_BYTES = 4 * 1024 * 1024


def database_url() -> str:
    value = os.environ.get("DATABASE_URL", "")
    try:
        parsed = urlsplit(value)
        hostname = parsed.hostname
    except ValueError:
        raise RuntimeError("DATABASE_URL is not a valid PostgreSQL URL") from None
    if parsed.scheme not in {"postgres", "postgresql"} or not hostname:
        raise RuntimeError("DATABASE_URL must be configured for PostgreSQL")
    if production() and (
        not hostname.endswith(".neon.tech")
        or "-pooler." not in hostname
        or parse_qs(parsed.query).get("sslmode") not in (["require"], ["verify-full"])
    ):
        raise RuntimeError("Production requires a pooled Neon PostgreSQL URL with TLS")
    return value


def connect():
    # No resident pool per serverless worker. Neon PgBouncer owns the pool.
    # Disable prepared statements for transaction-pool compatibility.
    return psycopg.connect(database_url(), connect_timeout=10, prepare_threshold=None)


class Transaction:
    def __init__(self, owner):
        self.connection = None
        try:
            self.connection = connect()
            cur = self.connection.cursor()
            cur.execute("SET LOCAL lock_timeout = '5s'")
            cur.execute("SET LOCAL statement_timeout = '15s'")
            cur.execute("SET LOCAL idle_in_transaction_session_timeout = '30s'")
            cur.execute("SELECT version FROM reveal_schema_migrations WHERE version = 1")
            if cur.fetchone() is None:
                raise RuntimeError("Database migration 001 is required")
            cur.execute("SELECT payload, version FROM reveal_demo_sessions WHERE session_id = %s FOR UPDATE", (owner,))
            row = cur.fetchone()
            if row is None:
                # Serialize only admission, never all existing-browser traffic.
                cur.execute("SELECT pg_advisory_xact_lock(73419021)")
                cur.execute("SELECT payload, version FROM reveal_demo_sessions WHERE session_id = %s FOR UPDATE", (owner,))
                row = cur.fetchone()
                if row is None:
                    cur.execute("SELECT count(*) FROM reveal_demo_sessions")
                    if cur.fetchone()[0] >= MAX_SESSIONS:
                        raise HTTPException(503, "Demo session capacity reached. Ask the presenter to archive old sessions.")
                    cur.execute("INSERT INTO reveal_demo_sessions(session_id) VALUES (%s) RETURNING payload, version", (owner,))
                    row = cur.fetchone()
            self.owner, (self.original, self.version) = owner, row
            self.state = load_state(self.original, owner)
        except BaseException:
            self.close()
            raise

    def finish(self, success):
        try:
            if success:
                payload = dump_state(self.state)
                if len(json.dumps(payload, ensure_ascii=True).encode()) > MAX_PAYLOAD_BYTES:
                    raise HTTPException(503, "Demo session storage budget reached. Existing evidence is preserved; ask the presenter to archive this session.")
                if payload != self.original:
                    result = self.connection.execute(
                        "UPDATE reveal_demo_sessions SET payload = %s, version = version + 1, updated_at = now() WHERE session_id = %s AND version = %s",
                        (Jsonb(payload), self.owner, self.version),
                    )
                    if result.rowcount != 1:
                        raise HTTPException(409, "Session changed. Refresh before retrying.")
                self.connection.commit()
            else:
                self.connection.rollback()
        finally:
            self.close()

    def close(self):
        if self.connection is not None:
            self.connection.close()
