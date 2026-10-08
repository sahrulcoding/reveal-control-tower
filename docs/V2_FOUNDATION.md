# REVEAL v2 — Phase 1 portfolio foundation

Default `/overview` is a portfolio Technical Accounting Control Center. `/accounts`
is an account directory; `/accounts/{accountId}?period=2026-Q2&view=overview` opens
an isolated quarterly workspace. `/` still redirects to `/overview`.

## Domain and coverage

Pydantic models in `backend/portfolio/models.py` separate stable **Account**
(cedant, business line, treaty reference, currency, evidence) from **AccountCycle**
(account + reporting period + dataset/calculator). Catalog validation rejects
broken references, duplicate account/quarter observations, treaty mismatches,
unsupported products and incompatible fixture classifications.

| Domain | Registered coverage |
|---|---|
| Cedants | Bahtera Life, Cakrawala Life; case reference facts |
| Business lines | PA, TL, decreasing Credit Life, Individual Bancassurance |
| Periods | 2025 Q1/Q2/Q3/Q4, 2026 Q1/Q2; default Q2 2026 |
| Sandbox accounts | `DEMO-ACCT-01` (preserved TL), `SANDBOX-CK-TL` |
| Observed cycles | `<accountId>@2026-Q2` only, two synthetic cycles |
| Treaty references | `demo-tl`, `sandbox-ck-tl`; assumed sandbox IDs |
| Calculator | Existing `term-life-sandbox-v1`; no non-TL engine |
| Original operational imports | 0; actual case statement population unknown |

Both accounts intentionally start with the same canonical TL fixture. Their
amounts are sandbox observations, never comparative cedant performance claims.
Other products and earlier periods show No Data without financial zeros or
invented trend charts. Non-TL products have no configured treaty/calculator.

## Isolation and controls

Existing calculation functions, Decimal rounding, workflow guards and audit
semantics are retained. State is keyed by browser session and cycle identity.
The original account/cycle keeps the legacy session key for `/demo` compatibility;
additional cycles have distinct keys. Snapshot records, sources and audit events
carry account and cycle IDs. Reset restores **only the active cycle** and retains
that cycle's prior audit history in a new canonical run.

Every mutation uses expected revision; stale requests refresh state without replay.
Existing lock covers reads, portfolio snapshots and mutations atomically. Missing
cycles reject reads/actions rather than silently creating statements. Guards still
require correction, reconciliation review, claim-review acknowledgement, sign-off,
release, bank scenario advance and allocation in their eligible order.

## API / frontend contract

- `GET /portfolio/catalog`: typed scope, registered accounts/cycles, source inventory.
- `GET /portfolio?cedant=all&businessLine=all&period=2026-Q2&treaty=all`.
- `GET /accounts/{accountId}/cycles/{period}/snapshot` and `/audit`.
- `POST /accounts/{accountId}/cycles/{period}/actions/{name}` with
  `expectedRevision` and reason. Supported operations: reset, validate, correct,
  claim-review, recon-review, sign-off, release, advance-bank, allocate.
- Existing `/demo/*`, `/health` and CORS configuration remain compatible.

`backend/export_frontend_contract.py` generates Snapshot and portfolio TypeScript
contracts. There are no React financial calculations or new application dependencies.

URL scope drives filters, back/forward navigation and links. Changing cedant or
business line resets treaty; available treaty choices are contextual. Invalid
links receive authoritative API errors with retry/reset. Account workspace links
retain portfolio filter context and explicitly identify account/quarter. Six legacy
module routes remain functional, defaulting to the original TL account; `?account=`
can select the other sandbox account.

## Derived metrics and visual system

`backend/portfolio/service.py` aggregates registered, selected cycle snapshots:

| Metric | Basis / denominator |
|---|---|
| Observed coverage | Observed cycles / configured sandbox accounts in scope |
| Release and settlement status | Cycle count per status / observed cycles |
| Validation | Passed / evaluated premium records, blockers separately |
| Claim review | Pending acknowledgements / included claim records |
| Processing stock | Exclusive stage stocks + held records / included premiums |
| Controlled / expected / draft | Integer-IDR sums / contributing cycles |
| Unreleased exposure | Current controlled statement on unreleased cycles / their count |
| Bank received and residual | Only cycles with bank evidence / all observed cycles |
| Work queue | Actual premium blockers, pending claim flags and eligible release/cash work |
| Period coverage | Registered observations / configured accounts; never a financial trend |

Money travels as integer decimal strings; missing amounts remain null. A zero
bank residual on one evidenced cycle does not imply all cycles are settled.
Financial expected adjustment is draft-to-expected; unresolved difference is
controlled-to-expected. The UI exposes formula/provenance disclosures and source details.

Light editorial foundation, Geist, crimson structural rules and 12-column grid
are retained. Emerald marks completed/connected, amber review, dark red blockers,
blue processing, violet sandbox context and slate unavailable. Status rails and
stock bars plot actual synthetic observations only. Flat compact KPI summaries,
operational tables, comparisons and period coverage replace the one-account landing.
The header has four restrained scope controls; currency is domain IDR with “All
amounts in IDR”, not a selector. Persistent SANDBOX marker; details retain synthetic
provenance. My Work, Statements and Cash & Settlement are visibly planned/disabled.

## Verification and limits

Backend: 35 unit tests (20 original unchanged, 15 foundation tests). Frontend:
7 tests covering exact monetary display and scope/link behavior; lint, TypeScript
and production build. Browser verification covers the complete TL journey,
contextual filters, No Data, isolated accounts, audit identity, partial cash
coverage, legacy routes, transport retry and responsive layouts. See final review
for the actual run results.

This remains a session-scoped, in-memory, single-worker sandbox: restart clears state; the inherited capacity limit rejects new states at 100 entries. No persistence, RBAC/production authorization, uploads,
real integrations, live sync or product-specific engines were introduced. Source
access is a dated inventory. The supplied PDFs are not embedded/distributed by the app.
No export feature is implemented; any future export must preserve classification,
cycle identity, contributing coverage and provenance.

Next priorities: obtain originals A–G and confirm the actual account/treaty registry;
validate the 106-field dictionary and product-specific terms/rates; then plan
source imports, durable accounting/audit storage and authorization. Full Statements,
Cash & Settlement and My Work are future work, outside this Phase 1 deliverable.
