import test from "node:test";
import assert from "node:assert/strict";
import { accessAuthorized, newAccess, allowedPath, authorized, hostingConfig, newSession, sessionId, safeMutation, SESSION_SECONDS } from "./sandbox.mjs";

const config = {
  NODE_ENV: "production", REVEAL_BACKEND_URL: "https://example-api.onrender.com",
  RENDER_EXTERNAL_URL: "https://reveal.onrender.com",
  REVEAL_ACCESS_USER: "presenter", REVEAL_ACCESS_PASSWORD: "test-only-password-123",
  REVEAL_SESSION_SECRET: "s".repeat(32), REVEAL_API_KEY: "k".repeat(32),
};

test("production hosting fails closed; public HTTPS is required", () => {
  assert.throws(() => hostingConfig({ NODE_ENV: "production" }));
  for (const url of ["http://api.onrender.com", "http://localhost:8000", "https://api.onrender.com/path", "https://api.onrender.com?secret=x", "https://user:password@api.onrender.com", "https://other.example"]) {
    assert.throws(() => hostingConfig({ ...config, REVEAL_BACKEND_URL: url }));
  }
  assert.equal(hostingConfig(config).backend, config.REVEAL_BACKEND_URL);
});

test("sandbox access accepts only the configured credentials", () => {
  const hosting = hostingConfig(config);
  const basic = (value) => `Basic ${Buffer.from(value).toString("base64")}`;
  assert.equal(authorized(null, hosting), false);
  assert.equal(authorized(basic("presenter:wrong"), hosting), false);
  assert.equal(authorized(basic(`presenter:${config.REVEAL_ACCESS_PASSWORD}`), hosting), true);
});

test("signed browser sessions expire and reject tampering and key rotation", () => {
  const now = 1_800_000_000_000;
  const cookie = newSession(config.REVEAL_SESSION_SECRET, now);
  assert.ok(sessionId(cookie, config.REVEAL_SESSION_SECRET, now));
  assert.equal(sessionId(cookie, config.REVEAL_SESSION_SECRET, now + SESSION_SECONDS * 1000), null);
  assert.equal(sessionId(cookie.replace(/.$/, "!"), config.REVEAL_SESSION_SECRET, now), null);
  assert.equal(sessionId(cookie, "different-secret", now), null);
  assert.equal(sessionId(`${cookie}.extra`, config.REVEAL_SESSION_SECRET, now), null);
});

test("demo access is signed, expires, and cannot be replaced by a workflow identity", () => {
  const hosting = hostingConfig(config);
  const now = 1_800_000_000_000;
  const token = newAccess(hosting, now);
  assert.ok(accessAuthorized(null, token, hosting, now));
  assert.equal(accessAuthorized(null, token, hosting, now + SESSION_SECONDS * 1000), false);
  assert.equal(accessAuthorized(null, token.replace(/.$/, "!"), hosting, now), false);
  assert.equal(accessAuthorized(null, newSession(hosting.secret, now), hosting, now), false);
  for (const change of [{ secret: "different-secret" }, { password: "different-password" }, { user: "another-user" }]) {
    assert.equal(accessAuthorized(null, token, { ...hosting, ...change }, now), false);
  }
  assert.equal(accessAuthorized(null, null, hosting, now), false);
});

test("proxy routes cannot target arbitrary origins or internal paths", () => {
  for (const path of ["portfolio", "portfolio/catalog", "health", "operations/register", "accounts/DEMO-ACCT-01/cycles/2026-Q2/imports"]) assert.ok(allowedPath(path, "GET"));
  for (const path of ["accounts/DEMO-ACCT-01/cycles/2026-Q2/actions/release", "accounts/DEMO-ACCT-01/cycles/2026-Q2/imports/abc-123/commit", "demo/release"]) assert.ok(allowedPath(path, "POST"));
  for (const path of ["https://example.com", "../portfolio", "docs", "accounts/../cycles/2026-Q2/snapshot", "portfolio%2f..%2fhealth"]) assert.equal(allowedPath(path, "GET"), false);
  assert.equal(allowedPath("portfolio", "DELETE"), false);
});

test("mutations require same-origin JSON; cross-site forms cannot perform actions", () => {
  const request = (headers) => new Request("https://reveal.onrender.com/api/backend/demo/release", { method: "POST", headers });
  assert.ok(safeMutation(request({ origin: "https://reveal.onrender.com", "content-type": "application/json" })));
  assert.equal(safeMutation(request({ origin: "https://attacker.example", "content-type": "application/json" })), false);
  assert.equal(safeMutation(request({ origin: "https://reveal.onrender.com", "content-type": "text/plain" })), false);
  assert.equal(safeMutation(request({ "content-type": "application/json" })), false);
  const behindTls = new Request("http://internal-host:10000/api/backend/demo/release", { method: "POST", headers: { origin: "https://reveal.onrender.com", "content-type": "application/json" } });
  assert.ok(safeMutation(behindTls, "https://reveal.onrender.com"));
  assert.equal(safeMutation(behindTls, "https://other.onrender.com"), false);
});

test("Vercel production origins work without exposing server credentials", () => {
  const vercel = { ...config, REVEAL_BACKEND_URL: "https://reveal-api.vercel.app", RENDER_EXTERNAL_URL: undefined, VERCEL: "1", VERCEL_PROJECT_PRODUCTION_URL: "reveal-demo.vercel.app" };
  const hosting = hostingConfig(vercel);
  assert.equal(hosting.backend, "https://reveal-api.vercel.app");
  assert.equal(hosting.frontendOrigin, "https://reveal-demo.vercel.app");
  assert.throws(() => hostingConfig({ ...vercel, NODE_ENV: "development", REVEAL_API_KEY: "" }));
  assert.throws(() => hostingConfig({ ...vercel, REVEAL_BACKEND_URL: "https://reveal-api.vercel.app.attacker.example" }));
  assert.throws(() => hostingConfig({ ...vercel, REVEAL_BACKEND_URL: "https://reveal-api.vercel.app:8443" }));
  assert.throws(() => hostingConfig({ ...vercel, REVEAL_FRONTEND_ORIGIN: "https://reveal-demo.vercel.app/path" }));
});
