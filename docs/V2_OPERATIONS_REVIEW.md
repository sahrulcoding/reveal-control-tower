# REVEAL V2 Phase 2 — operational productization

Delivered on `work/reveal-v2-operations`, based on `work/reveal-v2-foundation`.
`main` is unchanged. Next.js, Base UI, FastAPI, the Decimal calculation engine,
canonical source fixture and original 20 regression tests are preserved.

## Coverage and integrity

| Quarter | Bahtera TL premium rows | Cakrawala TL premium rows | Accounting cycles |
|---|---:|---:|---:|
| 2025 Q1 | 4 | 5 | 2 |
| 2025 Q2 | 5 | 6 | 2 |
| 2025 Q3 | 6 | 7 | 2 |
| 2025 Q4 | 7 | 4 | 2 |
| 2026 Q1 | 4 | 5 | 2 |
| 2026 Q2 | 3 | 6 | 2 |
| Total | 29 | 33 | 12 |

These are **62 synthetic premium records, 12 synthetic claim entries and 12
potential synthetic bank receipts**, not original case records/statements.
No historical cycle is automatically reviewed, released or settled.
`tl-portfolio-v2.1` derives reproducible portfolios, supplied rates/ages/sex,
exceptions, event dates and input hashes; Bahtera Q2 2026 retains the exact
canonical fixture. Cakrawala Q1 2026 has a separately seeded IDR 5,000 excess
receipt to demonstrate unmatched residual. Bank evidence is revealed only by an
explicit action after release.

Personal Accident, decreasing-benefit Credit Life and Individual Bancassurance
remain registered but uncalculated. Term Life rules never run against them.
The two reference PDFs remain available attachments; original annex groups A–G
remain unavailable. Original filenames, row counts and actual account population
are unknown. See [source inventory](SOURCE_INVENTORY.md).

Classification stays explicit: CASE FACT, CASE RULE, SYNTHETIC SANDBOX DATA,
IMPORTED DATA, CALCULATED RESULT, ASSUMPTION, DATA NOT AVAILABLE. Uploaded
premium rows are imported inputs with origin/rate authority unverified; they do
not turn the remaining synthetic claim/bank context into actual case data.

## Architecture

Account identity is separate from period/cycle identity. The existing isolated
session + cycle store owns premium records, controlled overrides, reviews,
sign-off, release, receipt and allocation. `operations/datasets.py` initializes
versioned inputs; `operations/intake.py` owns bounded CSV previews and immutable
accepted bytes/row metadata. `operations/register.py` aggregates the same cycle
snapshots across a selected quarter or all six quarters. The existing portfolio
service derives totals, comparisons, status rails and historical observations.
No independent financial engine or copied portfolio total exists in React.
Pydantic is authoritative; `export_frontend_contract.py` generates three DTO sets.

The React provider binds requests to the current account/quarter, carries expected
revisions, invalidates portfolio/register caches after mutations and refreshes
on 409 without replaying the rejected action. Work-item links identify their
actual record; closing nested evidence restores keyboard focus.

## Real intake pilot

CSV UTF-8 only, optional UTF-8 BOM. XLSX/XLSM, binary content and macros are
unsupported; export spreadsheets as plain CSV values. Limits: 1 MiB, 500 rows,
32 columns, 1,000 characters per cell. A preview has a 15-minute lifetime;
capacity is 48 previews globally and four per cycle/session. Accepted inputs
are limited to 10 per cycle; existing source history is retained. Existing
cycle-state capacity is 100 across sessions; restart clears memory.

| Canonical field | Required | Supported constraint |
|---|---|---|
| policy_id | Yes | Unique safe identifier, 1–80 characters |
| standard_premium | Yes | Whole IDR, 0–1 trillion |
| extra_premium | Yes | Whole IDR, 0–1 trillion; zero must be explicit |
| reinsured_amount | Yes | Whole IDR, positive, ≤1 trillion |
| rate_per_mille | Yes | Explicit rate >0 and ≤100, ≤6 decimal places |
| period_factor | Yes | Explicit factor >0 and ≤1, ≤6 decimal places |
| age | No | Integer 0–120; never used to infer a missing rate |
| sex | No | M/F/U; never used to infer a missing rate |

This is an eight-field extension contract, **not the absent full 106-field
schema**. Analysts map detected source headers to these fields. Preview exposes
first ten rows, row errors, duplicate/missing/format counts, mapping numerator /
denominator, source hash, size and calculated premium summary. No source rows
are logged. Formula-like cells, malformed CSV, duplicate headers/policy IDs,
missing required values and invalid formats are rejected. All rows must pass;
partial acceptance is disabled.

Explicit confirmation, a reason, ownership and both preview/current revision
checks precede acceptance. It replaces premium inputs and clears correction,
reconciliation/claim review and sign-off state, then uses the unchanged TL
calculation path. Accepted bytes, rows and mapping stay immutable; subsequent
corrections only change controlled overrides. Released statements reject
imports/edits. Reset restores that cycle's fixture, retains audit/import/release
history and marks earlier imports inactive.

Accepted-source UTC timestamps describe actual upload/acceptance; business
actions and due-date aging use the explicitly historical simulation clock.
An uploaded CSV resets input-observation age in that simulation. Calendar-day
D+30/D+45/D+60 dates are assumptions around CASE RULE references. Work item due
dates target statement D+45 or settlement D+60 as an assumption; they are not
verified employee SLAs or the separate internal turnaround objective.

## Connected modules and interactions

- **Overview:** backend quarterly premium observations, release/cash status rails,
  validation pass denominator, priority workload, simulation aging, open categories,
  cedant comparison, processing stages and financial exposure. Charts have exact
  IDR details and quarter drill-down. Unsupported products have No Data.
- **My Work:** authoritative open controls, priority/severity, role-level ownership,
  period, category, deadline basis, difference and direct evidence/action links.
  Search, status/category filters, contextual cedant/product/treaty/quarter filters,
  all-quarter scope and priority/due/age/exact-money sorts work.
- **Data Intake / Quality:** real preview→mapping→row validation→explicit acceptance;
  source history, mapped-field coverage, valid/rejected/duplicate/missing/format
  diagnostics and source-by-source classification. Expired preview diagnostics
  are distinguished from retained accepted-source summaries.
- **Validation:** record/rule search, status and difference sorts, inspection,
  controlled correction and authoritative rerun. One implemented premium rule
  runs per record; no warning rules or invented quality score.
- **Reconciliation:** interactive applied premium/commission/claims bridge,
  original/draft vs controlled/expected basis and guarded explanation review.
  Claims adjustment is zero because no claim-adjustment engine exists.
- **Statements:** searchable/filterable/sortable register and account/period detail;
  revision, blockers, review/sign-off and release gates. Release captures an
  identifiable immutable version with amounts, rows, source hash and references.
  Version selection and A4 browser print preview preserve provenance; internal
  sandbox previews are never presented as externally/legal issued statements.
- **Cash & Settlement:** register/detail, released version, bank reference/date,
  received/allocated/residual amounts and backend bank-minus-statement difference.
  Missing evidence is null. Explicit bank advance and allocation retain guards;
  excess receipts remain allocation_pending, never reconciled.
- **Audit:** preserved account/cycle before/after events, import acceptance hashes,
  actual acceptance recording timestamps and controlled simulation chronology.

## Calculation and control boundaries

The original Decimal-safe TL expected-premium, 12.5% commission excluding extra
premium, recognized claim deduction and net-statement engine is unchanged.
The applied bridge conserves draft + applied premium + applied commission +
zero claim adjustment = controlled net statement. Canonical gross correction
IDR 20,000 minus IDR 2,500 commission effect = **IDR 17,500 net adjustment**.
Released versions survive bank/allocation actions and explicit resets.
No claim adjudication, actuarial A/E, external issuance, real bank synchronization,
production authentication, employee assignment or ledger posting is claimed.

## API additions

All cycle endpoints require `X-Demo-Session`; this remains sandbox isolation,
not production authentication.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /operations/register | Selected/all-quarter work, statement and cash aggregate |
| POST | /accounts/{account}/cycles/{period}/imports/preview | Bounded CSV header/row preview |
| POST | /accounts/{account}/cycles/{period}/imports/{id}/mapping | Explicit field mapping and validation |
| POST | /accounts/{account}/cycles/{period}/imports/{id}/commit | Confirmed, revision-guarded acceptance |
| GET | /accounts/{account}/cycles/{period}/imports | Owned previews and retained acceptance metadata |

Existing catalog, portfolio, snapshot and action endpoints remain compatible.
Correction additionally accepts `recordId` to target each actual blocked policy.

## UI and verification

Warm-white/crimson identity and Geist remain. Restrained rounded panels, semantic
blue/emerald/amber/violet/slate, analytical bars, operational tables and progressive
evidence disclosure improve density without another UI framework or dependency.
Desktop 1600×1050 and coarse-touch mobile 390×844 were inspected; tables scroll
inside their panels. Scope controls and actions keep 44px coarse-pointer targets.
Print CSS produces a one-page A4 statement with input/calculation provenance.

Executed checks:

- Backend unittest: **62/62 pass**, including all original 20 canonical tests,
  existing 15 portfolio tests adapted to 12-cycle coverage, and 27 operational
  tests covering determinism, isolation, aggregation, parsing/mapping, ownership,
  stale revision, confirmation, immutable source/release history, bridge
  conservation, deadline classifications and unmatched receipt controls.
- Frontend tests: **15/15 pass**, including exact BigInt display, scope/treaty
  semantics, rule classification preservation and work/register search/sorts.
- ESLint, TypeScript and production Next.js build: pass.
- Chromium production browser journey: custom-header CSV, rejected rows, mapping,
  explicit acceptance, My Work record link, correction, reconciliation/claim
  review, sign-off, release/version, receipt, allocation and audit; cross-module
  refresh, 12-cycle registers, all six quarters, unsupported product, search,
  category/status/sort, account/quarter isolation and mobile navigation: pass.
- Browser also verifies an IDR 5,000 unmatched receipt, stale-revision refresh
  without replay, sidebar keyboard collapse, browser Back scope restoration, Escape/focus trap,
  nested evidence focus return and reset preserving release
  versions/restoring canonical IDR 17,500: pass.
- Browser A4 print output: one page; preview visually inspected. No formal
  accessibility certification or production load testing is claimed.

A stale generated Turbopack cache caused one local compiler panic; moving the
cache aside and running a clean production build resolved it. No application
code workaround or dependency change was introduced.

## Remaining launch gaps / next priorities

Original annexes A–G, full treaty/rate tables, the 106-field dictionary and actual
case account population are still missing. Obtain and validate those before
adding other products or claiming actual metrics. Persistence, authenticated
roles/checker separation, durable version/file retention, production CORS and
capacity/session lifecycle management precede production use. XLSX, claim/bank
imports, adjudication, external issuance and partial/excess-cash resolution are
outside this pilot. Statement print is an internal preview, not a document
issuance integration. No Phase 3 work has been started.

## Files changed (52)

Compared with the approved Phase 1 base:

```text
README.md
backend/demo/models.py
backend/demo/service.py
backend/demo/state.py
backend/export_frontend_contract.py
backend/main.py
backend/operations/__init__.py
backend/operations/datasets.py
backend/operations/intake.py
backend/operations/models.py
backend/operations/register.py
backend/operations/routes.py
backend/portfolio/catalog.py
backend/portfolio/models.py
backend/portfolio/routes.py
backend/portfolio/service.py
backend/tests/test_operations.py
backend/tests/test_portfolio.py
docs/SOURCE_INVENTORY.md
docs/V2_OPERATIONS_REVIEW.md
frontend/package.json
frontend/src/app/(control)/my-work/page.tsx
frontend/src/app/(control)/settlement/[accountId]/page.tsx
frontend/src/app/(control)/settlement/page.tsx
frontend/src/app/(control)/statements/[accountId]/page.tsx
frontend/src/app/(control)/statements/page.tsx
frontend/src/app/globals.css
frontend/src/components/demo/demo-drawer.tsx
frontend/src/components/demo/demo-page.tsx
frontend/src/components/demo/demo-panels.tsx
frontend/src/components/demo/intake-module.tsx
frontend/src/components/demo/quality-module.tsx
frontend/src/components/demo/reconciliation-module.tsx
frontend/src/components/demo/validation-module.tsx
frontend/src/components/operations/details.tsx
frontend/src/components/operations/register.tsx
frontend/src/components/portfolio/operations-provider.tsx
frontend/src/components/portfolio/portfolio-analytics.tsx
frontend/src/components/portfolio/portfolio-filters.tsx
frontend/src/components/portfolio/portfolio-overview.tsx
frontend/src/components/portfolio/source-inventory.tsx
frontend/src/components/shell/app-sidebar.tsx
frontend/src/components/shell/nav-config.ts
frontend/src/components/shell/provenance-strip.tsx
frontend/src/lib/api/demo.ts
frontend/src/lib/demo/contracts.ts
frontend/src/lib/operations/contracts.ts
frontend/src/lib/operations/filters.test.mjs
frontend/src/lib/operations/filters.ts
frontend/src/lib/portfolio/contracts.ts
frontend/src/lib/portfolio/filters.test.mjs
frontend/src/lib/portfolio/filters.ts
```
