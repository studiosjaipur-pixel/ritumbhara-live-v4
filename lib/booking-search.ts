// Shared read-only stay search used by the website booking agent widget, the public
// agent availability API and the MCP-style tools endpoint. It only reads Hostex quotes.
// It never takes payment, card details or guest personal data. Booking happens on the
// existing secure checkout (PayU when enabled, otherwise Hostex), price re-checked there.
import { publicProperties } from "@/config/properties.config";
import { destinations } from "@/config/destinations.config";
import { fetchHostexQuote, hostexCheckoutUrl } from "@/lib/hostex";
import { payuEnabled, nightsBetween } from "@/lib/checkout";

const DATE = /^\d{4}-\d{2}-\d{2}$/;
export const SEARCH_PURPOSES = ["leisure", "work", "family", "wedding", "hospital", "long-stay"];
export const SEARCH_PREFERENCES = ["workspace", "kitchen", "pool", "balcony", "parking", "wifi", "king-bed", "pets"];

export interface StaySearchInput {
  destination?: unknown;
  checkIn?: unknown;
  checkOut?: unknown;
  guests?: unknown;
  purpose?: unknown;
  budgetPerNight?: unknown;
  preferences?: unknown;
  limit?: unknown;
}

export type StaySearchResult =
  | { ok: false; status: number; message: string }
  | {
      ok: true;
      destination: string;
      checkIn: string;
      checkOut: string;
      guests: number;
      nights: number;
      checkedCount: number;
      availableCount: number;
      purpose: string;
      budgetPerNight: number;
      preferences: string[];
      results: Array<Record<string, unknown>>;
    };

function todayIST(): string {
  return new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
}

export async function searchStays(body: StaySearchInput): Promise<StaySearchResult> {
  const destination = typeof body.destination === "string" ? body.destination.toLowerCase() : "";
  const checkIn = typeof body.checkIn === "string" ? body.checkIn : "";
  const checkOut = typeof body.checkOut === "string" ? body.checkOut : "";
  const guests = Number(body.guests);
  const purpose = typeof body.purpose === "string" && SEARCH_PURPOSES.indexOf(body.purpose) >= 0 ? body.purpose : "";
  const budgetPerNight = Math.max(0, Math.min(100000, Number(body.budgetPerNight) || 0));
  const limit = Math.max(1, Math.min(10, Number(body.limit) || 5));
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
    return { ok: false, status: 400, message: "Please choose Jaipur, Alwar or Sariska." };
  }
  if (!DATE.test(checkIn) || !DATE.test(checkOut)) return { ok: false, status: 400, message: "Please pick your check in and check out dates (YYYY-MM-DD)." };
  const nights = nightsBetween(checkIn, checkOut);
  if (checkIn < todayIST()) return { ok: false, status: 400, message: "Check in cannot be in the past." };
  if (nights < 1 || nights > 60) return { ok: false, status: 400, message: "Please choose a stay between 1 and 60 nights." };
  if (!Number.isInteger(guests) || guests < 1 || guests > 20) return { ok: false, status: 400, message: "Please choose between 1 and 20 guests." };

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
        destinationSlug: p.destinationSlug,
        maxGuests: p.maxGuests || null,
        currency: "INR",
        total: total,
        totalStr: q.totalStr,
        averageStr: q.averageStr || null,
        perNight: Math.round(perNight),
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
  const inBudget = budgetPerNight > 0 ? available.filter(function (r) { return r.withinBudget; }) : [];
  const pool = inBudget.length ? inBudget : available;
  const results = pool
    .sort(function (a, b) { return b.score - a.score || a.total - b.total; })
    .slice(0, limit)
    .map(function (r, i) { return Object.assign({}, r, { recommended: i === 0 }); });

  return {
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
    results: results as Array<Record<string, unknown>>,
  };
}
