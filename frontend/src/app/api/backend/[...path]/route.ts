import { NextRequest } from "next/server";
import { allowedPath, accessAuthorized, ACCESS_COOKIE, hostingConfig, safeMutation, sessionId, SESSION_COOKIE } from "@/lib/server/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;
const MAX_BODY_BYTES = 2 * 1024 * 1024; // Allows existing 1 MiB CSV encoded as JSON/base64.

function failure(detail: string, status: number) {
  return Response.json({ detail }, { status, headers: { "Cache-Control": "no-store" } });
}

async function forward(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  let hosting;
  try { hosting = hostingConfig(); } catch { return failure("Sandbox hosting configuration is incomplete.", 503); }
  // Independent checks here: access protection does not depend solely on Proxy.
  if (!accessAuthorized(request.headers.get("authorization"), request.cookies.get(ACCESS_COOKIE)?.value, hosting)) return failure("Sandbox access required.", 401);
  const path = (await context.params).path.join("/");
  if (!allowedPath(path, request.method)) return failure("Unknown sandbox operation.", 404);
  if (!safeMutation(request, hosting.frontendOrigin)) return failure("Same-origin JSON requests required.", 403);
  const session = hosting.protectedMode
    ? sessionId(request.cookies.get(SESSION_COOKIE)?.value, hosting.secret)
    : request.headers.get("x-demo-session") || "local-sandbox";
  if (!session && path !== "health") return failure("Your sandbox session expired. Reload the page before continuing.", 401);
  const headers = new Headers({ "X-Reveal-Api-Key": hosting.apiKey, "Accept": "application/json" });
  if (session) headers.set("X-Demo-Session", session);
  if (hosting.protectedMode && session) headers.set("X-Reveal-Session", request.cookies.get(SESSION_COOKIE)!.value);
  let body: Uint8Array | undefined;
  if (request.method === "POST") {
    if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) return failure("Request exceeds the sandbox upload limit.", 413);
    const reader = request.body?.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    if (reader) {
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          size += value.byteLength;
          if (size > MAX_BODY_BYTES) { await reader.cancel(); return failure("Request exceeds the sandbox upload limit.", 413); }
          chunks.push(value);
        }
      } catch { return failure("Upload interrupted. Preview the file again before committing.", 400); }
    }
    body = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { body.set(chunk, offset); offset += chunk.byteLength; }
    headers.set("Content-Type", "application/json");
  }
  try {
    const upstream = await fetch(`${hosting.backend}/${path}${request.nextUrl.search}`, {
      method: request.method, headers, body: body as BodyInit | undefined,
      cache: "no-store", redirect: "error", signal: AbortSignal.timeout(45000),
    });
    const responseHeaders = new Headers({ "Content-Type": "application/json", "Cache-Control": "private, no-store" });
    const retry = upstream.headers.get("retry-after");
    if (retry) responseHeaders.set("Retry-After", retry);
    // Do not relay hosting HTML, redirects, cookies, or credentials to the browser.
    if (!upstream.headers.get("content-type")?.includes("application/json")) return failure("Control service is waking up or unavailable. Wait a minute and refresh.", 502);
    if (upstream.status === 401) {
      // Only log known, non-secret categories. Never log tokens, cookies or request bodies.
      const reasons: Record<string, string> = {
        "Server credentials required": "api_key",
        "A browser session is required": "session_missing",
        "Signed browser session required": "signature_missing",
        "Browser session expired or invalid": "session_expired_or_invalid",
        "Browser session signature is invalid": "signature_invalid",
      };
      const detail = await upstream.json().catch(() => ({}));
      console.warn("reveal_backend_auth_rejected", { reason: reasons[detail.detail] || "unknown" });
      return failure("Control service credentials need administrator attention.", 502);
    }
    return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
  } catch {
    return failure("Control service is waking up or unavailable. Wait a minute, then refresh before retrying an action; it may already have been recorded.", 504);
  }
}

export const GET = forward;
export const POST = forward;
