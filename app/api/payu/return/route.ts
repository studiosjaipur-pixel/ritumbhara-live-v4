import { NextResponse } from "next/server";
import { payuConfig, responseHashOk, verifyWithPayu, sign } from "@/lib/payu";
import { createPaidReservation, hostexApiReady } from "@/lib/hostex-api";
import { properties } from "@/config/properties.config";
import { earnPendingPoints, earnPendingPointsForMember, finaliseBookingPoints, membersReady, releasePoints } from "@/lib/members";

export const dynamic = "force-dynamic";

function go(req: Request, path: string, params: Record<string, string>) {
  const origin = (process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin).replace(/\/$/, "");
  // 303 turns PayU's POST into a normal page load.
  return NextResponse.redirect(origin + path + "?" + new URLSearchParams(params).toString(), 303);
}

// PayU posts here after success or failure (surl and furl). Nothing is trusted until the hash matches,
// PayU confirms the payment on its own API, and our signature on the booking details checks out.
export async function POST(req: Request) {
  const cfg = payuConfig();
  const form = await req.formData();
  const p: Record<string, string> = {};
  form.forEach(function (v, k) { p[k] = String(v); });
  const txnid = p.txnid || "";
  // productinfo is "<slug>:<checkoutId>" (older payments: just the slug).
  const infoParts = (p.productinfo || "").split(":");
  const slug = infoParts[0];
  const checkoutId = infoParts[1] || "";
  const redeem = Math.max(0, Math.floor(Number(infoParts[2]) || 0));
  const memberId = /^[a-f0-9]{32}$/.test(infoParts[3] || "") ? infoParts[3] : "";
  const memberMode = infoParts[4] === "m" || infoParts[4] === "p" ? infoParts[4] : "";
  const back = { stay: slug, in: p.udf2 || "", out: p.udf3 || "", g: p.udf4 || "" };

  if (!cfg.ready || !responseHashOk(p, cfg.key, cfg.salt)) {
    console.error("[payu] bad hash", txnid);
    return go(req, "/booking/failed", { ...back, r: "verify" });
  }
  if (p.status !== "success") {
    if (memberId && redeem > 0) await releasePoints(memberId, txnid);
    console.log("[payu] not paid", txnid, p.status, p.error_Message || p.field9 || "");
    return go(req, "/booking/failed", { ...back, r: p.status === "userCancelled" ? "cancelled" : "failed" });
  }
  const signedNew = sign([txnid, p.amount, p.udf1, p.udf2, p.udf3, p.udf4, redeem, memberId, memberMode].join("|"));
  const signedPrev = sign([txnid, p.amount, p.udf1, p.udf2, p.udf3, p.udf4, redeem, memberId].join("|"));
  const signedOld = sign([txnid, p.amount, p.udf1, p.udf2, p.udf3, p.udf4].join("|"));
  // A mode in productinfo is trusted only when the new signature covers it.
  // Payments without a mode (members off, or legacy) accept their own
  // signature formats; adding or removing a mode breaks every candidate.
  const signed = memberMode
    ? signedNew
    : ([signedNew, signedPrev, signedOld].includes(p.udf5) ? p.udf5 : signedOld);
  const v = await verifyWithPayu(txnid);
  if (signed !== p.udf5 || !v.ok || Number(v.amount) !== Number(p.amount)) {
    console.error("[payu] verify failed", txnid, { sigOk: signed === p.udf5, v: v });
    return go(req, "/booking/failed", { ...back, r: "verify", t: txnid });
  }

  const amount = Number(p.amount);
  // Points settle only now: PayU hash, PayU verify API and our signature have
  // all passed. Idempotent by txnid, so a repeated return cannot double count.
  if (membersReady()) {
    try {
      if (memberId && memberMode === "p") {
        await earnPendingPointsForMember(memberId, txnid, amount, slug);
      } else if (memberId) {
        await finaliseBookingPoints({ memberId: memberId, txnid: txnid, paidAmount: amount, redeemedPoints: redeem, stay: slug });
      } else {
        await earnPendingPoints(p.email || "", txnid, amount, slug);
      }
    } catch (e) {
      console.error("[member] points settle failed", txnid, e instanceof Error ? e.message : "unknown");
    }
  }
  const done: Record<string, string> = { stay: slug, in: p.udf2, out: p.udf3, g: p.udf4, a: p.amount, t: txnid };
  const property = properties.find(function (x) { return x.slug === slug; });
  try {
    if (!hostexApiReady()) throw new Error("HOSTEX_API_TOKEN not set");
    const r = await createPaidReservation({
      txnid: txnid,
      listingId: p.udf1,
      checkIn: p.udf2,
      checkOut: p.udf3,
      guests: Number(p.udf4) || 1,
      name: p.firstname,
      email: p.email,
      phone: p.phone,
      amount: amount,
      remarks: "Website booking (" + (property ? property.name : slug) + "). Paid online via PayU" + (redeem > 0 ? " after " + redeem + " member points (Rs " + redeem + " off)" : "") + ". txnid " + txnid + ", PayU id " + (v.mihpayid || p.mihpayid || "") + (checkoutId ? ". Guest IDs + accepted Terms of Stay: Supabase guest-ids/web/" + checkoutId : ""),
    });
    done.c = r.code;
    console.log("[payu] booked", txnid, r.code, r.status);
  } catch (e) {
    // Money is in, but the booking needs a human. The guest still sees a clear "paid" page.
    console.error("[payu] PAID BUT HOSTEX BOOKING FAILED", txnid, slug, checkoutId, p.udf2, p.udf3, p.amount, p.firstname, p.phone, e);
    done.c = "";
  }
  done.s = sign(["ok", done.stay, done.in, done.out, done.g, done.a, done.t, done.c].join("|"));
  return go(req, "/booking/confirmed", done);
}
