// Upstash REST URL normalisation: env values pasted as redis:// strings,
// bare hosts or quoted https URLs must still reach the REST endpoint.
// Run: node --import ./tests/helpers/register-ts.mjs --test tests/member/upstash-url.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";

const { normalizeUpstashRestUrl, normalizeUpstashToken, createUpstashClient } = await import("../../lib/whatsapp-bot/upstash.ts");

test("normalise: https, http, redis, bare host and quoted values", () => {
  assert.equal(normalizeUpstashRestUrl("https://eu1-example-12345.upstash.io"), "https://eu1-example-12345.upstash.io");
  assert.equal(normalizeUpstashRestUrl("https://eu1-example-12345.upstash.io/"), "https://eu1-example-12345.upstash.io");
  assert.equal(normalizeUpstashRestUrl("http://eu1-example-12345.upstash.io"), "https://eu1-example-12345.upstash.io");
  assert.equal(normalizeUpstashRestUrl("rediss://default:secret@eu1-example-12345.upstash.io:6379"), "https://eu1-example-12345.upstash.io");
  assert.equal(normalizeUpstashRestUrl("eu1-example-12345.upstash.io"), "https://eu1-example-12345.upstash.io");
  assert.equal(normalizeUpstashRestUrl('"https://eu1-example-12345.upstash.io"'), "https://eu1-example-12345.upstash.io");
  assert.equal(normalizeUpstashRestUrl(""), "");
  assert.equal(normalizeUpstashRestUrl("not a url"), "");
});

test("client: posts to the normalised origin and reports cause codes", async () => {
  let seenUrl = "";
  const ok = createUpstashClient({
    url: "rediss://default:secret@eu1-example-12345.upstash.io:6379",
    token: "fake",
    fetchImpl: async (url) => {
      seenUrl = String(url);
      return new Response(JSON.stringify({ result: "PONG" }), { status: 200 });
    },
  });
  assert.equal(await ok.command(["PING"]), "PONG");
  assert.equal(seenUrl, "https://eu1-example-12345.upstash.io");

  const down = createUpstashClient({
    url: "https://eu1-example-12345.upstash.io",
    token: "fake",
    fetchImpl: async () => {
      const err = new TypeError("fetch failed");
      err.cause = { code: "ENOTFOUND" };
      throw err;
    },
  });
  await assert.rejects(() => down.command(["PING"]), /Redis unavailable: network_ENOTFOUND/);
});

test("token: quotes, Bearer prefix and whitespace are stripped; 401 hint is sanitised", async () => {
  assert.equal(normalizeUpstashToken("  abc123\n"), "abc123");
  assert.equal(normalizeUpstashToken('"abc123"'), "abc123");
  assert.equal(normalizeUpstashToken("Bearer abc123"), "abc123");
  let seenAuth = "";
  const client = createUpstashClient({
    url: "https://eu1-example-12345.upstash.io",
    token: " Bearer abc123 ",
    fetchImpl: async (url, init) => {
      seenAuth = init.headers.Authorization;
      return new Response(JSON.stringify({ error: "Readonly token is not allowed" }), { status: 401 });
    },
  });
  await assert.rejects(() => client.command(["INCR", "k"]), /Redis unavailable: http_401_readonly/);
  assert.equal(seenAuth, "Bearer abc123");
});
