// Public read-only stay catalogue for other agents. Optional ?destination=jaipur|alwar|sariska.
import { NextRequest, NextResponse } from "next/server";
import { AGENT_CORS_HEADERS, agentRateLimit, clientIp, stayCatalogue } from "@/lib/agent-interop";
import { destinations } from "@/config/destinations.config";

export const dynamic = "force-dynamic";

const LIMIT = 60;

export function GET(req: NextRequest) {
  const rate = agentRateLimit("stays:" + clientIp(req.headers), LIMIT);
  const headers: Record<string, string> = Object.assign({}, AGENT_CORS_HEADERS, {
    "X-RateLimit-Limit": String(LIMIT),
    "X-RateLimit-Remaining": String(rate.remaining),
  });
  if (rate.limited) {
    headers["Retry-After"] = String(rate.retryAfter);
    return NextResponse.json({ ok: false, message: "Rate limit reached." }, { status: 429, headers: headers });
  }
  const destination = (req.nextUrl.searchParams.get("destination") || "").toLowerCase();
  if (destination && !destinations.some(function (d) { return d.slug === destination; })) {
    return NextResponse.json({ ok: false, message: "Please choose Jaipur, Alwar or Sariska." }, { status: 400, headers: headers });
  }
  const stays = stayCatalogue(destination || undefined);
  return NextResponse.json(
    { ok: true, count: stays.length, stays: stays, note: "Prices are live by date. Use /api/agent/availability for totals and checkout links." },
    { headers: headers }
  );
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: AGENT_CORS_HEADERS });
}
