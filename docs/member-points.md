# Ritumbhara member points

Guest rule: earn 10% of the amount actually paid on a direct website booking
as points, after PayU payment is verified. 1 point = ₹1 off a future direct
booking. Example: ₹1,000 paid earns 100 points = ₹100 off next time. When
points are redeemed, new points are earned on the cash amount paid, so points
do not earn points.

## How it works

- Login at `/member` with the mobile number used for booking. A 6 digit code
  is sent on WhatsApp through an approved Meta template. No password.
- Guests who book before joining still earn. Points wait against their mobile
  number and are claimed only after that number passes OTP verification.
- At checkout a logged in member can redeem points. The server checks the
  live balance and reserves points atomically in Upstash Redis when payment
  starts, so the same points cannot be spent twice.
- Points are debited and new points credited only after the PayU return hash,
  PayU verify API, and our signed booking details all pass. Settlement is
  idempotent by transaction id.
- Verified payment failure releases the reservation. Abandoned reservations
  expire after 2 hours. At least ₹1 must still be paid online.
- Balances and history are server side only. The browser never sets a balance
  or discount amount.

## Switch on (exact steps)

Login cannot be switched on from code alone. It needs one approved Meta
template plus Vercel Production env. Until every item below is set and the
site is redeployed, `/member` shows launching soon, checkout shows no points
controls, and the existing PayU flow is unchanged. That fail-closed state is
intentional: never fake a balance or accept an unverified login.

### 1. Meta WhatsApp authentication template

In Meta Business Suite / WhatsApp Manager for the Ritumbhara WhatsApp
Business Account:

1. Open **WhatsApp Manager > Message templates > Create template**.
2. Category: **Authentication**. Button: **Copy code** (not one-tap or
   zero-tap; those need an Android app handshake).
3. Name: `ritumbhara_member_otp`. Language: English (`en`), or note the exact
   language code you choose for `MEMBER_OTP_TEMPLATE_LANG`.
4. Turn on the security recommendation. Set code expiry to **10 minutes**
   to match the server OTP lifetime.
5. Submit and wait until the template status is **Approved**. A utility or
   marketing template with the code in the body is not a substitute: Meta
   requires authentication templates for one-time passcodes, and this code
   sends the code in both the body and the copy-code button parameter.

The sending number also needs a permanent/system-user token with WhatsApp
messaging permission for that phone number ID. Do not paste the token into
chat, git, or this document.

### 2. Vercel Production environment

In Vercel: **ritumbhara project > Settings > Environment Variables >
Production**. Confirm these existing values are present (names only here):
`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`,
`META_WA_ACCESS_TOKEN`, `META_WA_PHONE_NUMBER_ID`.

Add:

- `MEMBERS_ENABLED=true`
- `MEMBER_SESSION_SECRET=` a fresh random value of at least 32 characters
  (for example generated locally with `openssl rand -hex 32`). Store it only
  in Vercel. Changing it later logs members out and invalidates pending OTPs.
- `MEMBER_OTP_TEMPLATE_NAME=ritumbhara_member_otp` (or the exact approved
  template name from step 1)
- `MEMBER_OTP_TEMPLATE_LANG=en` (or the exact approved language code)

Then redeploy Production. Env changes do not apply to an already-running
deployment.

### 3. Verify before announcing

1. Open `https://www.ritumbhara.com/api/member`. It must return
   `{"ready":true,"member":null}` before login. If `ready` is false, one of
   the env items above is missing or malformed in Production.
2. Log in at `/member` with a team mobile number. Confirm the WhatsApp code
   arrives, the copy-code button works, and login shows a balance.
3. If sending fails, check Vercel runtime logs for
   `[member] WhatsApp OTP send failed` with Meta status/code only. Common
   causes: template not approved, wrong template name/language, token lacks
   permission for the phone number ID, or the number is not on WhatsApp.
4. Do the test booking and redemption check under Before launch.

### Why there is no email OTP fallback yet

Points are earned against the booking mobile number, so an email code alone
must never claim them: anyone who knew a guest's number could bind their own
email and take the points. The repo also has no transactional email sender
for guest OTPs (Apps Script mail is for team/lead notifications). A safe
email option needs a separate design first: either bind an email only after
WhatsApp verification, or move the wallet identity to the booking email with
its own earn/redeem checks, plus a verified sending domain/provider in
Vercel env. Do not add email login as a shortcut around the Meta template.

## Before launch

1. Complete Switch on steps 1 and 2 above.
2. Verify `/api/member` returns ready true.
3. Log in at `/member` with a test number and confirm the code arrives.
4. Do the end to end test booking with real payment and refund. Confirm points
   appear, then redeem a small number on a second test booking and confirm the
   PayU amount, Hostex reservation remarks, and balance all match.
5. Refunds and cancellations do not yet reverse points automatically. Until a
   refund webhook or admin adjustment exists, reverse points manually in Redis
   for a refunded booking, using the transaction id in the member history.
