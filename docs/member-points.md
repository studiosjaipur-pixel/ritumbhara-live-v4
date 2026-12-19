# Ritumbhara member points

Guest rule: earn 10% of the amount actually paid on a direct website booking
as points, after PayU payment is verified. 1 point = ₹1 off a future direct
booking. Example: ₹1,000 paid earns 100 points = ₹100 off next time. When
points are redeemed, new points are earned on the cash amount paid, so points
do not earn points.

## How it works

- Wallet identity is the **booking email address**. Login at `/member` with
  that email; a 6 digit code is sent by email (Resend, or Gmail SMTP with an app password). No password,
  no Meta/WhatsApp template.
- Anyone can join before booking: login creates the member dashboard with a
  0 point balance and empty history. Points appear after the first paid
  direct booking with the same email.
- Guests who book before joining still earn. Points wait against the hash of
  their booking email and are claimed only after that inbox passes OTP
  verification. Knowing a guest's mobile number cannot claim or spend them.
- At payment start the server signs the earn target (email hash) and mode
  into the PayU booking details: `m` for a logged in member with the same
  email, `p` for pending points to be claimed by email OTP later. The return
  step trusts that mode only when our signature covering it verifies.
- At checkout a logged in member can redeem points only when the checkout
  email matches their verified member email. The server checks the live
  balance and reserves points atomically in Upstash Redis when payment
  starts, so the same points cannot be spent twice.
- Points are debited and new points credited only after the PayU return hash,
  PayU verify API, and our signed booking details all pass. Settlement is
  idempotent by transaction id.
- Verified payment failure releases the reservation. Abandoned reservations
  expire after 2 hours. At least ₹1 must still be paid online.
- OTPs expire in 10 minutes, allow 5 tries, and are rate limited per email
  and per IP. Only the code hash is stored. Balances and history are server
  side only; the browser never sets a balance or discount amount.
- Member profiles store a masked email only. Redis keys use the email hash,
  never the raw address.

## Switch on (exact steps)

Checked 19 Dec 2026: Vercel Production for `ritumbhara-live-v4` has Upstash
Redis env, but **no email sender env** (no Resend/SMTP keys) and no member
env. Login therefore stays fail-closed until the steps below are done. Do
not switch on with an unverified sending domain: OTP mail will land in spam
or be rejected.

### 1a. Fastest: Gmail SMTP app password (no DNS)

For the mailbox that will send codes (e.g. `shivam@ritumbhara.com`, Google
Workspace): Google Account > Security > 2-Step Verification > App passwords,
create one named "Ritumbhara member OTP". Then set in Vercel Production
`GMAIL_SMTP_USER` and `GMAIL_SMTP_APP_PASSWORD` (step 2). Sending limits are
Gmail's daily limits, fine for OTP volume at launch. Move to Resend later
for deliverability at scale; code prefers Resend when both are set.

### 1b. Resend sending domain

1. Create/open the Resend account for Ritumbhara and add the domain
   `ritumbhara.com` (or a subdomain such as `mail.ritumbhara.com`).
2. Add the DNS records Resend shows (SPF/DKIM, and DMARC if not present) at
   the domain's DNS host and wait until Resend shows the domain **Verified**.
3. Create a Resend API key with sending permission. Do not paste it into
   chat, git, or this document.

### 2. Vercel Production environment

In Vercel: **ritumbhara-live-v4 > Settings > Environment Variables >
Production**. Confirm `UPSTASH_REDIS_REST_URL` and
`UPSTASH_REDIS_REST_TOKEN` are present (they were on 19 Dec 2026).

Add:

- `MEMBERS_ENABLED=true`
- `MEMBER_SESSION_SECRET=` a fresh random value of at least 32 characters
  (for example generated locally with `openssl rand -hex 32`). Store it only
  in Vercel. Changing it later logs members out and invalidates pending OTPs.
- Either `GMAIL_SMTP_USER=` + `GMAIL_SMTP_APP_PASSWORD=` from step 1a, or
  `RESEND_API_KEY=` + `MEMBER_EMAIL_FROM=Ritumbhara <members@ritumbhara.com>`
  from step 1b.

Then redeploy Production. Env changes do not apply to an already-running
deployment. No Meta WhatsApp token, phone number ID, or template is needed
for member login.

### 3. Verify before announcing

1. Open `https://www.ritumbhara.com/api/member`. It must return
   `{"ready":true,"member":null}` before login. If `ready` is false, one of
   the env items above is missing or malformed in Production.
2. Log in at `/member` with a team email. Confirm the code arrives quickly,
   is not in spam, and login shows a balance.
3. If sending fails, check Vercel runtime logs for
   `[member] email OTP send failed` with provider status/reason only. Common
   causes: domain not verified, from address not on the verified domain, or
   a revoked API key.
4. Do the test booking and redemption check under Before launch, using the
   same email at checkout and member login. Also test that a different
   checkout email cannot redeem the member's points.

## Before launch

1. Complete Switch on steps 1 and 2 above.
2. Verify `/api/member` returns ready true.
3. Log in at `/member` with a test email and confirm the code arrives.
4. Do the end to end test booking with real payment and refund. Confirm
   points appear after email login, then redeem a small number on a second
   test booking with the same email and confirm the PayU amount, Hostex
   reservation remarks, and balance all match.
5. Refunds and cancellations do not yet reverse points automatically. Until a
   refund webhook or admin adjustment exists, reverse points manually in Redis
   for a refunded booking, using the transaction id in the member history.
