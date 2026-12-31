// Shared server-side checks for website checkout: the stay, dates and live price always come from
// our config and Hostex, never from the browser.
import { properties, isPublicProperty, type Property } from "@/config/properties.config";
import { fetchHostexQuote } from "@/lib/hostex";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export interface CheckoutQuote {
  property: Property;
  listingId: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  nights: number;
  total: number; // INR
  totalStr: string;
}

function todayIST(): string {
  return new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
}

export function nightsBetween(a: string, b: string): number {
  return Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 86400000);
}

export async function quoteForCheckout(slug: string, checkIn: string, checkOut: string, adults: number): Promise<{ ok: true; quote: CheckoutQuote } | { ok: false; reason: string; retryable?: true }> {
  const property = properties.find(function (p) { return p.slug === slug; });
  if (property && !isPublicProperty(property)) return { ok: false, reason: "This stay is not offered for new bookings on our website." };
  if (!property || !property.hostexListingId) return { ok: false, reason: "This stay can't be booked online yet." };
  if (!DATE.test(checkIn) || !DATE.test(checkOut)) return { ok: false, reason: "Please choose your dates again." };
  const nights = nightsBetween(checkIn, checkOut);
  if (checkIn < todayIST() || nights < 1 || nights > 60) return { ok: false, reason: "Please choose valid dates." };
  const max = property.maxGuests || 10;
  if (!Number.isInteger(adults) || adults < 1 || adults > max) return { ok: false, reason: "This stay takes up to " + max + " guests." };
  let q;
  try {
    q = await fetchHostexQuote(property.hostexListingId, checkIn, checkOut, adults);
  } catch {
    return { ok: false, reason: "We couldn't load the live price. Please try again in a minute.", retryable: true };
  }
  if (!q.available) return { ok: false, reason: "Sorry, this stay is not available for these dates." };
  if (!q.totalStr) return { ok: false, reason: "We couldn't load the live price. Please try again in a minute.", retryable: true };
  const total = Number(String(q.totalStr).replace(/[^0-9.]/g, ""));
  if (!Number.isFinite(total) || !(total > 0)) return { ok: false, reason: "We couldn't load the live price. Please try again in a minute.", retryable: true };
  return { ok: true, quote: { property: property, listingId: property.hostexListingId, checkIn: checkIn, checkOut: checkOut, adults: adults, nights: nights, total: total, totalStr: q.totalStr } };
}

export function payuEnabled(): boolean {
  return process.env.NEXT_PUBLIC_PAYU_ENABLED === "1" || process.env.NEXT_PUBLIC_PAYU_ENABLED === "true";
}
