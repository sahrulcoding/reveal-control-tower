# REVEAL Control Tower — portfolio operations sandbox

A Next.js / Base UI frontend connected to one authoritative FastAPI calculation
and control layer. The approved light editorial visual system is retained.
Phase 1 supports a multi-account Technical Accounting sandbox, with explicit source coverage and preserved TL controls. Read [v2 architecture](docs/V2_FOUNDATION.md) and [source inventory](docs/SOURCE_INVENTORY.md).

## Run locally

Use Node 20.9+ and Python 3.10+ (validated here on Node 24 and Python 3.12).

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```

In another terminal:

```bash
cd frontend
npm ci
NEXT_PUBLIC_API_URL=http://localhost:8000 npm run dev
```

Open http://localhost:3000. The API URL is required: there is no hard-coded
operational fallback. For a production frontend build, set `NEXT_PUBLIC_API_URL`
when running `npm run build`, then `npm start`. Existing `/health` is unchanged.
FastAPI OpenAPI documentation is available at http://localhost:8000/docs.

## Validate

```bash
cd backend
python -m unittest discover -s tests -v
python export_frontend_contract.py
cd ../frontend
npm test
npm run lint
NEXT_PUBLIC_API_URL=http://localhost:8000 npm run build
npx tsc --noEmit
```

`contracts.ts` is generated from the Pydantic response model. Regenerate it after
API model changes; do not implement financial calculations in React. Display
formatting and filtering remain frontend concerns.

## Live demo story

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

The account workspace offers six operational views of its isolated cycle. Cakrawala Life has a second explicitly synthetic TL fixture; both exist only for Q2 2026. Earlier quarters and other products show No Data. Global My Work, Statements and Cash & Settlement remain planned.
Read [the functional contract](docs/FUNCTIONAL_DEMO.md) for rules, endpoints,
controls, financial bases and limitations.
