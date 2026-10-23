# REVEAL Production recovery — 23 October 2026

Status: backend authenticated access verified in the cloud; frontend deployment and complete browser workflow verification in progress. Do not treat this interim status as a completed end-to-end acceptance test.

## Targets and evidence

- Repository: `sahrulcoding/reveal-control-tower`; only `work/reveal-vercel-neon` is modified.
- Existing backend: `reveal-api-sahrul`; frontend: `reveal-demo-sahrul`; both use Singapore `sin1`.
- Both previous Production deployments used migration commit `8317c13` and the required branch, confirmed through Vercel Dashboard and deployment API.
- Existing Neon project `reveal-demo`, PostgreSQL 16, Singapore; production branch and database `neondb` are retained.
- Read-only Neon inspection confirmed migration version 1 applied on 22 October, with `reveal_schema_migrations` and `reveal_demo_sessions` present. Initially zero session rows. No data or audit evidence was deleted.
- Existing backend database environment configuration was retained. The supported Python Function starts without a resident Uvicorn process; `/health` returns 200.

## Authentication failure and recovery

The reported browser error is produced only when the server proxy receives a JSON HTTP 401 from FastAPI. The FastAPI operational middleware validates the API key and signed browser session before opening a database transaction. Thus a successful liveness response does not establish operational authentication or database access.

Previous secret values were stored as Vercel Secret variables and cannot be read back. Their exact previous mismatch (API key versus session signing key) cannot be proven retrospectively. Frontend secret edit timestamps differed from backend timestamps. This supports investigation of synchronization but is not proof of a particular old secret value. The patch logs only allowlisted authentication-failure categories, never headers, tokens, passwords, payloads or cookies.

Two independent cryptographically random keys were generated privately, and `REVEAL_API_KEY` and `REVEAL_SESSION_SECRET` were synchronized across both projects' Production environments as Secret variables. Values were not committed or displayed. Stable backend and frontend origins were explicitly set to `https://reveal-api-sahrul.vercel.app` and `https://reveal-demo-sahrul.vercel.app`.

Backend redeployment `dpl_D9DYcEKoBvF2sT4fntgdcRCPq1jJ` reached Ready. An authenticated HTTPS request to Production `/portfolio` and `/demo/snapshot`, using the new key and signed identity, returned 200 and loaded persisted state from Neon. Unauthenticated operational requests returned 401. This verifies the backend key/session/database boundary after recovery; the frontend proxy must also be tested.

## Frontend repair

- Added an IndonesiaRe-branded login page using the existing demo username/password. This avoids reliance on the browser's native HTTP Basic dialog, which the Cloud Browser could not open.
- Added a separate signed access cookie with an eight-hour expiry, HttpOnly, Secure and SameSite=Strict. It is bound to the configured username, password and signing secret. A workflow identity alone cannot authenticate.
- Login is restricted to same-origin form submissions with a bounded 4 KiB body. Existing server-side route authentication, same-origin JSON mutation checks, and Basic compatibility remain.
- Re-login retains a valid existing workflow identity. No database rows are removed by sign-in or key rotation.
- Fixed a missing-cookie null dereference in the authenticated backend health proxy.
- Updated Next.js and eslint-config-next from 16.4.0 to 16.4.2 after the production build identified a known security issue. Official advisory: https://nextjs.org/blog/nextjs-security-update-october-14-2026 (patched 16.4 line begins at 16.4.1).

## Current verification

- Frontend unit tests: 27 passed.
- ESLint, TypeScript and production build: passed on Next.js 16.4.2.
- Production-build HTTP authentication integration (`node scripts/verify-auth.mjs`): passed login, invalid password, CSRF, oversized body, cookie flags, protected dashboard/API, forged cookie, workflow/access separation, identity retention and missing-cookie health handling.
- Backend domain regression: 68 passed; the separate 10-test PostgreSQL integration suite is being rerun against a disposable local database. Never point that suite at Neon Production because it creates and drops its own test schema.
- Cloud backend: liveness, authenticated portfolio/snapshot, and unauthenticated rejection verified.
- Complete cloud Guided Demo, imports, browser refresh persistence, browser isolation and final financial results: pending browser verification.

## Rollback

Use Vercel Instant Rollback only to a known compatible deployment on `work/reveal-vercel-neon`. Old deployments contain old environment snapshots: rolling back code does not automatically apply the rotated secrets. Prefer redeploying a known commit with the current synchronized Production variables. Never restore exposed old keys to make an old deployment work.

Keep the Neon database and schema. Migration 001 is additive and already applied; no down migration or data reset is necessary. Key rotation expires old signed cookies, but retains their stored rows and audit history. Do not delete rows as troubleshooting.
