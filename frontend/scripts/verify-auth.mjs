// Runs against the production build with synthetic, test-only credentials.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";

const socket = createServer();
socket.listen(0, "127.0.0.1");
await once(socket, "listening");
const port = socket.address().port;
await new Promise(resolve => socket.close(resolve));
const base = `http://127.0.0.1:${port}`;
const origin = "https://localhost";
const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)], {
  env: { ...process.env, NODE_ENV: "production", REVEAL_BACKEND_URL: "https://reveal-api-sahrul.vercel.app", REVEAL_FRONTEND_ORIGIN: origin,
    REVEAL_ACCESS_USER: "auth-test", REVEAL_ACCESS_PASSWORD: "test-only-password-123", REVEAL_API_KEY: "k".repeat(48), REVEAL_SESSION_SECRET: "s".repeat(48) },
  stdio: ["ignore", "pipe", "pipe"],
});
let output = "";
child.stdout.on("data", chunk => { output += chunk; });
child.stderr.on("data", chunk => { output += chunk; });
const req = (path, init = {}) => fetch(base + path, { ...init, redirect: "manual" });
const login = (body, headers = {}) => req("/api/auth/login", { method: "POST", headers: { origin, "content-type": "application/x-www-form-urlencoded", ...headers }, body });
const cookies = response => response.headers.getSetCookie().map(value => value.split(";")[0]).join("; ");
try {
  for (let i = 0; i < 100; i++) {
    try { if ((await req("/healthz")).ok) break; } catch { /* server starting */ }
    if (child.exitCode !== null || i === 99) throw new Error("Test server failed to start: " + output);
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  assert.equal((await req("/overview")).status, 307);
  assert.equal((await req("/api/backend/portfolio")).status, 401);
  assert.equal((await req("/login")).status, 200);
  assert.equal((await login("username=auth-test&password=wrong", { origin: "https://attacker.example" })).status, 403);
  assert.equal((await login("x=" + "x".repeat(5000))).status, 413);
  const denied = await login("username=auth-test&password=wrong");
  assert.equal(denied.status, 303);
  assert.equal(new URL(denied.headers.get("location")).pathname, "/login");
  assert.equal(denied.headers.getSetCookie().length, 0);
  const allowed = await login("username=auth-test&password=test-only-password-123");
  assert.equal(allowed.status, 303);
  const issued = allowed.headers.getSetCookie();
  assert.equal(issued.length, 2);
  for (const value of issued) for (const flag of ["HttpOnly", "Secure", "SameSite=strict", "Path=/"]) assert.ok(value.includes(flag));
  const cookie = cookies(allowed);
  assert.equal((await req("/overview", { headers: { cookie } })).status, 200);
  const workflow = cookie.split("; ").find(value => value.startsWith("reveal_session="));
  assert.equal((await req("/api/backend/portfolio", { headers: { cookie: workflow } })).status, 401);
  assert.equal((await req("/api/backend/portfolio", { headers: { cookie: "reveal_access=forged" } })).status, 401);
  const repeated = await login("username=auth-test&password=test-only-password-123", { cookie });
  assert.ok(cookies(repeated).includes(workflow));
  // Backend /health is public. The proxy must safely handle absent workflow cookies.
  const basic = "Basic " + Buffer.from("auth-test:test-only-password-123").toString("base64");
  const health = await req("/api/backend/health", { headers: { authorization: basic } });
  assert.notEqual(health.status, 500);
  console.log(JSON.stringify({ result: "PASS", checks: ["login", "wrong password", "CSRF", "body limit", "cookie flags", "protected dashboard", "API isolation", "forged token", "workflow cookie cannot authenticate", "relogin preserves identity", "missing workflow cookie health"] }));
} finally {
  child.kill("SIGTERM");
  await once(child, "exit");
}
