// Transactional email for member OTPs. SERVER ONLY.
//
// Two sender options, no new dependency either way:
//   1. Resend HTTPS API (RESEND_API_KEY + MEMBER_EMAIL_FROM on a verified
//      sending domain), preferred for deliverability.
//   2. Gmail / Google Workspace SMTP (GMAIL_SMTP_USER +
//      GMAIL_SMTP_APP_PASSWORD, an app password for that mailbox). Sends
//      from the mailbox itself, so no DNS setup is needed to go live.
// Fail closed: without one complete sender, membersReady() is false and
// checkout is unchanged.

if (typeof window !== "undefined") {
  throw new Error("lib/member-email is server-only and must not be imported in browser code.");
}

import { connect as tlsConnect } from "tls";

const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;

function env(name: string): string {
  return (process.env[name] || "").trim();
}

function fromAddress(): string {
  const from = env("MEMBER_EMAIL_FROM");
  if (from) return from;
  const user = env("GMAIL_SMTP_USER");
  return user ? "Ritumbhara <" + user + ">" : "";
}

function fromEmail(): string {
  const from = fromAddress();
  const bracket = from.match(/<([^<>]+)>$/);
  return (bracket ? bracket[1] : from).trim();
}

export function memberEmailConfigMissing(): string[] {
  const resendReady = env("RESEND_API_KEY").length >= 10 && EMAIL.test(fromEmail()) && !/[\r\n]/.test(fromAddress());
  const gmailReady = EMAIL.test(env("GMAIL_SMTP_USER")) && env("GMAIL_SMTP_APP_PASSWORD").replace(/\s+/g, "").length >= 16;
  if (resendReady || gmailReady) return [];
  return [
    "an email sender: RESEND_API_KEY + MEMBER_EMAIL_FROM (verified domain), or GMAIL_SMTP_USER + GMAIL_SMTP_APP_PASSWORD (Gmail app password)",
  ];
}

export function buildOtpMessage(to: string, code: string): { subject: string; text: string; html: string } {
  return {
    subject: code + " is your Ritumbhara member code",
    text:
      "Your Ritumbhara member login code is " + code + ".\n\n" +
      "It expires in 10 minutes. If you did not ask for this code, ignore this email. " +
      "Never share this code with anyone, including our team.",
    html:
      "<p>Your Ritumbhara member login code is <strong style=\"font-size:24px;letter-spacing:4px\">" +
      code +
      "</strong>.</p><p>It expires in 10 minutes. If you did not ask for this code, ignore this email. " +
      "Never share this code with anyone, including our team.</p>",
  };
}

// Minimal SMTP client for smtp.gmail.com:465 (implicit TLS, AUTH LOGIN).
// One message per connection; replies are checked at every step and the
// code/password are never logged.
function sendViaGmailSmtp(to: string, code: string): Promise<{ ok: boolean; status?: number; reason?: string }> {
  const user = env("GMAIL_SMTP_USER");
  const pass = env("GMAIL_SMTP_APP_PASSWORD").replace(/\s+/g, "");
  const msg = buildOtpMessage(to, code);
  const boundary = "rb-" + Math.random().toString(36).slice(2);
  const payload = [
    "From: " + fromAddress(),
    "To: " + to,
    "Subject: " + msg.subject,
    "MIME-Version: 1.0",
    'Content-Type: multipart/alternative; boundary="' + boundary + '"',
    "",
    "--" + boundary,
    'Content-Type: text/plain; charset="utf-8"',
    "",
    msg.text,
    "--" + boundary,
    'Content-Type: text/html; charset="utf-8"',
    "",
    msg.html,
    "--" + boundary + "--",
    "",
  ].join("\r\n").replace(/^\./gm, "..");

  return new Promise(function (resolve) {
    const steps: Array<{ send?: string; expect: number }> = [
      { expect: 220 },
      { send: "EHLO ritumbhara.com", expect: 250 },
      { send: "AUTH LOGIN", expect: 334 },
      { send: Buffer.from(user).toString("base64"), expect: 334 },
      { send: Buffer.from(pass).toString("base64"), expect: 235 },
      { send: "MAIL FROM:<" + user + ">", expect: 250 },
      { send: "RCPT TO:<" + to + ">", expect: 250 },
      { send: "DATA", expect: 354 },
      { send: payload + "\r\n.", expect: 250 },
      { send: "QUIT", expect: 221 },
    ];
    let i = 0;
    let buf = "";
    let done = false;
    const socket = tlsConnect({ host: "smtp.gmail.com", port: 465, servername: "smtp.gmail.com" });
    const timer = setTimeout(function () { finish({ ok: false, reason: "timeout" }); }, 8000);
    function finish(r: { ok: boolean; status?: number; reason?: string }) {
      if (done) return;
      done = true;
      clearTimeout(timer);
      socket.destroy();
      resolve(r);
    }
    socket.on("error", function () { finish({ ok: false, reason: "network" }); });
    socket.on("data", function (chunk) {
      buf += chunk.toString("utf8");
      let nl: number;
      while ((nl = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, nl).trim();
        buf = buf.slice(nl + 1);
        if (!/^\d{3}( |$)/.test(line)) continue; // multiline continuation
        const status = Number(line.slice(0, 3));
        const step = steps[i];
        if (!step || status !== step.expect) {
          finish({ ok: false, status: status, reason: "provider_rejected" });
          return;
        }
        i += 1;
        if (i >= steps.length) { finish({ ok: true, status: 250 }); return; }
        if (steps[i].send) socket.write(steps[i].send + "\r\n");
      }
    });
  });
}

export async function sendMemberOtpEmail(args: {
  to: string;
  code: string;
  idempotencyKey: string;
}): Promise<{ ok: boolean; status?: number; reason?: string }> {
  if (memberEmailConfigMissing().length) return { ok: false, reason: "email_not_configured" };
  if (env("RESEND_API_KEY").length < 10) return sendViaGmailSmtp(args.to, args.code);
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
        from: fromAddress(),
        to: [args.to],
        subject: buildOtpMessage(args.to, args.code).subject,
        text: buildOtpMessage(args.to, args.code).text,
        html: buildOtpMessage(args.to, args.code).html,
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
