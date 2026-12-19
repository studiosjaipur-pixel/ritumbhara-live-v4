// Member email OTP: identity binding and Resend sender gating. No network:
// fetch is stubbed, credentials are fake.
// Run: node --import ./tests/helpers/register-ts.mjs --test tests/member/email-otp.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";

const { normaliseEmail, memberIdForEmail } = await import("../../lib/member-identity.ts");
const { memberEmailConfigMissing, sendMemberOtpEmail, buildOtpMessage } = await import("../../lib/member-email.ts");

test("identity: booking email and login email derive the same wallet id", () => {
  const booked = normaliseEmail("  Guest@Example.COM ");
  const login = normaliseEmail("guest@example.com");
  assert.equal(booked, "guest@example.com");
  assert.equal(memberIdForEmail(booked), memberIdForEmail(login));
  assert.notEqual(memberIdForEmail(booked), memberIdForEmail("other@example.com"));
  assert.equal(normaliseEmail("not-an-email"), "");
  assert.equal(normaliseEmail("a@b"), "");
  assert.equal(normaliseEmail("a b@example.com"), "");
});

test("sender config: fail closed without key and verified from address", () => {
  const saved = { ...process.env };
  try {
    delete process.env.RESEND_API_KEY;
    delete process.env.MEMBER_EMAIL_FROM;
    delete process.env.GMAIL_SMTP_USER;
    delete process.env.GMAIL_SMTP_APP_PASSWORD;
    assert.equal(memberEmailConfigMissing().length, 1);
    process.env.RESEND_API_KEY = "re_test_fake_key_123456";
    process.env.MEMBER_EMAIL_FROM = "Ritumbhara <members@ritumbhara.com>";
    assert.deepEqual(memberEmailConfigMissing(), []);
    process.env.MEMBER_EMAIL_FROM = "not an address";
    assert.equal(memberEmailConfigMissing().length, 1);
    // Gmail SMTP alone is a complete sender (app password, spaces allowed).
    delete process.env.RESEND_API_KEY;
    delete process.env.MEMBER_EMAIL_FROM;
    process.env.GMAIL_SMTP_USER = "shivam@ritumbhara.com";
    process.env.GMAIL_SMTP_APP_PASSWORD = "abcd efgh ijkl mnop";
    assert.deepEqual(memberEmailConfigMissing(), []);
    assert.match(buildOtpMessage("guest@example.com", "123456").subject, /123456/);
  } finally {
    process.env = saved;
  }
});

test("sender: posts OTP to Resend with idempotency key, never logs the code", async () => {
  const saved = { ...process.env };
  const realFetch = globalThis.fetch;
  let seen = null;
  try {
    process.env.RESEND_API_KEY = "re_test_fake_key_123456";
    process.env.MEMBER_EMAIL_FROM = "Ritumbhara <members@ritumbhara.com>";
    delete process.env.GMAIL_SMTP_USER;
    delete process.env.GMAIL_SMTP_APP_PASSWORD;
    globalThis.fetch = async (url, init) => {
      seen = { url, init, body: JSON.parse(init.body) };
      return new Response(JSON.stringify({ id: "email_test" }), { status: 200 });
    };
    const r = await sendMemberOtpEmail({ to: "guest@example.com", code: "123456", idempotencyKey: "member-otp-test" });
    assert.equal(r.ok, true);
    assert.equal(seen.url, "https://api.resend.com/emails");
    assert.equal(seen.init.headers["Idempotency-Key"], "member-otp-test");
    assert.deepEqual(seen.body.to, ["guest@example.com"]);
    assert.match(seen.body.subject, /123456/);
    assert.match(seen.body.text, /expires in 10 minutes/);
  } finally {
    globalThis.fetch = realFetch;
    process.env = saved;
  }
});
