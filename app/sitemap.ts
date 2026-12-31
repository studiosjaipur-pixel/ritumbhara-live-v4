import { destinations } from "@/config/destinations.config";
import { publicProperties as properties } from "@/config/properties.config";
import { journalPosts } from "@/lib/journal-posts";

export default function sitemap() {
  const base = "https://www.ritumbhara.com";
  // A fixed, honest date instead of "now": a timestamp that changes on every build tells crawlers every page
  // changed every time, which makes them trust lastmod less. Bump this when site content genuinely changes.
  const now = new Date("2026-11-16");
  return [
    { url: base, lastModified: new Date("2026-12-31"), changeFrequency: "weekly", priority: 1 },
    { url: base + "/stay-audit", lastModified: new Date("2026-12-16"), changeFrequency: "monthly", priority: 0.7 },
    { url: base + "/about", lastModified: new Date("2026-12-31"), changeFrequency: "monthly", priority: 0.7 },
    { url: base + "/ai", lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: base + "/contact", lastModified: new Date("2026-12-31"), changeFrequency: "yearly", priority: 0.5 },
    { url: base + "/book", lastModified: new Date("2026-12-19"), changeFrequency: "weekly", priority: 0.8 },
    { url: base + "/member", lastModified: new Date("2026-12-19"), changeFrequency: "monthly", priority: 0.8 },
    { url: base + "/new-year-party", lastModified: new Date("2026-12-29"), changeFrequency: "daily", priority: 0.9 },
    { url: base + "/privacy-policy", lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: base + "/terms-of-stay", lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: base + "/experiences", lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: base + "/packages", lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: base + "/destinations", lastModified: new Date("2026-12-16"), changeFrequency: "weekly", priority: 0.9 },
    { url: base + "/journal", lastModified: new Date("2026-12-16"), changeFrequency: "weekly", priority: 0.7 },
    { url: base + "/journal/short-term-rental-demand-jagatpura", lastModified: new Date("2026-12-04"), changeFrequency: "monthly", priority: 0.6 },
    { url: base + "/serviced-apartments-jaipur", lastModified: new Date("2026-12-31"), changeFrequency: "monthly", priority: 0.8 },
    { url: base + "/stay-near-jecc-jaipur", lastModified: new Date("2026-12-16"), changeFrequency: "monthly", priority: 0.8 },
    { url: base + "/stay-near-bombay-hospital-jaipur", lastModified: new Date("2026-12-19"), changeFrequency: "monthly", priority: 0.8 },
    { url: base + "/wedding-guest-stays-jaipur", lastModified: new Date("2026-12-19"), changeFrequency: "monthly", priority: 0.8 },
    { url: base + "/studios-in-alwar", lastModified: new Date("2026-12-16"), changeFrequency: "monthly", priority: 0.8 },
    { url: base + "/stays-in-sariska", lastModified: new Date("2026-12-16"), changeFrequency: "monthly", priority: 0.8 },
    ...destinations.map(function (d) {
      return { url: base + "/destinations/" + d.slug, lastModified: now, changeFrequency: "weekly", priority: 0.8 };
    }),
    ...properties.map(function (p) {
      return { url: base + "/properties/" + p.slug, lastModified: now, changeFrequency: "weekly", priority: 0.85 };
    }),
    ...journalPosts.map(function (p) {
      const updatedAt = p.slug === "where-to-stay-near-sariska" || p.slug === "alwar-weekend-guide" ? "2026-12-11" : p.publishedAt;
      return { url: base + "/journal/" + p.slug, lastModified: updatedAt, changeFrequency: "monthly", priority: 0.6 };
    }),
  ];
}
