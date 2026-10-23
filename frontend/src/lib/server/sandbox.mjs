// Imported only by server entry points. Never import this module from a client component.
import { createHash, createHmac, randomUUID, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "reveal_session";
export const ACCESS_COOKIE = "reveal_access";
export const SESSION_SECONDS = 8 * 60 * 60;

function equal(left, right) {
  return timingSafeEqual(createHash("sha256").update(left).digest(), createHash("sha256").update(right).digest());
}

export function hostingConfig(env = process.env) {
  const protectedMode = env.NODE_ENV === "production" || Boolean(env.RENDER) || Boolean(env.VERCEL);
  const user = env.REVEAL_ACCESS_USER || "";
  const password = env.REVEAL_ACCESS_PASSWORD || "";
  const secret = env.REVEAL_SESSION_SECRET || "";
  const apiKey = env.REVEAL_API_KEY || "";
  if (protectedMode && (!/^[a-zA-Z0-9_-]{1,64}$/.test(user) || password.length < 16 || secret.length < 32 || apiKey.length < 32)) {
    throw new Error("Sandbox access is not configured");
  }
  const backend = new URL(env.REVEAL_BACKEND_URL || "http://127.0.0.1:8000");
  if (backend.username || backend.password || backend.search || backend.hash || backend.pathname !== "/" ||
      (protectedMode ? backend.protocol !== "https:" : !["http:", "https:"].includes(backend.protocol)) ||
      (protectedMode && (backend.port || ![".vercel.app", ".onrender.com"].some(suffix => backend.hostname.endsWith(suffix))))) {
    throw new Error("Backend must use its public HTTPS vercel.app or onrender.com origin");
  }
  const publicUrl = env.REVEAL_FRONTEND_ORIGIN || env.RENDER_EXTERNAL_URL ||
    (env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined);
  if (protectedMode && !publicUrl) throw new Error("Public frontend origin is required");
  const frontend = publicUrl ? new URL(publicUrl) : null;
  if (frontend && (frontend.protocol !== "https:" || frontend.username || frontend.password || frontend.pathname !== "/" || frontend.search || frontend.hash)) {
    throw new Error("Public frontend origin must be an HTTPS origin");
  }
  return { protectedMode, user, password, secret, apiKey, backend: backend.origin, frontendOrigin: frontend?.origin };
}

export function authorized(header, config) {
  if (!config.protectedMode && !config.password) return true;
  if (!header || !header.startsWith("Basic ") || header.length > 4096) return false;
  return equal(Buffer.from(header.slice(6), "base64").toString("utf8"), `${config.user}:${config.password}`);
}

// Domain-separated from workflow sessions; rotating either credential invalidates access.
function accessKey(config) {
  return createHmac("sha256", config.secret).update(JSON.stringify(["reveal-access-v1", config.user, config.password])).digest("base64url");
}

export function newAccess(config, now = Date.now()) {
  return newSession(accessKey(config), now);
}

export function accessAuthorized(header, cookie, config, now = Date.now()) {
  return authorized(header, config) || Boolean(sessionId(cookie, accessKey(config), now));
}

export function newSession(secret, now = Date.now()) {
  const value = `${randomUUID()}.${Math.floor(now / 1000) + SESSION_SECONDS}`;
  return `${value}.${createHmac("sha256", secret).update(value).digest("base64url")}`;
}

export function sessionId(cookie, secret, now = Date.now()) {
  if (!cookie || cookie.length > 200) return null;
  const [id, expires, signature, extra] = cookie.split(".");
  if (extra || !/^[a-f0-9-]{36}$/.test(id || "") || !/^\d{10}$/.test(expires || "") ||
      !signature || Number(expires) <= Math.floor(now / 1000) ||
      Number(expires) > Math.floor(now / 1000) + SESSION_SECONDS) return null;
  const expected = createHmac("sha256", secret).update(`${id}.${expires}`).digest("base64url");
  return equal(signature, expected) ? id : null;
}

export function allowedPath(path, method) {
  if (method === "GET") return /^(health|portfolio(?:\/catalog)?|operations\/register|demo\/(snapshot|audit)|accounts\/[A-Za-z0-9_-]+\/cycles\/\d{4}-Q[1-4]\/(snapshot|audit|imports))$/.test(path);
  if (method !== "POST") return false;
  return /^(demo\/(reset|validation\/run|exceptions\/[A-Za-z0-9_-]+\/apply-correction|claims\/[A-Za-z0-9_-]+\/review|reconciliation\/(review|allocate)|sign-off|release|scenario\/advance-bank)|accounts\/[A-Za-z0-9_-]+\/cycles\/\d{4}-Q[1-4]\/(actions\/[a-z-]+|imports\/(preview|[A-Za-z0-9_-]+\/(mapping|commit))))$/.test(path);
}

export function safeMutation(request, publicOrigin) {
  if (request.method === "GET") return true;
  const origin = request.headers.get("origin");
  return origin === (publicOrigin || new URL(request.url).origin) && request.headers.get("content-type")?.split(";")[0].trim() === "application/json" && request.headers.get("sec-fetch-site") !== "cross-site";
}
