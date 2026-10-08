# Render Free preparation — actual verification

Checked 8 October 2026 on branch `work/reveal-render-free`, based on finalization
commit `f4ee0542ed9caa70120245e6c25caaa9bc14e578`. No Render service was deployed.

| Check | Executed result |
| --- | --- |
| Backend dependency install | Fresh `pip install --no-cache-dir -r requirements-dev.txt` succeeded; includes unchanged runtime pins and the TestClient dependency |
| Backend tests | `python -m unittest discover -s tests -q`: **68 passed** |
| Frontend dependency install | Fresh `npm ci --no-audit --no-fund` from repository package/lock files: **604 packages installed** |
| Frontend tests | `npm test`: **25 passed** |
| Lint | `npm run lint`: exit **0** |
| TypeScript | `npx tsc --noEmit`: exit **0**; production build TypeScript check also passed |
| Production build | Clean cache `npm run build`, `NODE_OPTIONS=--max-old-space-size=384`, `RAYON_NUM_THREADS=1`: exit **0**, about **18 seconds locally**, one worker |
| Blueprint | Parsed YAML and validated against official `https://render.com/schema/render.yaml.json`; additional assertions require exactly two Web Services, `plan: free`, correct branch |
| Browser bundle boundary | Server secret environment variable names absent from generated browser JavaScript |
| HTTPS smoke | Production Next.js + production FastAPI with fresh private test credentials; local TLS gateway represents Render TLS termination; backend addressed by public HTTPS origin; **passed** |
| Original logo | SHA-256 remains `8bdef9084ee9399a4bf26a86979d017b7c60cd3049732643531b394e395f7d25`; desktop screenshot inspected |
| Whitespace | `git diff --check`: exit **0** |

The six new backend tests cover production startup without credentials, public
health/private operational routes, authentication before JSON parsing, complete
portfolio admission, expiry of an entire inactive browser session and its inputs,
and memory/row capacity rejection without discarding prior work. All 62 existing
backend regression tests continue passing. Five new frontend tests cover access,
server configuration, signed session expiry/tampering, proxy paths, and mutation
Origin/JSON checks including TLS termination.

Browser verification exercised the following on the production build:

- Username/password challenge, rejected unauthenticated frontend, backend HTTP
  401 without API key, and protected operational requests through the server.
- Secure, HttpOnly, SameSite Strict cookie; separate browser profiles get separate
  states; forged browser session/API-key headers do not select another session.
- Non-JSON mutation rejection, unknown proxy route rejection, oversized request
  rejection, and no direct browser request to the backend.
- Start Guided Demo → controlled correction → claim review → reconciliation →
  sign-off → release → bank receipt → allocation → audit. Controlled statement
  IDR **442,500**, residual **0**.
- Reset restores IDR **17,500** net adjustment and retains previous released
  version and audit history while the backend session remains alive.
- CSV upload/preview, explicit mapping, confirmation/reason and acceptance;
  imported premium classification and connected calculation views.
- Desktop Overview, My Work, Accounts, account workspace, Validation,
  Reconciliation, Statements, Cash & Settlement and Audit Trail. Mobile workspace
  at 390 px checked for horizontal overflow.
- Restarting the backend with the same browser cookie recreates the deterministic
  initial snapshot; imported inputs and released versions disappear as documented.

## Resources and limitations

Representative production runtime RSS measured inside the actual processes during
the browser journey: approximately **203 MiB Next.js** and **49 MiB FastAPI**.
These are sampled measurements, not worst-case load guarantees. The frontend
measurement covers the Next.js server process; Render's `npm start` wrapper adds
some overhead. No 0.1-CPU throttling or Render-specific networking was emulated.

The clean build sampled about **1.09 GiB aggregate RSS**, across npm, Next.js and
build workers. It does **not** fit a 512 MB runtime instance. Render builds run on
separate pipeline compute: the Hobby default pipeline provides 2 CPU / 8 GB RAM
and included minutes, as documented in
[Render Build Pipeline](https://render.com/docs/build-pipeline). No paid pipeline
tier is configured or required by the measured build.

The applications built and started locally; provider build success, real cold
start timing, exact quota consumption, live URLs and sustained maximum-load
memory usage remain unverified until the owner creates the Free services.
The platform remains a bounded competition sandbox with shared access, in-memory
state, idle expiry and no production identity system or durable persistence.

An initial build hit a stale pre-existing Turbopack cache panic. Moving that cache
aside and running a clean production build resolved it; the final clean build
passed. The HTTPS smoke also identified the internal/public Origin mismatch and
verified the fix using Render's server-side public frontend origin.

See [deployment steps](RENDER_FREE_DEPLOY.md) for manual variables, one-time access
setup, live-site checks and free-tier limits.
