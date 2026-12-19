import { NextResponse } from "next/server";
import {
  currentMember,
  logoutMember,
  MEMBER_COOKIE,
  membersReady,
  pointsHistory,
  pointsSummary,
  requestOtp,
  sessionCookie,
  verifyOtp,
} from "@/lib/members";

export const dynamic = "force-dynamic";

function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === new URL(req.url).host;
  } catch {
    return false;
  }
}

export async function GET() {
  if (!membersReady()) return NextResponse.json({ ready: false, member: null });
  const member = await currentMember();
  if (!member) return NextResponse.json({ ready: true, member: null });
  const summary = await pointsSummary(member.id);
  const history = await pointsHistory(member.id);
  return NextResponse.json({ ready: true, member: member, points: summary, history: history });
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Bad request" }, { status: 403 });
  if (!membersReady()) return NextResponse.json({ error: "Member login is not switched on yet." }, { status: 503 });
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return NextResponse.json({ error: "Bad request" }, { status: 400 }); }
  const action = String(b.action || "");
  try {
    if (action === "request-otp") {
      const ip = (req.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
      const r = await requestOtp(String(b.phone || ""), ip);
      return NextResponse.json(r, { status: r.ok ? 200 : 400 });
    }
    if (action === "verify-otp") {
      const r = await verifyOtp(String(b.phone || ""), String(b.code || ""), String(b.name || ""));
      if (!r.ok || !r.session || !r.member) return NextResponse.json({ ok: false, error: r.error || "Could not log in." }, { status: 400 });
      const summary = await pointsSummary(r.member.id);
      const history = await pointsHistory(r.member.id);
      const res = NextResponse.json({ ok: true, member: r.member, points: summary, history: history });
      res.cookies.set(sessionCookie(r.session));
      return res;
    }
    if (action === "logout") {
      await logoutMember();
      const res = NextResponse.json({ ok: true });
      res.cookies.set({ name: MEMBER_COOKIE, value: "", httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
      return res;
    }
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  } catch (e) {
    console.error("[member] request failed", e instanceof Error ? e.message : "unknown");
    return NextResponse.json({ error: "Member login is unavailable right now. Please try again shortly." }, { status: 502 });
  }
}
