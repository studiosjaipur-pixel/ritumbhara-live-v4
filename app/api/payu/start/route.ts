import { NextResponse } from "next/server";
import { quoteForCheckout, payuEnabled } from "@/lib/checkout";
import { payuConfig, requestHash, newTxnId, sign, PayuRequest } from "@/lib/payu";

export const dynamic = "force-dynamic";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Re-checks the stay, dates and live price on the server, then returns the signed form for PayU.
export async function POST(req: Request) {
  const cfg = payuConfig();
  if (!payuEnabled() || !cfg.ready) return NextResponse.json({ error: "Online payment isn't switched on yet. Please book on WhatsApp." }, { status: 503 });
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return NextResponse.json({ error: "Bad request" }, { status: 400 }); }
  const name = String(b.name || "").replace(/[<>"&|\r\n\t]/g, "").trim().slice(0, 60);
  const email = String(b.email || "").trim().slice(0, 100);
  const phone = String(b.phone || "").replace(/[^0-9]/g, "").slice(-10);
  if (name.length < 2) return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
  if (!EMAIL.test(email) || /[|<>"]/.test(email)) return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  if (phone.length !== 10) return NextResponse.json({ error: "Please enter a 10-digit mobile number." }, { status: 400 });
  if (b.agree !== true) return NextResponse.json({ error: "Please accept the booking and cancellation policy." }, { status: 400 });

  const r = await quoteForCheckout(String(b.stay || ""), String(b.checkIn || ""), String(b.checkOut || ""), Number(b.adults));
  if (!r.ok) return NextResponse.json({ error: r.reason }, { status: 409 });
  const q = r.quote;

  const origin = (process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin).replace(/\/$/, "");
  const txnid = newTxnId();
  const amount = q.total.toFixed(2);
  const pr: PayuRequest = {
    txnid: txnid,
    amount: amount,
    productinfo: q.property.slug,
    firstname: name,
    email: email,
    phone: phone,
    udf1: q.listingId,
    udf2: q.checkIn,
    udf3: q.checkOut,
    udf4: String(q.adults),
    udf5: sign([txnid, amount, q.listingId, q.checkIn, q.checkOut, q.adults].join("|")),
  };
  const fields: Record<string, string> = {
    key: cfg.key,
    txnid: pr.txnid,
    amount: pr.amount,
    productinfo: pr.productinfo,
    firstname: pr.firstname,
    email: pr.email,
    phone: pr.phone,
    udf1: pr.udf1,
    udf2: pr.udf2,
    udf3: pr.udf3,
    udf4: pr.udf4,
    udf5: pr.udf5,
    surl: origin + "/api/payu/return",
    furl: origin + "/api/payu/return",
    hash: requestHash(pr, cfg.key, cfg.salt),
  };
  console.log("[payu] start", txnid, q.property.slug, q.checkIn, q.checkOut, amount);
  return NextResponse.json({ action: cfg.paymentUrl, fields: fields });
}
