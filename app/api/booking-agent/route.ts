// Booking agent search: live availability and total price for a destination, dates and guests.
//
// Safety: this route only reads Hostex quotes. It never takes payment, card details or guest
// personal data. Booking itself happens on the existing secure checkout: our PayU checkout when
// NEXT_PUBLIC_PAYU_ENABLED is on (price re-checked server side in lib/checkout.ts), otherwise the
// Hostex checkout page with dates, guests and rate plan pre-filled, exactly like /book.
import { NextRequest, NextResponse } from "next/server";
import { publicProperties } from "@/config/properties.config";
import { destinations } from "@/config/destinations.config";
import { fetchHostexQuote, hostexCheckoutUrl } from "@/lib/hostex";
import { payuEnabled, nightsBetween } from "@/lib/checkout";

export const dynamic = "force-dynamic";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

// Best-effort per-instance rate limit so the widget cannot be used to hammer Hostex.
const hits = new Map<string, { count: number; resetAt: number }>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.resetAt < now) {
    hits.set(ip, { count: 1, resetAt: now + 60000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 20;
}

function todayIST(): string {
  return new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
}

function fail(message: string, status: number) {
  return NextResponse.json({ ok: false, message: message }, { status: status });
}

export async function POST(req: NextRequest) {
  const ip = (req.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
  if (rateLimited(ip)) return fail("Too many searches just now. Please wait a minute, or ask us on WhatsApp.", 429);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return fail("Please choose your destination, dates and guests again.", 400);
  }

  const destination = typeof body.destination === "string" ? body.destination : "";
  const checkIn = typeof body.checkIn === "string" ? body.checkIn : "";
  const checkOut = typeof body.checkOut === "string" ? body.checkOut : "";
  const guests = Number(body.guests);
  // Conversational preferences. Name is never sent here; it stays in the widget for the
  // greeting and WhatsApp fallback only. Budget is per night in rupees, 0 means flexible.
  const purposes = ["leisure", "work", "family", "wedding", "hospital", "long-stay"];
  const purpose = typeof body.purpose === "string" && purposes.indexOf(body.purpose) >= 0 ? body.purpose : "";
  const budgetPerNight = Math.max(0, Math.min(100000, Number(body.budgetPerNight) || 0));
  const prefKeywords: Record<string, string[]> = {
    workspace: ["workspace", "work desk", "desk"],
    kitchen: ["kitchen"],
    pool: ["pool"],
    balcony: ["balcony", "terrace", "patio"],
    parking: ["parking"],
    wifi: ["wi-fi", "wifi", "internet"],
    "king-bed": ["king bed"],
    pets: ["pets allowed"],
  };
  const preferences = Array.isArray(body.preferences)
    ? body.preferences.filter(function (x): x is string { return typeof x === "string" && x in prefKeywords; }).slice(0, 6)
    : [];
  const purposeKeywords: Record<string, string[]> = {
    work: ["workspace", "wi-fi", "wifi", "desk"],
    family: ["kitchen", "washing machine", "dining"],
    wedding: ["dining", "garden", "terrace"],
    hospital: ["kitchenette", "kitchen", "lift", "elevator"],
    "long-stay": ["kitchen", "washing machine", "washer", "workspace"],
    leisure: ["pool", "balcony", "garden", "view"],
  };

  if (destination && !destinations.some(function (d) { return d.slug === destination; })) {
    return fail("Please choose Jaipur, Alwar or Sariska.", 400);
  }
  if (!DATE.test(checkIn) || !DATE.test(checkOut)) return fail("Please pick your check in and check out dates.", 400);
  const nights = nightsBetween(checkIn, checkOut);
  if (checkIn < todayIST()) return fail("Check in cannot be in the past.", 400);
  if (nights < 1 || nights > 60) return fail("Please choose a stay between 1 and 60 nights.", 400);
  if (!Number.isInteger(guests) || guests < 1 || guests > 20) return fail("Please choose between 1 and 20 guests.", 400);

  const candidates = publicProperties.filter(function (p) {
    return !!p.hostexListingId
      && (!destination || p.destinationSlug === destination)
      && (p.maxGuests === undefined || p.maxGuests >= guests);
  });

  const payu = payuEnabled();
  const checked = await Promise.all(candidates.map(async function (p) {
    const listingId = p.hostexListingId as string;
    try {
      const q = await fetchHostexQuote(listingId, checkIn, checkOut, guests);
      if (!q.available || !q.ratePlanId || !q.totalStr) return null;
      const total = Number(String(q.totalStr).replace(/[^0-9.]/g, ""));
      if (!(total > 0)) return null;
      const dest = destinations.find(function (d) { return d.slug === p.destinationSlug; });
      const perNight = total / nights;
      const amenityText = (p.amenities || []).join(" | ").toLowerCase() + " " + (p.description || "").toLowerCase();
      const matched = preferences.filter(function (pref) {
        return prefKeywords[pref].some(function (k) { return amenityText.indexOf(k) >= 0; });
      });
      const purposeHit = purpose
        ? (purposeKeywords[purpose] || []).some(function (k) { return amenityText.indexOf(k) >= 0; })
        : false;
      const withinBudget = budgetPerNight > 0 ? perNight <= budgetPerNight : null;
      let score = matched.length * 30 + (purposeHit ? 15 : 0) + (p.featured ? 2 : 0) - perNight / 500;
      if (withinBudget === true) score += 40;
      if (withinBudget === false) score -= Math.min(40, Math.round(((perNight - budgetPerNight) / budgetPerNight) * 100));
      const reasons: string[] = [];
      if (withinBudget === true) reasons.push("Within your budget");
      if (matched.length) reasons.push("Has " + matched.map(function (m) { return m.replace("-", " "); }).join(", "));
      if (purposeHit && purpose) reasons.push("Good for " + purpose.replace("-", " "));
      if (p.maxGuests && p.maxGuests >= guests + 2) reasons.push("Room to spread out, sleeps " + p.maxGuests);
      return {
        score: score,
        withinBudget: withinBudget,
        matchedPreferences: matched,
        reasons: reasons.slice(0, 3),
        slug: p.slug,
        name: p.name,
        type: p.propertyType,
        destination: dest ? dest.name : p.destinationSlug,
        maxGuests: p.maxGuests || null,
        total: total,
        totalStr: q.totalStr,
        averageStr: q.averageStr || null,
        nights: nights,
        stayUrl: "/properties/" + p.slug,
        checkoutUrl: payu
          ? "/checkout?" + new URLSearchParams({ stay: p.slug, in: checkIn, out: checkOut, g: String(guests) }).toString()
          : hostexCheckoutUrl(listingId, q.ratePlanId, checkIn, checkOut, guests),
        checkoutKind: payu ? "payu" : "hostex",
      };
    } catch {
      return null;
    }
  }));

  const available = checked.filter(function (r): r is NonNullable<typeof r> { return r !== null; });
  // Recommend by fit first (budget, preferences, purpose), price as tiebreak. When a budget
  // is set and something fits it, only show fits; otherwise show closest options honestly.
  const inBudget = budgetPerNight > 0 ? available.filter(function (r) { return r.withinBudget; }) : [];
  const pool = inBudget.length ? inBudget : available;
  const results = pool
    .sort(function (a, b) { return b.score - a.score || a.total - b.total; })
    .slice(0, 5)
    .map(function (r, i) { return Object.assign({}, r, { recommended: i === 0 }); });

  return NextResponse.json({
    ok: true,
    destination: destination,
    checkIn: checkIn,
    checkOut: checkOut,
    guests: guests,
    nights: nights,
    checkedCount: candidates.length,
    availableCount: available.length,
    purpose: purpose,
    budgetPerNight: budgetPerNight,
    preferences: preferences,
    results: results,
  });
}
