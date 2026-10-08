# Replit Starter preparation — verification and unresolved blockers

Checked **8 October 2026** on `work/reveal-replit-starter`, from Render base
`9dd76d5de67a9ced09c12b412db4eda3093a7340`. Local Node **24.19.0**, Python
**3.12.14**, Next.js **16.4.0**. No Replit deployment was performed.

**Conclusion:** the protected, single-instance full-stack configuration works
locally. Publishing this imported repository on Starter without a card, upgrade
or paid resources remains **unconfirmed**. This branch is conditional preparation,
not a certification of free Replit deployment or permanent hosting.

## Actual local checks

| Check | Result |
| --- | --- |
| Replit build script | `bash scripts/replit/build.sh`: exit **0**; fresh Python virtual environment/runtime dependency install, lockfile `npm ci` (**604 packages**), production build |
| Backend test dependencies | `.venv/bin/python -m pip install --no-cache-dir -r requirements-dev.txt`: exit **0** |
| Backend tests | From `backend`: `.venv/bin/python -m unittest discover -s tests -q`: **69 passed**, including the unchanged calculation/workflow/portfolio/intake regression coverage |
| Frontend tests | From `frontend`: `npm test`: **26 passed** |
| Lint | `npm run lint`: exit **0** |
| TypeScript | `npx tsc --noEmit`: exit **0**; production build's TypeScript check also passed |
| Clean production build / resources | Fresh `.next` cache, `NODE_OPTIONS=--max-old-space-size=384 RAYON_NUM_THREADS=1 NEXT_TELEMETRY_DISABLED=1 npm run build`: exit **0**, **19.6 seconds** locally |
| Configuration | `.replit` parsed with Python `tomllib`; asserted only port 3000 has external mapping, 8000 is internal, localhost exposure off, `cloudrun`, port checks enabled |
| Production startup | Actual `python3 scripts/replit/start.py` started one Next.js server and one Uvicorn worker; loopback backend readiness followed by frontend readiness |
| Access failure | Frontend Overview without access credentials: **401**; backend portfolio without API key: **401**; missing API key: launcher exit **1** |
| Browser workflow | Headless Chromium on the production build through a local HTTPS gateway: guided journey, intake, session and restart checks passed |
| Browser errors / credentials | No page errors; scanned successful response bodies for the fresh API key and session secret; neither appeared. Browser JavaScript contains none of the server credential variable names. No browser request contacted port 8000 |
| Process lifecycle | SIGTERM closes both servers; terminating the backend makes the supervisor exit **1** and closes the frontend |
| Visual checks | Nine desktop routes navigated; Overview, settled Audit and 390 px account workspace screenshots inspected; mobile workspace had no horizontal overflow |
| Branding | Original logo unchanged, SHA-256 `8bdef9084ee9399a4bf26a86979d017b7c60cd3049732643531b394e395f7d25` |
| Diff hygiene | `git diff --check`: exit **0**; financial engine, scenario fixtures, business actions, contracts and Render Blueprint unchanged |

The new backend check verifies that Replit metadata/hosting mode requires an API
key even without `REVEAL_ENV=production`. The new frontend check verifies the
fixed loopback allowlist, required access credentials, HTTPS frontend origin,
unknown-mode rejection and preserved mutation-origin restrictions. Existing
Render HTTPS validation tests continue passing. No dependency pins were changed.

## Browser assertions

The local HTTPS gateway only represents provider TLS termination; the application
itself uses the actual Replit launcher and loopback backend connection.

- Valid shared access opened the application. Cookies were **Secure, HttpOnly,
  SameSite Strict**. Separate browser contexts received different signed cookies
  and separate business state; a forged browser session/API-key header could not
  select another context's workspace.
- Unknown proxy paths, non-JSON POSTs and a foreign Origin were rejected.
  Premature statement release returned **409**.
- **Start Guided Demo → premium exception → Apply correction → Record claim
  review → Reconcile statement → Sign off → Release statement → Advance to bank
  receipt → Allocate receipt → Audit** passed using visible UI actions. Controlled
  statement **IDR 442,500**, settlement residual **0**, one released version and
  recorded audit events matched backend responses.
- Reset returned the initial **IDR 17,500** adjustment and retained the previous
  version/audit within the live session. A synthetic CSV used custom headers,
  preview, explicit mapping and confirmed commit through the same browser proxy;
  source **IDR 1,000**, expected **IDR 1,200**, and **IMPORTED DATA** classification
  came from the backend.
- A graceful process shutdown closed both ports. Restarting with the same cookie
  returned revision 0 and deterministic initial values, with no imported data or
  retained statement versions. This confirms volatile state, not persistence.
- Overview, My Work, Accounts, account workspace, Validation, Reconciliation,
  Statements, Cash & Settlement and Audit loaded on the production build.

The security harness was corrected after it initially treated an intentionally
forged test header as a credential leak. Browser response collection was also
adjusted to handle cancelled navigation/auth responses. The actual backend key
and signing secret remained absent from the inspected successful responses.

## Memory and cold starts

Memory was sampled inside the actual server processes, not from external PID
lookups. The representative guided journey measured approximately **198 MiB
Next.js**, **45 MiB FastAPI**, plus approximately **18 MiB supervisor** on initial
startup. Python high-water readings during restart reached approximately **52 MiB**
for the supervisor, so allow that overhead and native memory. These are observed
process peaks, not simultaneous whole-container maxima or load guarantees.

The clean frontend build sampled approximately **1,113 MiB aggregate RSS** across
npm, Next.js and its build workers (roughly **1.09 GiB**). The 384 MiB old-space
limit does not cap total memory. Neither Starter build memory nor numeric runtime
RAM/CPU limits were established by the reviewed official documents. Build OOM or
insufficient free runtime resources must be reported as a blocker; do not switch
to paid compute. Eight active browser owners, large uploads, retained objects and
long audit histories can consume more RAM than this representative journey.

Local restart readiness was about **one second** after launching installed/built
code. This excludes provider scheduling, image loading, networking and scale-from-
zero latency. Dependencies/builds do not run in the cold-start command. Replit
cold starts, CPU throttling, resource ceilings, provider health probes, runtime
quota exhaustion and real user concurrency were **not emulated or verified**.

The existing eight-owner admission bound, 100-cycle ceiling, whole-session idle
expiry and retained-input safeguards remain unchanged. A 503 preserves active
work. These limits constrain a sandbox; they do not make memory durable. Idle
shutdown/restart/republish resets workflow, releases, settlement and audit state.

## Unresolved deployment blockers — owner must check

1. **Imported-project entitlement:** Starter's documentation describes one free
   published app, but does not explicitly confirm this imported full-stack GitHub
   project qualifies. No account Dashboard was inspected.
2. **No-card publishing:** no credit card was entered or requested in this work;
   card-free publishing for this account was not proven. Stop if payment is asked.
3. **One machine:** max machines must be 1. Availability of that free control was
   not confirmed. More than one backend instance creates divergent session state;
   a single worker inside each instance cannot solve that problem.
4. **Resources/modules:** actual Starter build/runtime ceilings and availability
   of the `.replit` runtime modules were not verified in Replit. Runtime versions
   and measured RAM must be checked before publishing.
5. **Real deployment:** public URL, TLS, secret injection, Networking mappings,
   build artifact/virtualenv preservation, health detection and unattended access
   with the laptop off remain untested on Replit.
6. **Duration:** official Starter documentation says the free published link goes
   down after **30 days**. Permanent $0 hosting and automatic free renewal cannot
   be promised. Monthly credits and additional entitlement conditions also apply.

Use [REPLIT_STARTER_DEPLOY.md](REPLIT_STARTER_DEPLOY.md) for the exact four secrets,
one manual HTTPS-origin configuration, beginner setup and live acceptance checks.
No paid service, database, connector or additional subscription was introduced.
