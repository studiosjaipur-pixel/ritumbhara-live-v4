// Guards for Journal posts. New posts are auto-published on a schedule (see content/JOURNAL_PLAYBOOK.md),
// so these checks must pass before a post can go live.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { journalPosts } from "../lib/journal-posts.ts";

const propertiesSrc = readFileSync(new URL("../config/properties.config.ts", import.meta.url), "utf8");
const journalSrc = readFileSync(new URL("../lib/journal-posts.ts", import.meta.url), "utf8");
const DESTINATIONS = ["jaipur", "alwar", "sariska", "agra"];

test("slugs are unique and URL-safe", () => {
  const seen = new Set();
  for (const p of journalPosts) {
    assert.match(p.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, p.slug);
    assert.ok(p.slug.length <= 70, p.slug + " slug too long");
    assert.ok(!seen.has(p.slug), "duplicate slug " + p.slug);
    seen.add(p.slug);
  }
});

test("titles are unique", () => {
  const titles = journalPosts.map((p) => p.title.toLowerCase());
  assert.equal(new Set(titles).size, titles.length);
});

test("required fields are present and sensible", () => {
  for (const p of journalPosts) {
    assert.ok(p.title && p.title.length <= 75, p.slug + ": title missing or too long");
    assert.ok(p.metaDescription && p.metaDescription.length >= 60 && p.metaDescription.length <= 170, p.slug + ": metaDescription length");
    assert.ok(p.excerpt && p.excerpt.length > 20, p.slug + ": excerpt");
    assert.ok(p.destinationTag, p.slug + ": destinationTag");
    assert.match(p.publishedAt, /^\d{4}-\d{2}-\d{2}$/, p.slug + ": publishedAt format");
    assert.ok(!isNaN(new Date(p.publishedAt).getTime()), p.slug + ": publishedAt valid");
    assert.ok(Number.isInteger(p.readingMinutes) && p.readingMinutes >= 1 && p.readingMinutes <= 20, p.slug + ": readingMinutes");
    assert.ok(Array.isArray(p.body) && p.body.length >= 3, p.slug + ": body too short");
  }
});

test("body blocks are well-formed plain text", () => {
  for (const p of journalPosts) {
    for (const b of p.body) {
      assert.ok(["paragraph", "heading", "list"].includes(b.type), p.slug + ": block type " + b.type);
      if (b.type === "list") {
        assert.ok(Array.isArray(b.items) && b.items.length > 0, p.slug + ": empty list");
        b.items.forEach((i) => assert.ok(typeof i === "string" && i.trim(), p.slug + ": empty list item"));
      } else {
        assert.ok(typeof b.text === "string" && b.text.trim(), p.slug + ": empty " + b.type);
        assert.ok(!/(^|\s)#{1,6}\s|\*\*/.test(b.text), p.slug + ": markdown inside text");
      }
    }
  }
});

test("hero images are verified site photos, not web images", () => {
  for (const p of journalPosts) {
    assert.ok(p.heroImage.startsWith("https://multimedia.hotel-spider.com/") || p.heroImage.startsWith("/"), p.slug + ": heroImage host");
    const known = propertiesSrc.includes(p.heroImage) || journalSrc.split(p.heroImage).length > 2 || p.heroImage.startsWith("/");
    assert.ok(known, p.slug + ": heroImage must reuse a photo already on the site");
  }
});

test("related links point inside the site", () => {
  for (const p of journalPosts) {
    p.relatedDestinationSlugs.forEach((d) => assert.ok(DESTINATIONS.includes(d), p.slug + ": unknown destination " + d));
    p.relatedLinks.forEach((l) => {
      assert.ok(l.href.startsWith("/"), p.slug + ": relatedLinks must be internal: " + l.href);
      assert.ok(l.label && l.label.trim(), p.slug + ": relatedLinks label");
    });
  }
});
