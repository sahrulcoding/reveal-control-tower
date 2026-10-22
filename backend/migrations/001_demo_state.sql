-- Safe to run again. No existing state is overwritten. Run in Neon SQL Editor.
BEGIN;
SELECT pg_advisory_xact_lock(73419020);
CREATE TABLE IF NOT EXISTS reveal_schema_migrations (
    version integer PRIMARY KEY,
    applied_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS reveal_demo_sessions (
    session_id text PRIMARY KEY CHECK (session_id ~ '^[a-zA-Z0-9_-]{8,80}$'),
    payload jsonb NOT NULL DEFAULT '{"schema":1,"cycles":[],"previews":{}}'::jsonb,
    version bigint NOT NULL DEFAULT 0 CHECK (version >= 0),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CHECK (payload ->> 'schema' = '1'),
    CHECK (octet_length(payload::text) <= 4194304)
);
INSERT INTO reveal_schema_migrations(version) VALUES (1) ON CONFLICT DO NOTHING;
COMMIT;
