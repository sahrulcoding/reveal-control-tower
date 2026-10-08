# REVEAL on Replit Starter — conditional preparation

Reviewed **8 October 2026**. Branch: `work/reveal-replit-starter`, based on
`work/reveal-render-free` at `9dd76d5de67a9ced09c12b412db4eda3093a7340`.
No Replit project was created, published, purchased or upgraded during this work.

**This is locally tested technical preparation, not proof that this imported
application can be published on Starter without upgrading or entering a card.**
The official documents do not establish that entitlement, numeric Starter build
and runtime resources, or availability of a one-machine limit for this project.
Check the gates below in your account before publishing. If a gate fails, stop;
do not purchase a larger machine or subscription.

## What the official documentation establishes

| Question | Documented fact | What remains unconfirmed |
| --- | --- | --- |
| Free publishing | Starter offers one free published app and monthly cloud credits. Its published link goes down after **30 days** and includes a Made with Replit badge. | Eligibility of this existing GitHub import, unused slot, actual quota and card-free checkout in your account. No permanent free URL guarantee or automatic free renewal is documented. |
| GitHub import | Repository import is supported; secrets are not imported. | The import guide does not explicitly grant Starter publishing entitlement to imported full-stack apps. |
| Two processes | The configuration guide explicitly illustrates a Python backend and TypeScript frontend running together. | That general capability is not a Starter-specific publishing or memory guarantee. |
| Publishing type | Autoscale supports server applications and can scale down to zero and out to multiple machines. Static publishing cannot execute this backend. | Free single-machine control and available RAM/CPU for this account. Reserved VM is not selected. |
| Networking | Autoscale exposes one external port; internal loopback ports can remain unmapped. | Actual Networking settings and provider health detection after import. |
| Capacity | Publishing machine settings include CPU, RAM and max machines. | No numeric Starter resource guarantee was found in the reviewed pages. |

Official sources (recheck before setup; plans and UI can change):

- [Starter](https://docs.replit.com/billing/plans/starter-plan)
- [GitHub import](https://docs.replit.com/build/import-from-providers)
- [App configuration and multiple processes](https://docs.replit.com/features/project-setup/configuration)
- [Ports](https://docs.replit.com/features/project-setup/ports)
- [Publishing types](https://docs.replit.com/features/publishing/deployment-types)
- [Machine configuration](https://docs.replit.com/features/publishing/machine-configuration)
- [Publishing overview](https://docs.replit.com/features/publishing/overview)
- [Secrets](https://docs.replit.com/core-concepts/project-editor/app-setup/secrets)
- [Dependency management](https://docs.replit.com/features/project-setup/dependency-management)

**Inference:** the documented process/network model can host this stack in one
container. Local verification confirms that model works. Free Starter deployment
of this repository remains unproven; the following steps are conditional.

## 1. Import the correct branch without upgrading

1. Sign in to Replit using a Starter account. Do not enter billing details.
2. Open [Import](https://replit.com/import), select GitHub, connect your GitHub
   account if necessary, and select `sahrulcoding/reveal-control-tower`.
3. If import or access to the code editor requires payment, stop and record that
   blocker. Do not use Full build or convert a Design Canvas into a backend app.
4. After import, open **Tools → Shell**. Check the active branch:

   ```bash
   git branch --show-current
   git status --short
   ```

5. If the branch is different and the working tree is clean, switch only this
   imported copy to the prepared branch:

   ```bash
   git fetch origin work/reveal-replit-starter
   git switch work/reveal-replit-starter
   ```

   Do not push edits to `main`, finalization or Render. If import has generated
   conflicting files or changes, resolve them in this branch before proceeding.
6. In Files, enable **Show hidden files**. Verify `.replit` matches the repository
   version. Import/Agent must not replace it with `next dev` or expose port 8000.
7. Verify the configured `nodejs-20` and `python-3.12` modules resolve. In Shell:

   ```bash
   node --version
   python3 --version
   ```

   Node must be **20.9+**; Python must be **3.12+** for these hosting scripts.
   Module availability was not verified inside Replit. If a module cannot resolve,
   use the editor's Dependencies tool to select an available runtime meeting
   these minimums, without purchasing resources. Stop if unavailable.

## 2. Configure the four private secrets

Open **Tools → Setup → Secrets**, then **New Secret**. Add exactly these four
application secrets. Use fresh values; never copy local verification credentials.

| Secret | Value / purpose |
| --- | --- |
| `REVEAL_ACCESS_USER` | Presenter username, 1–64 letters/digits/underscores/hyphens. |
| `REVEAL_ACCESS_PASSWORD` | Strong shared sandbox password, **at least 16 characters**. |
| `REVEAL_API_KEY` | Random **at least 32 characters**; only Next.js and FastAPI use it. |
| `REVEAL_SESSION_SECRET` | A different random **at least 32 characters**; signs browser session cookies. |

Generate independent random values with a password manager. Alternatively, run
the following privately in Shell once per password/key/secret, then paste the
result into the appropriate Secret. Do not share the console output or commit it:

```bash
python3 -c 'import secrets; print(secrets.token_hex(32))'
```

Give judges the shared access username/password privately. They will enter it
once in the browser's authentication dialog. Never give them the API key or
session secret. A separate browser profile gets an isolated synthetic workspace;
tabs in the same profile share a workspace. This is shared competition access,
not individual user identity, role enforcement or production authentication.

Configure one **non-secret configuration variable** in Secrets/Configurations:

| Variable | Manual setting |
| --- | --- |
| `REVEAL_FRONTEND_ORIGIN` | Exact HTTPS origin, without a path: initially `https://` plus your Preview hostname; before publishing, the chosen `https://your-app.replit.app` origin. |

Use Preview's **Open in new tab** URL. `REPLIT_DEV_DOMAIN` identifies the editor
preview, not the published URL. Avoid the embedded Preview frame for authentication
and Strict cookies. Do not infer the allowed origin from incoming browser headers.

The launcher supplies these non-secret invariants automatically:

- `REVEAL_HOSTING_MODE=replit`, `NODE_ENV=production`, `REVEAL_ENV=production`.
- `REVEAL_BACKEND_URL=http://127.0.0.1:8000`, when not explicitly configured.
- `PORT=3000`, when not explicitly configured; any other value is rejected.
- Telemetry off and a 256 MiB Node old-space limit at runtime.

Remove a leftover Render backend URL or `RENDER` metadata from imported manual
configuration. An explicitly configured backend URL must be the fixed loopback
origin. Do not add any `NEXT_PUBLIC_*` credential, database, custom domain, paid
connector or external AI integration.

## 3. Build and open the private preview

1. In Shell at repository root, run:

   ```bash
   bash scripts/replit/build.sh
   ```

   This installs the pinned Python requirements into `backend/.venv`, runs
   `npm ci` from the existing lockfile, and builds Next.js with one build worker
   and a 384 MiB old-space limit. Native memory and build workers use extra RAM;
   the heap limit is not a whole-container cap. No dependencies or builds run
   during application cold starts.
2. If installation/build fails due to Starter resources or credit exhaustion,
   record the logs and stop. Local peak build memory was over 1 GiB; do not assume
   the Starter build environment can accommodate it. See the verification report.
3. Press **Run**. It uses `python3 scripts/replit/start.py` and serves the production
   build, with production access checks. It does not use development mode.
4. Open **Networking**. Only port **3000 → external 80** may be public. Port **8000**
   must have **no external mapping**, with localhost exposure disabled. Remove
   any public 8000 mapping added by import/auto-detection. FastAPI also binds only
   `127.0.0.1`; never change it to `0.0.0.0`.
5. Open Preview in a new tab, enter the shared access credentials, and test the
   workflow below. A 403 on an action usually means the configured HTTPS origin
   does not match the address bar. Do not disable origin checking to resolve it.

Pressing Run produces an editor preview. That preview is not proof of unattended
published hosting, even if it can temporarily be opened on another device.

## 4. Check the free publishing gates before clicking Publish

Open **Publishing / Publish → Adjust settings**. Do not confirm publication until
all of these are true:

1. This **imported project** is explicitly eligible for the unused **Starter free
   published app** slot. No subscription, card or payment is required.
2. A server-capable **Autoscale** deployment is included for this app. Do not choose
   Static, Reserved VM, a paid machine tier or a paid database.
3. **Max machines is explicitly 1**, and the UI allows that limit without upgrading.
   This repository cannot enforce a platform replica limit from application code.
   If the option is absent, locked or unclear, **stop**. Multiple instances would
   create independent financial/session state and are unsafe for this sandbox.
4. The included build/runtime resources accommodate the local observations in
   `REPLIT_STARTER_VERIFICATION.md`. A paid resource suggestion is a blocker, not
   a reason to upgrade. Local measurements are not maximum-load guarantees.
5. Commands are exactly:

   ```text
   Build: bash scripts/replit/build.sh
   Run:   python3 scripts/replit/start.py
   ```

6. Only the frontend port is exposed; external requests never reach port 8000.
7. Select the default Replit subdomain, yielding one HTTPS `*.replit.app` website.
   Do not purchase or configure a custom domain.
8. Set `REVEAL_FRONTEND_ORIGIN` to that exact published HTTPS origin in the
   publishing environment. Review publishing secrets: all four private values
   must be present and private. Replit documents copying project secrets to
   publishing, but verify the actual settings. If a separate publishing override
   is unavailable, update the project variable before publication; Preview actions
   will then fail until you switch the origin back. One origin at a time is intended.
9. Review the final summary. Stop if it requests a card, Core/Pro, paid resources,
   additional recurring charges, or does not clearly show the included free slot.

If all gates pass, you may manually publish. These instructions cannot guarantee
the buttons/entitlements in your account. Record the selected RAM/CPU, maximum
machines, quota, publication date, 30-day deadline and actual website URL.
Do not promise a permanent $0 endpoint or assume renewal/republication is free.

## Runtime, readiness and security boundaries

The browser calls the website's `/api/backend/...` only. The Next.js server adds
the backend API key and a verified signed session ID, then connects over loopback
HTTP inside the same instance. The Render mode still requires its public HTTPS
backend; the Replit exception only permits the fixed loopback endpoint.

One supervisor starts exactly **one Uvicorn worker**, waits for backend health,
starts Next.js on `0.0.0.0:3000`, and waits for `/healthz`. It handles SIGINT/SIGTERM,
terminates both children, and exits with an error if either child dies. There is
no reloader or automatic child respawn. A platform restart starts a fresh session
store. `/healthz` returns only generic readiness, checking backend health in
Replit mode; operational data still requires access authentication and a valid
signed cookie. This does not configure a provider-specific readiness-path API;
Replit's actual port/startup probing must be checked during manual publishing.

Browser cookies remain Secure, HttpOnly, SameSite Strict and signed for eight
hours. POSTs require the configured same HTTPS origin and JSON. The proxy retains
its route allowlist, request limit and credential filtering. HTTP Basic access is
carried over TLS. Its browser cache has no application logout; close the dedicated
browser profile when finished. Backend API keys/session signing secrets are never
browser variables. Health is public and contains no business state.

## Session capacity, restarts and the 30-day limit

- The existing bounded store reserves all 12 cycle states per browser owner:
  **up to eight active browser workspaces**, within the 100 cycle-state ceiling.
  Whole inactive sessions expire after **30 minutes**. Capacity exhaustion returns
  503/Retry-After and preserves active work; do not remove the safeguards.
- CSV intake retains existing 1 MiB/500-row per-file checks, preview/import caps,
  global 32 MiB retained-input byte budget and 10,000 accepted-row budget. These
  byte accounting limits are not total application RSS limits.
- Autoscale idle shutdown, restart, crash or republish clears **all in-memory
  state**, including corrections, imported CSVs, audit events, statement versions
  and settlement allocations. The same cookie then starts from deterministic
  synthetic inputs. An ordinary UI Reset retains earlier audit/version history
  only while the process/session remains alive. There is no durable database.
- Exactly one backend worker **per instance** is insufficient if Replit runs
  multiple instances. Max machines = 1 is mandatory; sticky routing does not
  establish shared consistent state.
- Published server compute does not require a laptop to remain on, if a valid
  deployment is available. Autoscale cold starts still require startup time.
  Local startup timing is not a Replit wake-up guarantee. Avoid restarting,
  republishing or waiting idle mid-presentation; refresh and verify the stage
  before continuing, rather than retrying financial actions blindly.
- Starter's free published link expires after **30 days**. Quota exhaustion or
  provider changes may add earlier constraints; verify the Dashboard. Ongoing
  permanent free hosting and free renewal were not established by this review.

## Live-site acceptance checklist (owner must execute)

1. Open the published HTTPS URL on a phone/another computer with the editor closed
   and your laptop off. `/healthz` should return 200 when both servers are ready.
2. Confirm an unauthenticated browser gets the username/password challenge and
   valid credentials open Overview. Check the IndonesiaRe logo and SANDBOX label.
3. Click **Start Guided Demo**. Inspect the premium exception → **Apply correction**
   → claims **Record review** → **Reconcile statement** → **Sign off** → **Release
   statement** → **Advance to bank receipt** → **Allocate receipt** → Audit.
4. Confirm the controlled statement is **IDR 442,500**, residual **0**, and audit
   events/released version are present. Premature release must remain blocked.
5. Check My Work, Accounts, Validation, Reconciliation, Statements and Settlement.
   Run a small synthetic CSV through preview → mapping → confirmed commit.
6. Open a separate private browser profile. Its workspace should still be the
   initial scenario. Tabs in the original profile share the original workspace.
7. In browser Developer Tools → Network, calls must use the same website origin
   and `/api/backend/...`, never port 8000. No backend API key or signing secret
   may appear in response bodies, HTML, downloaded JavaScript or browser headers.
8. Verify Publishing/Networking has no external mapping for 8000. The backend
   has no public URL. Do not test it by adding an external mapping.
9. After saving screenshots needed for evidence, restart/republish once. Confirm
   the initial deterministic scenario returns and previous in-memory uploads,
   versions/allocations/audit are gone. Allow cold start time before judging failure.
10. Record actual live results and free-tier settings separately from this branch's
    local verification. If any gate/test fails, stop and report it without upgrading.
