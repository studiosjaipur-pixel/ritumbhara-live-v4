import { NextResponse } from "next/server";
import { payuConfig, responseHashOk, verifyWithPayu, sign } from "@/lib/payu";
import { createPaidReservation, hostexApiReady } from "@/lib/hostex-api";
import { properties } from "@/config/properties.config";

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
  const slug = (p.productinfo || "").split(":")[0];
  const checkoutId = (p.productinfo || "").split(":")[1] || "";
  const back = { stay: slug, in: p.udf2 || "", out: p.udf3 || "", g: p.udf4 || "" };

  if (!cfg.ready || !responseHashOk(p, cfg.key, cfg.salt)) {
    console.error("[payu] bad hash", txnid);
    return go(req, "/booking/failed", { ...back, r: "verify" });
  }
  if (p.status !== "success") {
    console.log("[payu] not paid", txnid, p.status, p.error_Message || p.field9 || "");
    return go(req, "/booking/failed", { ...back, r: p.status === "userCancelled" ? "cancelled" : "failed" });
  }
  const signed = sign([txnid, p.amount, p.udf1, p.udf2, p.udf3, p.udf4].join("|"));
  const v = await verifyWithPayu(txnid);
  if (signed !== p.udf5 || !v.ok || Number(v.amount) !== Number(p.amount)) {
    console.error("[payu] verify failed", txnid, { sigOk: signed === p.udf5, v: v });
    return go(req, "/booking/failed", { ...back, r: "verify", t: txnid });
  }

  const amount = Number(p.amount);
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
      remarks: "Website booking (" + (property ? property.name : slug) + "). Paid in full online via PayU. txnid " + txnid + ", PayU id " + (v.mihpayid || p.mihpayid || "") + (checkoutId ? ". Guest IDs + accepted Terms of Stay: Supabase guest-ids/web/" + checkoutId : ""),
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
