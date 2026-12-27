import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { properties, isPublicProperty } from "../config/properties.config.ts";
import { quoteForCheckout } from "../lib/checkout.ts";

test("Studio 909 reflects the verified Hostex listing", () => {
  const studio = properties.find(p => p.slug === "studio-909");
  assert.ok(studio && isPublicProperty(studio));
  assert.equal(studio.hostexListingId, "124488");
  assert.equal(studio.maxGuests, 2);
  assert.ok(studio.amenities.includes("Kitchen"));
  assert.ok(studio.amenities.includes("Dedicated workspace"));
});
test("the Jaipur cooking facilities comparison links Studio 909", () => {
  const page = readFileSync(new URL("../app/serviced-apartments-jaipur/page.tsx", import.meta.url), "utf8");
  assert.match(page, /href: "\/properties\/studio-909"[^\n]*Studio 909[^\n]*Up to 2 guests · Kitchen listed/);
});
test("checkout blocks a three-person Studio 909 request before asking Hostex", async t => {
  const stub = t.mock.method(globalThis, "fetch", async () => { throw new Error("unexpected fetch"); });
  const result = await quoteForCheckout("studio-909", "2099-01-10", "2099-01-12", 3);
  assert.equal(result.ok, false);
  assert.match(result.reason, /up to 2 guests/);
  assert.equal(stub.mock.callCount(), 0);
});
