// Transactional email for member OTPs. SERVER ONLY.
//
// Uses Resend's HTTPS API directly, so no new dependency is needed. The
// sending domain in MEMBER_EMAIL_FROM must be verified in Resend (SPF/DKIM)
// before members are switched on. Fail closed: without a key and a valid
// from address, membersReady() is false and checkout is unchanged.

if (typeof window !== "undefined") {
  throw new Error("lib/member-email is server-only and must not be imported in browser code.");
}

const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;

function env(name: string): string {
  return (process.env[name] || "").trim();
}

export function memberEmailConfigMissing(): string[] {
  const missing: string[] = [];
  if (env("RESEND_API_KEY").length < 10) missing.push("RESEND_API_KEY");
  const from = env("MEMBER_EMAIL_FROM");
  const bracket = from.match(/<([^<>]+)>$/);
  const fromEmail = (bracket ? bracket[1] : from).trim();
  if (!EMAIL.test(fromEmail) || /[\r\n]/.test(from)) {
    missing.push("MEMBER_EMAIL_FROM (verified sender, e.g. Ritumbhara <members@ritumbhara.com>)");
  }
  return missing;
}

export async function sendMemberOtpEmail(args: {
  to: string;
  code: string;
  idempotencyKey: string;
}): Promise<{ ok: boolean; status?: number; reason?: string }> {
  if (memberEmailConfigMissing().length) return { ok: false, reason: "email_not_configured" };
  const controller = new AbortController();
  const timer = setTimeout(function () { controller.abort(); }, 8000);
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + env("RESEND_API_KEY"),
        "Content-Type": "application/json",
        "Idempotency-Key": args.idempotencyKey,
      },
      body: JSON.stringify({
        from: env("MEMBER_EMAIL_FROM"),
        to: [args.to],
        subject: args.code + " is your Ritumbhara member code",
        text:
          "Your Ritumbhara member login code is " + args.code + ".\n\n" +
          "It expires in 10 minutes. If you did not ask for this code, ignore this email. " +
          "Never share this code with anyone, including our team.",
        html:
          "<p>Your Ritumbhara member login code is <strong style=\"font-size:24px;letter-spacing:4px\">" +
          args.code +
          "</strong>.</p><p>It expires in 10 minutes. If you did not ask for this code, ignore this email. " +
          "Never share this code with anyone, including our team.</p>",
      }),
      signal: controller.signal,
    });
    if (!res.ok) return { ok: false, status: res.status, reason: "provider_rejected" };
    return { ok: true, status: res.status };
  } catch (e) {
    return { ok: false, reason: e instanceof Error && e.name === "AbortError" ? "timeout" : "network" };
  } finally {
    clearTimeout(timer);
  }
}
