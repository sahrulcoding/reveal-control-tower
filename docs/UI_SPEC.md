# REVEAL shell — light editorial visual system

This shell specification supersedes the original dark/cyan styling in
`UI_UX_MASTER_SPEC.md` (D, G and related visual examples). The master specification's
accounting, evidence, data-mode and future-module contracts remain applicable.
Overview Pass 2 extends the approved shell with a read-only synthetic account workspace.
It does not execute business controls, approvals or release workflows.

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
- Four unchanged navigation groups; Overview has a 3px red selection rule.
  Future destinations remain disabled with neutral outlined Planned labels.
- Compact backend connectivity footer retains unknown/connected/unavailable,
  timestamp, failure detail and retry. Connectivity is not business readiness.
  Unavailable is gray, not a business blocker.
- Sticky white header: CONTROL TOWER, compact cedant/treaty/currency menus and
  visible quarter. Menus use existing URL-backed scope hook; no new accounts.
- Provenance is a text rail, not chips: synthetic mode, run, as-of, cutoff and
  source coverage. Snapshot basis disclosure retains demo clock and complete
  snapshot scope. These values describe the fixed synthetic snapshot.
- Unknown URL scopes are named and explained; Restore demo scope is a real action.
- Reusable `SectionHeading`: red number, compact uppercase h2, thin neutral rule,
  optional contextual aside. Section numbers are structure, not severity.

## Overview Pass 2 boundary

Seven numbered sections follow the analyst decision sequence: account readiness,
process control, exception command center, financial control, claims attention,
decision evidence and recent activity. Surfaces are flat and divided; readiness
uses an asymmetric 8/4 desktop grid with a clear operational state.

All operational data comes from `overview-fixture.ts`. Statement release satisfies
2 of 6 existing gates; settlement satisfies 0 of 5 and is not started. Pipeline
counts are mutually exclusive stock: two premium records at Validated, one held
at Validation, and one separate claim held at Standardization.

Integer financial totals: source premium 600,000 to expected 620,000; commission
75,000 to 77,500; recognized claim 100,000 unchanged; draft net 425,000 to expected
442,500. Net effect +17,500 is conditional, not approved/released/cash/profit.
Demo rate and commission basis are invented assumptions from master-spec O.4.

The read-only premium exception sheet shows original/expected values, difference,
synthetic row locator, demo rule, review state and fixed activity context.
Supporting disclosures show gates, claim dates and synthetic record references.
Unknown scopes hide operational panels. Original evidence files are not imported;
references are fixture locators. Exception ownership is unassigned and no human
review has completed. Claim contestability is an amber review flag, not fraud or
rejection; required claim approval remains pending.

Reported A/E 112% appears separately as CASE BASELINE (case PDF S1 p.4), never as
an account-level demo metric. Controlled A/E is not calculated: exposure/mortality
basis is unavailable. Existing events remain 09:15/09:16 WIB; no later correction,
approval or statement issue is fabricated. All future modules stay Planned.
No business engine, imported-file lineage, actuarial analysis or live audit feed.

## Accessibility and responsive behavior

Keep the skip link, named navigation, page h1, labeled sections, `aria-current`,
keyboard-operated Base UI menus, focus indicators and mobile sheet focus behavior.
Coarse-pointer targets have a minimum 44px height. Reduced-motion preferences
remove transitions. Content reflows without body-level horizontal scrolling;
collapsed navigation still has accessible names and a compact connectivity footer.

Two pre-existing check failures were repaired in this iteration: the route-group
layout helper uses the actual layout route `/`, and the mobile media-query hook
uses `useSyncExternalStore` instead of synchronous effect state updates.
