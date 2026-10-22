# REVEAL Control Tower — portfolio operations sandbox

A Next.js / Base UI frontend connected to one authoritative FastAPI calculation
and control layer. IndonesiaRe branding, a guided account lifecycle and the
approved light editorial visual system are integrated. Read the
[finalization review](docs/FINALIZATION_REVIEW.md) for navigation, workflow state
definitions, checks and remaining sandbox limitations.
Phase 1 supports a multi-account Technical Accounting sandbox, with explicit source coverage and preserved TL controls. Read [v2 architecture](docs/V2_FOUNDATION.md) and [source inventory](docs/SOURCE_INVENTORY.md).

## Vercel Hobby + Neon Free

This branch uses PostgreSQL as the authoritative session/workflow store. Follow
[the Dashboard deployment guide](docs/VERCEL_NEON_DEPLOY.md) and
[verification evidence and limitations](docs/VERCEL_NEON_VERIFICATION.md).
Two Vercel projects use roots `frontend` and `backend`; share only the frontend URL.
The previous Render guide describes the historical memory-backed deployment.

## Run locally

Use Node 20.9+ and Python 3.10+ (validated here on Node 24 and Python 3.12).

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
# Set DATABASE_URL in your shell to your local PostgreSQL database.
python initialize_database.py
uvicorn main:app --host 0.0.0.0 --port 8000
```

In another terminal:

```bash
cd frontend
npm ci
npm run dev
```

Open http://localhost:3000. Browser requests use `/api/backend`; the Next.js server
connects to `REVEAL_BACKEND_URL` (defaults to localhost **only in development**).
Production requires the server-only credentials and Neon setup in
[the Vercel + Neon guide](docs/VERCEL_NEON_DEPLOY.md).
Do not use `NEXT_PUBLIC_*` for hosting credentials. Public backend health remains
at `/health`; interactive API documentation is disabled. Development access is
unprotected unless credentials are configured. Never expose a development server
on the internet.

## Validate

```bash
cd backend
pip install -r requirements-dev.txt
python -m unittest discover -s tests -v
# For DB integration tests, set REVEAL_TEST_DATABASE_URL to a disposable PostgreSQL DB.
# Tests create/drop an isolated schema. Never point this at the competition database.
python export_frontend_contract.py
cd ../frontend
npm test
npm run lint
npm run build
npx tsc --noEmit
```

`contracts.ts` is generated from the Pydantic response model. Regenerate it after
API model changes; do not implement financial calculations in React. Display
formatting and filtering remain frontend concerns.

## Canonical analyst workflow

1. Overview opens the portfolio. Use Accounts → Bahtera Life TL sandbox → Validation; inspect the premium exception and calculation basis.
2. Apply the controlled correction. Source IDR 100,000 stays unchanged;
   the controlled value becomes IDR 120,000. Expected total is IDR 620,000.
3. Inspect and record the contestability review. This does not approve a claim.
4. In Reconciliation, record the difference review, analyst sign-off and release.
   Release remains unavailable until all six demo controls pass.
5. Explicitly advance to bank receipt on 12 July 2026. The demo clock changes;
   the 30 June account cutoff remains visible and unchanged.
6. Allocate IDR 442,500 to the controlled statement. Residual becomes zero.
7. Open Audit Trail to inspect before/after values and timestamps. Reset restores
   the canonical scenario in a new run and retains earlier demo audit history.

The operational portfolio contains 12 isolated synthetic TL cycles: Bahtera Life
and Cakrawala Life, 2025 Q1–2026 Q2. Bahtera Q2 2026 retains the canonical
regression fixture. Other products remain unavailable pending verified inputs.
My Work, CSV Intake, Quality, Validation, Reconciliation, Statements and Cash &
Settlement share the authoritative backend state. See [Phase 2 review](docs/V2_OPERATIONS_REVIEW.md)
for the pilot CSV schema, safeguards, API additions and actual verification.
Read [the functional contract](docs/FUNCTIONAL_DEMO.md) for rules, endpoints,
controls, financial bases and limitations.
