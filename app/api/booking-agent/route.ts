// Website booking agent widget search. Logic lives in lib/booking-search.ts, shared with
// the public agent API and MCP-style tools. Read-only: no payment or personal data here.
import { NextRequest, NextResponse } from "next/server";
import { searchStays } from "@/lib/booking-search";

export const dynamic = "force-dynamic";

const hits = new Map<string, { count: number; resetAt: number }>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.resetAt < now) {
    hits.set(ip, { count: 1, resetAt: now + 60000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 20;
}

export async function POST(req: NextRequest) {
  const ip = (req.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
  if (rateLimited(ip)) {
    return NextResponse.json(
      { ok: false, message: "Too many searches just now. Please wait a minute, or ask us on WhatsApp." },
      { status: 429 }
    );
  }
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Please choose your destination, dates and guests again." }, { status: 400 });
  }
  const result = await searchStays(body);
  if (!result.ok) return NextResponse.json({ ok: false, message: result.message }, { status: result.status });
  return NextResponse.json(result);
}
