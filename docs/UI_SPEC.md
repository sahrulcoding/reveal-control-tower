# REVEAL shell — light editorial visual system

This shell specification supersedes the original dark/cyan styling in
`UI_UX_MASTER_SPEC.md` (D, G and related visual examples). The master specification's
accounting, evidence, data-mode and future-module contracts remain applicable.
A connected functional synthetic demo extends the approved visual system.
The persistent SANDBOX marker identifies the environment; detail views preserve synthetic provenance. See `V2_FOUNDATION.md` for the Phase 1 composition.

## Visual system

- Warm off-white canvas `#FAFAF8`; white surfaces; secondary rail `#F5F5F3`.
- Text `#171717` / `#626262`; fine decorative borders `#E5E5E5`.
- Structural brand red `#C8202F`; selected navigation surface `#FCECEE`.
- Green `#17633F` for connected/completed; amber `#855306` for review;
  dark red `#9F1625` for blocked/critical; gray for unavailable/not assessed/planned.
- Brand red does not imply failure. State labels/icons remain explicit.
- Geist retained; 30px page title, 26px operational headline, 14px body,
  12–13px metadata. Financial/date figures use tabular numerals.
- 4px base spacing; 32px desktop gutters / 16px mobile; 12-column grid,
  maximum 1680px. Flat grouped surfaces, dividers, small radii, no card shadows.

## Shell composition

- Existing Base UI sidebar: 232px expanded, 64px collapsed; mobile navigation
  sheet below 768px. Existing toggle and Ctrl/Cmd+B retained.
- White sidebar, REVEAL wordmark, Technical Accounting, RE:TRUTH and thin red rule.
- Portfolio and workspace navigation groups; Overview has a 3px red selection rule.
  Future destinations remain disabled with neutral outlined Planned labels.
- Compact backend connectivity footer retains unknown/connected/unavailable,
  timestamp, failure detail and retry. Connectivity is not business readiness.
  Unavailable is gray, not a business blocker.
- Sticky white header: CONTROL TOWER, compact cedant/business-line/contextual-treaty/quarter controls. Scope is URL-backed. Workspace context has account/quarter controls and a Portfolio link. Currency stays IDR in the domain; no currency menu.
- Provenance is a text rail, not chips: synthetic mode, run, as-of, cutoff and
  source coverage. Snapshot basis disclosure retains demo clock and complete
  snapshot scope. These values describe the fixed synthetic snapshot.
- Unknown URL scopes are rejected with retry/reset; valid scopes without observations have an explicit No Data state.
- Reusable `SectionHeading`: red number, compact uppercase h2, thin neutral rule,
  optional contextual aside. Section numbers are structure, not severity.

## Functional demo boundary

The default Overview aggregates registered account cycles from FastAPI. The seven-section TL snapshot and six operational modules remain in Account Workspace with isolated cycle state. The visual system,
header, numbering, spacing, scope state and health footer stay consistent.

Premium correction, claim review acknowledgement, reconciliation review, analyst
sign-off, release, bank-scenario advance and allocation are explicit demo actions.
The backend derives financial amounts, gates, processing stock and audit events.
There are no independently hard-coded operational figures in React. Shared sheets
expose source/rule/calculation evidence and eligible actions; original values stay
intact. Reset starts a new canonical run while retaining the session history.

See `docs/FUNCTIONAL_DEMO.md` for API contracts, CASE RULE versus DEMO RULE, exact
financial invariants and limitations. The product is a functional competition
prototype, not a production accounting/claims platform. CASE BASELINE remains
separate and controlled A/E remains unavailable.

## Accessibility and responsive behavior

Keep the skip link, named navigation, page h1, labeled sections, `aria-current`,
keyboard-operated Base UI menus, focus indicators and mobile sheet focus behavior.
Coarse-pointer targets have a minimum 44px height. Reduced-motion preferences
remove transitions. Content reflows without body-level horizontal scrolling;
collapsed navigation still has accessible names and a compact connectivity footer.

Two pre-existing check failures were repaired in this iteration: the route-group
layout helper uses the actual layout route `/`, and the mobile media-query hook
uses `useSyncExternalStore` instead of synchronous effect state updates.
