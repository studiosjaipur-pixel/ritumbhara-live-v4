import assert from "node:assert/strict";
import { test } from "node:test";
import { quoteForCheckout } from "../lib/checkout.ts";

const stay = "villa-65-sariska";
const checkIn = "2099-01-10";
const checkOut = "2099-01-12";
const guests = 6;
const request = () => quoteForCheckout(stay, checkIn, checkOut, guests);
function mockRate(t, rates) {
  return t.mock.method(globalThis, "fetch", async () => new Response(
    JSON.stringify({ error_code: 0, data: { rates, max_number_of_guests: 6 } }),
    { status: 200 }
  ));
}
test("no rate plans gives a date availability message, not a retry", async t => {
  mockRate(t, []);
  const result = await request();
  assert.equal(result.ok, false);
  assert.match(result.reason, /not available for these dates/);
  assert.equal(result.retryable, undefined);
});
test("rate plan without total is a retryable price error", async t => {
  mockRate(t, [{ id: 1, is_standard: 1 }]);
  const result = await request();
  assert.equal(result.ok, false);
  assert.match(result.reason, /live price/);
  assert.equal(result.retryable, true);
});
test("zero or invalid price stays blocked and retryable", async t => {
  for (const total_str of ["0", "N/A", "1.2.3"]) {
    const stub = mockRate(t, [{ id: 1, total_str }]);
    try {
      const result = await request();
      assert.equal(result.ok, false);
      assert.match(result.reason, /live price/);
      assert.equal(result.retryable, true);
    } finally {
      stub.mock.restore();
    }
  }
});
test("Hostex failure is retryable and never treated as unavailability", async t => {
  t.mock.method(globalThis, "fetch", async () => { throw new Error("test failure"); });
  const result = await request();
  assert.equal(result.ok, false);
  assert.equal(result.retryable, true);
  assert.match(result.reason, /live price/);
});
test("valid live price produces the original server-validated quote", async t => {
  mockRate(t, [{ id: 1, total_str: "15,000" }]);
  const result = await request();
  assert.equal(result.ok, true);
  assert.equal(result.quote.total, 15000);
  assert.equal(result.quote.totalStr, "15,000");
  assert.equal(result.quote.adults, 6);
  assert.equal(result.quote.nights, 2);
});
test("guest-limit violation still blocks before contacting Hostex", async t => {
  const stub = mockRate(t, []);
  const result = await quoteForCheckout(stay, checkIn, checkOut, 7);
  assert.equal(result.ok, false);
  assert.match(result.reason, /up to 6 guests/);
  assert.equal(stub.mock.callCount(), 0);
});
