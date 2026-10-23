import { NextRequest, NextResponse } from "next/server";
import { ACCESS_COOKIE, authorized, hostingConfig, newAccess, newSession, sessionId, SESSION_COOKIE, SESSION_SECONDS } from "@/lib/server/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  let hosting;
  try { hosting = hostingConfig(); } catch {
    return NextResponse.json({ detail: "Sandbox hosting configuration is incomplete." }, { status: 503 });
  }
  if (request.headers.get("origin") !== (hosting.frontendOrigin || request.nextUrl.origin) ||
      request.headers.get("sec-fetch-site") === "cross-site" ||
      request.headers.get("content-type")?.split(";")[0] !== "application/x-www-form-urlencoded") {
    return NextResponse.json({ detail: "Same-origin sign-in required." }, { status: 403 });
  }
  const reader = request.body?.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  if (reader) {
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > 4096) {
          await reader.cancel();
          return NextResponse.json({ detail: "Sign-in request is too large." }, { status: 413 });
        }
        chunks.push(value);
      }
    } catch {
      return NextResponse.json({ detail: "Sign-in interrupted. Try again." }, { status: 400 });
    }
  }
  const form = new URLSearchParams(Buffer.concat(chunks).toString("utf8"));
  const user = form.get("username") || "";
  const password = form.get("password") || "";
  // Compare the exact credentials without interpreting delimiters supplied in the username.
  const validUser = /^[a-zA-Z0-9_-]{1,64}$/.test(user);
  const valid = validUser && authorized(`Basic ${Buffer.from(`${user}:${password}`).toString("base64")}`, hosting);
  const response = NextResponse.redirect(new URL(valid ? "/" : "/login?error=invalid", hosting.frontendOrigin || request.url), 303);
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  if (!valid) return response;
  const options = { httpOnly: true, secure: hosting.protectedMode, sameSite: "strict" as const, path: "/", maxAge: SESSION_SECONDS };
  response.cookies.set(ACCESS_COOKIE, newAccess(hosting), options);
  const current = request.cookies.get(SESSION_COOKIE)?.value;
  response.cookies.set(SESSION_COOKIE, sessionId(current, hosting.secret) ? current! : newSession(hosting.secret), options);
  return response;
}
