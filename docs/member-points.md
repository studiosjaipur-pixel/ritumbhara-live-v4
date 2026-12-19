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

## Switch on (Vercel Production env, then redeploy)

Already used by the site: `UPSTASH_REDIS_REST_URL`,
`UPSTASH_REDIS_REST_TOKEN`, `META_WA_ACCESS_TOKEN`, `META_WA_PHONE_NUMBER_ID`.

Add:

- `MEMBERS_ENABLED=true`
- `MEMBER_SESSION_SECRET=` a random secret of at least 32 characters
- `MEMBER_OTP_TEMPLATE_NAME=` approved Meta WhatsApp template name whose first
  body parameter `{{1}}` is the 6 digit code
- `MEMBER_OTP_TEMPLATE_LANG=en` if the template language is not English

Until all are set, `/member` shows a launching soon page, checkout shows no
points controls, and the existing PayU flow is unchanged.

## Before launch

1. Get the WhatsApp OTP template approved in Meta Business Manager.
2. Set the env vars above in Vercel Production and redeploy.
3. Log in at `/member` with a test number and confirm the code arrives.
4. Do the end to end test booking with real payment and refund. Confirm points
   appear, then redeem a small number on a second test booking and confirm the
   PayU amount, Hostex reservation remarks, and balance all match.
5. Refunds and cancellations do not yet reverse points automatically. Until a
   refund webhook or admin adjustment exists, reverse points manually in Redis
   for a refunded booking, using the transaction id in the member history.
