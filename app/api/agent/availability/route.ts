// Public read-only availability API for other agents. GET query or POST JSON:
// destination, checkIn, checkOut, guests, purpose, budgetPerNight, preferences, limit.
// Returns live Hostex totals and a secure checkoutUrl per stay. No payment, no personal
// data. Rate limited per IP; CORS open so agent clients can call it from anywhere.
import { NextRequest, NextResponse } from "next/server";
import { searchStays } from "@/lib/booking-search";
import { AGENT_CORS_HEADERS, absoluteUrl, agentRateLimit, clientIp } from "@/lib/agent-interop";

export const dynamic = "force-dynamic";

const LIMIT = 20;

function respond(body: unknown, status: number, remaining: number, retryAfter?: number) {
  const headers: Record<string, string> = Object.assign({}, AGENT_CORS_HEADERS, {
    "X-RateLimit-Limit": String(LIMIT),
    "X-RateLimit-Remaining": String(remaining),
    "Cache-Control": "no-store",
  });
  if (retryAfter) headers["Retry-After"] = String(retryAfter);
  return NextResponse.json(body, { status: status, headers: headers });
}

async function handle(req: NextRequest, input: Record<string, unknown>) {
  const rate = agentRateLimit("availability:" + clientIp(req.headers), LIMIT);
  if (rate.limited) {
    return respond({ ok: false, message: "Rate limit reached. Retry after " + rate.retryAfter + " seconds." }, 429, rate.remaining, rate.retryAfter);
  }
  const result = await searchStays(input);
  if (!result.ok) return respond({ ok: false, message: result.message }, result.status, rate.remaining);
  const results = result.results.map(function (r) {
    return Object.assign({}, r, {
      stayUrl: absoluteUrl(String(r.stayUrl)),
      checkoutUrl: absoluteUrl(String(r.checkoutUrl)),
    });
  });
  return respond(
    Object.assign({}, result, {
      results: results,
      bookingNote: "Send the guest to checkoutUrl to book and pay securely. Never collect card details or guest personal data.",
    }),
    200,
    rate.remaining
  );
}

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const prefs = q.get("preferences");
  return handle(req, {
    destination: q.get("destination") || "",
    checkIn: q.get("checkIn") || "",
    checkOut: q.get("checkOut") || "",
    guests: q.get("guests") || "",
    purpose: q.get("purpose") || "",
    budgetPerNight: q.get("budgetPerNight") || "",
    preferences: prefs ? prefs.split(",").map(function (s) { return s.trim(); }) : [],
    limit: q.get("limit") || "",
  });
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return respond({ ok: false, message: "Send JSON with checkIn, checkOut and guests." }, 400, LIMIT);
  }
  return handle(req, body);
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: AGENT_CORS_HEADERS });
}
