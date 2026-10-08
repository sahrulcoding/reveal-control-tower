# IndonesiaRe · REVEAL finalization

Working branch: `work/reveal-v2-finalization`.
Base: `work/reveal-v2-operations` at `bf09dc61afc638d75d63ccf5604c13874c373071`.

## Navigation and operating path

- **Monitor:** Overview → My Work → Accounts. Overview scans portfolio posture;
  My Work prioritizes actionable controls; Accounts selects a quarterly workspace.
- **Process:** Intake → Quality → Validation → Claims Review → Reconciliation.
  Modules remain visible but disabled until an account is selected. A direct
  Accounts link explains how to enable them. No arbitrary account is inferred.
- **Output:** Statements and Cash & Settlement retain their portfolio registers
  and account/period detail routes.
- **Evidence:** account-scoped Audit Trail and portfolio Source Inventory.
- Accounts remains highlighted while a workspace is open. Existing routes,
  contextual treaty/period filters, mobile drawer and collapse behavior remain.

## Official brand asset

The attached image is copied unchanged to
`frontend/public/brand/indonesiare-logo.png` (900×900; 216,986 bytes).
SHA-256: `8bdef9084ee9399a4bf26a86979d017b7c60cd3049732643531b394e395f7d25`.
The original symbol, wordmark, colors and proportions are intact. A CSS viewport
trims only exterior blank margins for shell/print placement; the file itself is
byte-identical to the supplied attachment. The company name is **IndonesiaRe**;
REVEAL's descriptor is **Technical Accounting Control Tower**.

The shared lockup appears in the sidebar, application header and statement
preview. Metadata names IndonesiaRe and references the supplied image for icon
and Apple icon; the default Next.js favicon is removed. Failed image loading
falls back to the text `IndonesiaRe` inside the same stable viewport. Drop the
real asset at the documented public path if it needs restoring; no generated or
recreated logo is used.

## Account lifecycle and guided path

The eight-stage rail is visible in account overview, each process module and
statement/settlement detail. State is a presentation of existing backend gates:

| Stage | Completion / progress basis |
|---|---|
| Intake | Required release-source completeness; bank remains separate |
| Quality | Implemented source mapping gate; not full 106-field certification |
| Validation | Existing implemented premium controls; blockers remain explicit |
| Claims Review | Recorded flag review; never claim adjudication |
| Reconciliation | Recorded bridge review and backend controlled/expected agreement |
| Statement | Explicit release; review/sign-off alone do not complete it |
| Settlement | Existing backend reconciled state; absent receipt is unavailable |
| Audit | Ongoing evidence throughout the cycle; never a final approval gate |

The current-situation panel gives stage, next action, outcome, open release
controls numerator/denominator, responsible role and assessment timestamp.
Outstanding release controls and per-stage meanings are disclosed on demand.
Timestamps retain the historical simulation basis, not a live-sync claim.
Recommendations inspect evidence or navigate to an implemented module. They
never execute corrections, reviews, release or allocation automatically, and
never replace backend authorization/eligibility.

**Start Guided Demo** is available in Overview, My Work and Accounts. It opens
Bahtera Life / Term Life / Q2 2026 in the current session without a reset.
The path follows the existing current state: inspect/correct premium → claim
review → bridge review → sign-off → release → seeded receipt → allocation →
audit. Already-completed controls are skipped as recommendations; their history
is still inspectable. Guided context remains on rail and account navigation.
An allocated nonzero residual recommends inspection and remains unresolved.

## Page refinements

- Overview/My Work/Accounts have a concise operating-path entry rather than
  introductory documentation. Existing scope-derived analytics are retained.
- The shared lifecycle replaces duplicate account tabs and links directly to
  statement and cash detail with the same account, quarter and filter scope.
- Account labels display their actual registered business-line name instead of
  repeating a sandbox suffix. The persistent global SANDBOX marker and data
  provenance remain unmistakable.
- Validation states the evidence-first controlled correction consequence.
- Reconciliation clarifies original → adjustments → controlled basis, emphasizes
  the final amount, and retains inspectable backend formulas.
- Statements show release status, current revision, released-version count and
  the official lockup, retaining immutable versions and print provenance.
- Audit retention/clock limitations are disclosed progressively. Cycle reset
  remains available in explicit Cycle tools with its consequence explained.
- Semantic emerald, amber, blue and slate retain meaning distinct from crimson
  brand details. Shadows are reduced; surfaces, table density and Geist remain.
- On small screens the current action precedes the workflow stages. Tables keep
  local scrolling; controls retain existing keyboard/coarse-pointer behavior.

## Verification

Executed in this environment:

- Backend unittest: **62/62 pass**, including original canonical regressions.
- Frontend unit tests: **20/20 pass** (15 existing plus 5 lifecycle tests).
- ESLint, explicit TypeScript `tsc --noEmit`, production Next.js build and
  `git diff --check`: pass.
- Logo byte comparison: identical to attachment.
- Production Chromium regression: CSV rejection/preview/mapping/acceptance →
  correction → reconciliation/claim review → sign-off → release/version →
  receipt/allocation → audit; account/quarter isolation, six quarters, twelve
  cycles, unsupported products, queue search/filter/sort, stale revision refresh
  without replay, unmatched IDR 5,000 residual and reset/version retention: pass.
- Dedicated guided-path browser: recommended-action sequence through correction,
  claim review, bridge review, sign-off, release, receipt, allocation and audit: pass.
- Responsive review: nine core routes at 320 / 390 / 768 / 1600 pixels
  (36 combinations), no page-level horizontal overflow: pass.
- Missing-logo fallback, logo placement, sidebar collapse, keyboard stage
  navigation and guided-context retention: pass; no browser page errors.
- Released statement print: one A4 page, retaining brand and provenance.

No backend source, calculation contract, rule, audit implementation, fixture,
original test or financial engine is changed. No application dependencies added.

## Remaining limitations

This is a presentation-ready sandbox, not a production deployment. Missing
annexes A–G, non-TL engines, persistence, authenticated roles/checker separation,
durable source retention and cash mismatch resolution remain Phase 2 boundaries.
Guidance does not invent owners, actual SLA data, production authority, external
issuance, live bank integration or synchronization. Missing data remains missing.
Print remains a provenance-labelled internal preview. The rail summarizes
implemented controls and cannot certify unimplemented controls. No new phase,
production deployment or main-branch change is included.

## Files changed (32)

```text
README.md
docs/FINALIZATION_REVIEW.md
frontend/package.json
frontend/public/brand/indonesiare-logo.png
frontend/src/app/favicon.ico
frontend/src/app/globals.css
frontend/src/app/layout.tsx
frontend/src/components/demo/audit-module.tsx
frontend/src/components/demo/demo-drawer.tsx
frontend/src/components/demo/demo-page.tsx
frontend/src/components/demo/demo-panels.tsx
frontend/src/components/demo/module-workspace.tsx
frontend/src/components/demo/reconciliation-module.tsx
frontend/src/components/demo/validation-module.tsx
frontend/src/components/operations/details.tsx
frontend/src/components/operations/register.tsx
frontend/src/components/overview/account-readiness.tsx
frontend/src/components/overview/claims-attention.tsx
frontend/src/components/overview/financial-control.tsx
frontend/src/components/portfolio/account-workspace.tsx
frontend/src/components/portfolio/accounts-directory.tsx
frontend/src/components/portfolio/operations-provider.tsx
frontend/src/components/portfolio/portfolio-overview.tsx
frontend/src/components/shared/brand-lockup.tsx
frontend/src/components/shell/app-header.tsx
frontend/src/components/shell/app-sidebar.tsx
frontend/src/components/shell/nav-config.ts
frontend/src/components/workflow/account-lifecycle.tsx
frontend/src/components/workflow/guided-entry.tsx
frontend/src/lib/portfolio/filters.ts
frontend/src/lib/workflow/lifecycle.test.mjs
frontend/src/lib/workflow/lifecycle.ts
```
