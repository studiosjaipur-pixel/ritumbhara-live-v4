// Talks to the Hostex booking engine directly, so our own date/guest form can send guests straight to
// Hostex checkout with everything filled in (no second calendar, no WhatsApp step).
// The host ID and widget host come from HOSTEX_WIDGET_ID in components/HostexWidget.tsx (base64 JSON).
// The checkout link format and the quote API are the ones Hostex's own booking widget uses.

export const HOSTEX_HOST_ID = "105872";
export const HOSTEX_WIDGET_HOST = "https://w.hostexbooking.site";

export interface HostexQuote {
  available: boolean;
  ratePlanId?: number;
  totalStr?: string; // e.g. "3,050" (INR)
  averageStr?: string; // per night
  maxGuests?: number;
}

// Live price and availability for one listing. Hostex returns no rate plans when the dates are not bookable.
export async function fetchHostexQuote(
  listingId: string,
  checkIn: string,
  checkOut: string,
  adults: number,
  signal?: AbortSignal
): Promise<HostexQuote> {
  const params = new URLSearchParams({
    host_id: HOSTEX_HOST_ID,
    check_in: checkIn,
    check_out: checkOut,
    number_of_adult: String(adults),
    number_of_child: "0",
    number_of_infant: "0",
    number_of_pet: "0",
    language: "en",
  });
  const res = await fetch(HOSTEX_WIDGET_HOST + "/api/guest/listing/" + encodeURIComponent(listingId) + "?" + params.toString(), { signal });
  if (!res.ok) throw new Error("Hostex " + res.status);
  const json = await res.json();
  if (!json || json.error_code !== 0 || !json.data) throw new Error("Hostex error");
  const rates: { id: number; is_standard?: number; total_str?: string; average_str?: string }[] = json.data.rates || [];
  const rate = rates.find(function (r) { return r.is_standard === 1; }) || rates[0];
  if (!rate) return { available: false, maxGuests: json.data.max_number_of_guests };
  return {
    available: true,
    ratePlanId: rate.id,
    totalStr: rate.total_str,
    averageStr: rate.average_str,
    maxGuests: json.data.max_number_of_guests,
  };
}

function base64UrlJson(value: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// Hostex checkout page for one listing, with dates, guests and rate plan pre-filled.
export function hostexCheckoutUrl(listingId: string, ratePlanId: number, checkIn: string, checkOut: string, adults: number): string {
  const origin = typeof window !== "undefined" ? encodeURIComponent(window.location.href) : "";
  const query = {
    check_in: checkIn,
    check_out: checkOut,
    listing_id: listingId,
    rate_plan_id: ratePlanId,
    host_id: HOSTEX_HOST_ID,
    site_type: 1,
    lang: "en",
    adults: adults,
    children: 0,
    infants: 0,
    pets: 0,
    origin: origin,
  };
  return HOSTEX_WIDGET_HOST + "/redirect/" + base64UrlJson({ redirect_path: "/book/" + listingId, query: query });
}

// Our /book page (Hostex search results) for the given dates and guests, across all stays.
export function hostexSearchPath(checkIn: string, checkOut: string, adults: number): string {
  const params = new URLSearchParams({ check_in: checkIn, check_out: checkOut, adults: String(adults) });
  return "/book?" + params.toString();
}

// Formats a whole-rupee amount the Indian way, e.g. 1525 -> "1,525".
export function formatINR(rupees: number): string {
  return Math.round(rupees).toLocaleString("en-IN");
}

// The listing's base nightly price in rupees (Hostex stores paise). Cached per page load.
const baseCache: Record<string, Promise<number | null>> = {};
export function fetchHostexBasePrice(listingId: string): Promise<number | null> {
  if (!baseCache[listingId]) {
    baseCache[listingId] = fetch(HOSTEX_WIDGET_HOST + "/api/guest/listing/" + encodeURIComponent(listingId) + "?host_id=" + HOSTEX_HOST_ID + "&language=en")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { return j && j.error_code === 0 && j.data && j.data.base_price ? j.data.base_price / 100 : null; })
      .catch(function () { delete baseCache[listingId]; return null; });
  }
  return baseCache[listingId];
}

// Nights that are already taken (a booked date means the night starting that date is not free).
export async function fetchHostexBookedDates(listingId: string, start: string, end: string, signal?: AbortSignal): Promise<string[]> {
  const params = new URLSearchParams({ host_id: HOSTEX_HOST_ID, listing_id: listingId, start_date: start, end_date: end });
  const res = await fetch(HOSTEX_WIDGET_HOST + "/api/guest/listing/calendar?" + params.toString(), { signal });
  if (!res.ok) throw new Error("Hostex " + res.status);
  const json = await res.json();
  if (!json || json.error_code !== 0 || !Array.isArray(json.data)) throw new Error("Hostex error");
  return json.data.filter(function (d: { status: number }) { return d.status === 0; }).map(function (d: { date: string }) { return d.date; });
}
