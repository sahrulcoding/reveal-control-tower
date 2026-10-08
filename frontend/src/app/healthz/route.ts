export function GET() {
  return Response.json({ status: "healthy", service: "REVEAL frontend" }, { headers: { "Cache-Control": "no-store" } });
}
