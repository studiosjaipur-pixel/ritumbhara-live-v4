// PayU India hosted checkout (server only). Keys live in Vercel env vars, never in the browser:
//   PAYU_KEY, PAYU_SALT  - from the PayU dashboard (Developers > API keys)
//   PAYU_MODE            - "live" for real payments; anything else uses PayU's test environment
import crypto from "crypto";

export function payuConfig() {
  const key = process.env.PAYU_KEY || "";
  const salt = process.env.PAYU_SALT || "";
  const live = process.env.PAYU_MODE === "live";
  return {
    key: key,
    salt: salt,
    live: live,
    ready: !!(key && salt),
    paymentUrl: live ? "https://secure.payu.in/_payment" : "https://test.payu.in/_payment",
    verifyUrl: live ? "https://info.payu.in/merchant/postservice.php?form=2" : "https://test.payu.in/merchant/postservice.php?form=2",
  };
}

function sha512(s: string): string {
  return crypto.createHash("sha512").update(s, "utf8").digest("hex");
}

export interface PayuRequest {
  txnid: string;
  amount: string; // "3050.00"
  productinfo: string;
  firstname: string;
  email: string;
  phone: string;
  udf1: string;
  udf2: string;
  udf3: string;
  udf4: string;
  udf5: string;
}

// sha512(key|txnid|amount|productinfo|firstname|email|udf1|udf2|udf3|udf4|udf5||||||SALT)
export function requestHash(r: PayuRequest, key: string, salt: string): string {
  return sha512([key, r.txnid, r.amount, r.productinfo, r.firstname, r.email, r.udf1, r.udf2, r.udf3, r.udf4, r.udf5, "", "", "", "", "", salt].join("|"));
}

// sha512(SALT|status||||||udf5|udf4|udf3|udf2|udf1|email|firstname|productinfo|amount|txnid|key)
// (additional_charges| is prefixed when PayU adds a convenience fee).
export function responseHashOk(p: Record<string, string>, key: string, salt: string): boolean {
  const parts = [salt, p.status || "", "", "", "", "", "", p.udf5 || "", p.udf4 || "", p.udf3 || "", p.udf2 || "", p.udf1 || "", p.email || "", p.firstname || "", p.productinfo || "", p.amount || "", p.txnid || "", key];
  let expected = sha512(parts.join("|"));
  if (p.additionalCharges) expected = sha512([p.additionalCharges].concat(parts).join("|"));
  const got = (p.hash || "").toLowerCase();
  return got.length === expected.length && crypto.timingSafeEqual(Buffer.from(got), Buffer.from(expected));
}

// Second check straight with PayU: the transaction really succeeded, for this amount.
export async function verifyWithPayu(txnid: string): Promise<{ ok: boolean; amount?: string; mihpayid?: string; status?: string }> {
  const c = payuConfig();
  const command = "verify_payment";
  const body = new URLSearchParams({ key: c.key, command: command, var1: txnid, hash: sha512([c.key, command, txnid, c.salt].join("|")) });
  try {
    const res = await fetch(c.verifyUrl, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body.toString(), cache: "no-store" });
    const j = await res.json();
    const t = j && j.transaction_details ? j.transaction_details[txnid] : null;
    if (!t) return { ok: false };
    return { ok: t.status === "success", amount: t.amt || t.transaction_amount, mihpayid: t.mihpayid, status: t.status };
  } catch {
    return { ok: false };
  }
}

// Signs the data we put in our own confirmation links, so they can't be edited by hand.
export function sign(payload: string): string {
  const secret = payuConfig().salt || "unset";
  return crypto.createHmac("sha256", secret).update(payload).digest("hex").slice(0, 32);
}

export function newTxnId(): string {
  // Letters and digits only (also used as Hostex's channel_id, max 32).
  return "RB" + Date.now().toString(36).toUpperCase() + crypto.randomBytes(4).toString("hex").toUpperCase();
}
