import { NextRequest, NextResponse } from "next/server";
import { authorized, hostingConfig, newSession, sessionId, SESSION_COOKIE, SESSION_SECONDS } from "@/lib/server/config";

export function proxy(request: NextRequest) {
  let hosting;
  try { hosting = hostingConfig(); } catch {
    return NextResponse.json({ detail: "Sandbox hosting configuration is incomplete." }, { status: 503 });
  }
  if (!authorized(request.headers.get("authorization"), hosting)) {
    return new NextResponse("Sandbox access required. Use the credentials provided by the presenter.", {
      status: 401, headers: { "WWW-Authenticate": 'Basic realm="REVEAL competition sandbox", charset="UTF-8"', "Cache-Control": "no-store" },
    });
  }
  const response = NextResponse.next();
  if (Number(request.headers.get("content-length")) > 2 * 1024 * 1024) {
    return NextResponse.json({ detail: "Request exceeds the sandbox upload limit." }, { status: 413 });
  }
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  if (hosting.protectedMode && !request.nextUrl.pathname.startsWith("/api/") && !request.nextUrl.pathname.startsWith("/_next/") &&
      request.headers.get("accept")?.includes("text/html") && !sessionId(request.cookies.get(SESSION_COOKIE)?.value, hosting.secret)) {
    response.cookies.set(SESSION_COOKIE, newSession(hosting.secret), {
      httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: SESSION_SECONDS,
    });
  }
  return response;
}

export const config = { matcher: ["/((?!healthz$).*)"] };
