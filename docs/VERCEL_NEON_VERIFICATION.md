> Historical local verification for migration commit `8317c13`. For the current Production recovery and cloud evidence, see [PRODUCTION_RECOVERY_2026-10-23.md](PRODUCTION_RECOVERY_2026-10-23.md).

# REVEAL — Vercel + Neon verification record

Prepared on 22 October 2026 for `work/reveal-vercel-neon`, based on `work/reveal-render-free` at `9dd76d5de67a9ced09c12b412db4eda3093a7340`.

**Conclusion:** the migration passes local regression, real PostgreSQL integration, a production Next.js browser workflow, and the official Vercel Python builder. No cloud deployment was performed. Account-specific Vercel/Neon operation and Hobby eligibility for the competition remain unverified. Follow [the deployment guide](VERCEL_NEON_DEPLOY.md) before sharing a URL.

## Implemented behavior

| Requirement | Evidence / implementation |
| --- | --- |
| Preserve financial results | `backend/demo/calculations.py`, fixture datasets, workflow action engine, validation/gates, portfolio calculations and financial response contracts retain their calculation semantics. The original source premium remains 100,000; controlled correction is 120,000; total controlled premium 620,000; net statement 442,500; final receipt allocation 442,500 and residual 0. |
| Two projects, same repository | `frontend/vercel.json` selects Next.js; `backend/vercel.json` selects FastAPI. Both specify one `sin1` region. Dashboard root directories and branch selection are documented. |
| Serverless Python entrypoint | The official `@vercel/python` detector resolves `main:app`. It produces a Python 3.12 function with `vc__handler__python.vc_handler`, not a resident Uvicorn service. |
| Same-origin API boundary | Browser calls remain `/api/backend`. The server accepts only allowlisted GET/POST operations, verifies Basic credentials and signed cookies, checks mutation origin/content type, injects server credentials, rejects redirects and does not relay upstream cookies or hosting HTML. |
| Persistent mutable state | PostgreSQL JSONB holds complete per-browser working state, including source bytes, accepted imports, mappings/hashes, overrides, revisions, release versions, clock, bank/settlement and audit. `state_context.py` contains request-local copies only, with no implicit memory fallback. |
| Concurrency and atomicity | One row lock per browser, SQL transaction before success response, domain `expectedRevision`, and database row-version compare-and-swap. PostgreSQL advisory locks protect first admission and schema initialization. |
| Shared authentication | HTTP Basic at the frontend; API key plus HMAC-signed browser session at backend. Production refuses incomplete credentials or a non-pooled/non-TLS Neon database URL. All operational routes, including catalog/register/imports/audit, use this boundary. Only liveness endpoints are public. |
| Secrets | Environment examples contain placeholders only. Backend URL/API key/signing secret are read server-side. No database connection string is required by the frontend. Existing `server-only` import boundary is retained. |
| Reproducible setup | Backend Build Command runs `initialize_database.py`; migration 001 is idempotent and serialized. Existing state is never automatically seeded over, deleted, or reset by build/startup. Each new browser lazily initializes synthetic fixtures. |
| UI/branding | IndonesiaRe assets and account navigation are retained. Only persistence/provenance explanatory text changes. Settled workflow screenshot was inspected locally for layout and expected figures. |

## Executed checks

Environment: Node **24.19.0**, Python **3.12.14**, PostgreSQL **16.2**, Next.js **16.4.0**, Chromium **153**, local HTTPS reverse proxies. PostgreSQL is a real local server, not an SQLite substitute or mocked driver. A container-specific launch harness was used; no hosted database was created.

| Check | Result | Detail |
| --- | --- | --- |
| Baseline backend suite before migration | PASS | 68 tests on the exact base snapshot. All 157 repository blobs were checked against their base Git hashes before editing. |
| Migrated unit/regression suite | PASS | 68 unit/regression tests. Memory-eviction/admission tests were replaced with tests for the PostgreSQL boundary/configuration because idle-memory eviction no longer applies. |
| Full backend suite with PostgreSQL | PASS | **78 tests, 0 failures, 0 skips**, including **10 database integration tests**. |
| Frontend `npm test` | PASS | **26 tests**, including Vercel origins, signed-cookie tampering/expiry, authorization, proxy allowlisting, same-origin mutations, filters, display precision and lifecycle behavior. |
| Frontend `npm run lint` | PASS | ESLint completed successfully. |
| Frontend TypeScript | PASS | `npx tsc --noEmit` executed from `frontend`. |
| Frontend production build | PASS | `npm run build`; dynamic proxy routes and existing account routes are retained. |
| Generated response contracts | PASS | `python export_frontend_contract.py` produced no contract diffs. |
| Browser bundle secret check | PASS | A production build with four private sentinel values (API key, signing secret, demo password, database URL) completed; none appeared in `.next/static` browser assets. No real credentials were used. |
| Official Vercel Python builder | PASS locally | `@vercel/python` **28.0.0**, `@vercel/frameworks` **3.35.0**. Entrypoint detector returned `main:app`; actual function build and schema setup succeeded. **895 bundled files / 31,753,352 measured bytes (~30.3 MiB)**. Framework route dispatch targets `/fastapi` and preserves the original request path. This is not a Vercel cloud deployment. |
| Schema initialization | PASS | Initialization script and migration ran repeatedly without deleting existing state. Integration test reran migration after a correction and confirmed identical state/version. |
| Complete Guided Demo in browser | PASS | All seven UI actions: correction → claim review → reconciliation → sign-off → release → receipt → allocation. Final statement **442,500**, allocation **442,500**, residual **0**, revision **7**, **9 audit events**. |
| Browser refresh/isolation | PASS | Reload preserved settled state. A second browser context received its own signed cookie and revision 0. Cookie flags were `HttpOnly`, `Secure`, `SameSite=Strict`; zero page JavaScript errors. |
| Git whitespace check | PASS | `git diff --check`. |

Browser-test configuration initially included serverless Chromium's `--single-process` flag, which produced inconsistent context isolation. Removing that flag restored proper separate-context behavior and the full browser test passed. Browser web security remained enabled for the successful test, including the application's mutation-origin check. The application authentication/isolation checks were not weakened to obtain this result.

## PostgreSQL integration coverage

The committed suite `backend/tests/test_postgres.py` creates a random schema in the explicitly configured **disposable test database** and drops only that schema afterwards. Never use the competition database as the test target.

Coverage includes:

- Full workflow, gate rejection, correction preservation, release/settlement and reset retention.
- Fresh Python subprocesses reading identical snapshots after every major step, proving independence from process memory.
- CSV preview/mapping/acceptance across requests and processes; raw bytes and SHA256 roundtrip; duplicate acceptance rejection; history retained across reset.
- Browser, account, and quarter isolation; aggregation over all 12 synthetic cycles.
- Two simultaneous mutations at the same revision: exactly one 200 and one 409; one revision increment and one audit event.
- Concurrent first requests for one browser: a single database row, including at the session-cap boundary.
- Commit failure and connection outage: 503, previous persisted state unchanged, no success response before commit.
- Missing/tampered/expired/mismatched credentials and sessions rejected before database work; docs/OpenAPI unavailable.
- Stored-session, payload, and chunked-request limits preserving existing state.
- Idempotent migration, lossless typed JSON codec, compare-and-swap guard, and unrelated-browser progress while another row is locked.

## Reproduce automated checks

From the repository root, for a maintainer with dependencies installed:

```bash
cd backend
python -m pip install -r requirements-dev.txt
# Set REVEAL_TEST_DATABASE_URL to a disposable PostgreSQL database in this shell.
# Without it, the 10 DB tests are explicitly skipped, not treated as executed.
python -m unittest discover -s tests -v
python export_frontend_contract.py
cd ../frontend
npm ci
npm test
npm run lint
npx tsc --noEmit
npm run build
```

The successful local browser run used the built frontend via `next start`, the actual FastAPI app with API key/session signing enabled, a real PostgreSQL server, and HTTPS reverse proxies with test certificates. Backend used local development database configuration so production's Neon-only URL validation was not bypassed in application code. No public test domain, external Vercel project, real database secret, or paid resource was used. The cloud walkthrough is reproducible through the Dashboard checklist in the deployment guide.

## Remaining limitations and deployment gates

1. **Actual Vercel/Neon deployment is unperformed:** GitHub App access, commit-author eligibility, exact Dashboard behavior, cloud build environment, regional Neon connectivity/TLS/pooling, stable Production domains, cold-start latency, account quotas and the end-to-end hosted workflow must still be checked manually. A locally built Vercel function does not prove these account-specific operations.
2. **Hobby terms:** free technical compatibility does not confirm the competition qualifies as noncommercial personal use, particularly if financial gain/prize money or company use is involved. Official guidance does not specifically settle this scenario. Do not describe eligibility as approved by Vercel.
3. **Session lifecycle:** cookie access lasts eight hours. Clearing/expiring it starts a new browser identity; earlier database evidence remains retained, with no UI recovery/linking feature. API key/secret rotation must be coordinated across projects.
4. **Bounded demonstration:** 64 stored sessions; 4 MiB state per session; 2 MiB retained input bytes; 10,000 retained import rows. Oversized responses/requests are rejected. A presenter must archive old evidence before deliberately deleting sessions to reclaim capacity. No automatic audit deletion or truncation is introduced.
5. **JSONB snapshot trade-off:** all state of one browser is locked/rewritten together. This preserves existing semantics and simple atomicity for a small demo, but is not a normalized accounting database or high-throughput architecture. PostgreSQL administrators can alter evidence; the audit is not cryptographically tamper-proof.
6. **Existing product scope remains:** synthetic TL fixtures, supplied-rate premium rules, human claim review, and explicit bank receipt/allocation. Other insurance products, real payment execution, actuarial A/E computation, original confidential annex ingestion, employee RBAC and production regulatory controls are not added or claimed.
7. **Old live memory is not automatically transferred:** unknown state inside an existing Render process cannot be recovered after it disappears. This branch persists subsequent demonstration activity in PostgreSQL and begins new browser sessions from canonical fixtures. Old hosting branches remain untouched.
8. **Free quotas and availability:** no always-warm guarantee, paid add-ons, keep-alive service, or quota circumvention. Exhaustion or cold starts may interrupt a competition session. Check the actual account dashboards before presenting.

Rollback, variable names, automatic schema setup, branch selection and troubleshooting are in [VERCEL_NEON_DEPLOY.md](VERCEL_NEON_DEPLOY.md). No merge into `main` or any existing deployment/finalization branch is part of this change.
