import { hostingConfig } from "@/lib/server/config";

export const dynamic = "force-dynamic";

export async function GET() {
  // Render retains its independent frontend liveness check. A Replit instance
  // is ready only when both of its supervised server processes are available.
  if (process.env.REVEAL_HOSTING_MODE === "replit") {
    try {
      const hosting = hostingConfig();
      const response = await fetch(`${hosting.backend}/health`, {
        cache: "no-store", signal: AbortSignal.timeout(2000), redirect: "error",
      });
      if (!response.ok || (await response.json()).status !== "healthy") throw new Error("Not ready");
    } catch {
      return Response.json({ status: "unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
    }
  }
  return Response.json({ status: "healthy", service: "REVEAL frontend" }, { headers: { "Cache-Control": "no-store" } });
}
