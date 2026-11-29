// Hostex Open API (server only): finds the Hostex property for a booking-site listing and creates the
// paid direct booking, which blocks the dates on every channel. Env vars (Vercel):
//   HOSTEX_API_TOKEN               - Hostex > Settings > API (required)
//   HOSTEX_CUSTOM_CHANNEL_ID       - optional; else a custom channel named like "website"/"direct", else the first
//   HOSTEX_INCOME_METHOD_ID        - optional; else an income method named like "payu"/"online", else the first
//   HOSTEX_PROPERTY_MAP            - optional JSON {"<listingId>": <propertyId>} if automatic matching fails
const BASE = "https://api.hostex.io/v3";

async function api(path: string, init?: RequestInit) {
  const token = process.env.HOSTEX_API_TOKEN;
  if (!token) throw new Error("HOSTEX_API_TOKEN is not set");
  const res = await fetch(BASE + path, {
    ...init,
    headers: { "Hostex-Access-Token": token, "Content-Type": "application/json", ...(init && init.headers) },
    cache: "no-store",
  });
  const j = await res.json().catch(function () { return null; });
  if (!j || j.error_code !== 200) throw new Error("Hostex API " + path + ": " + (j ? j.error_code + " " + j.error_msg : "HTTP " + res.status));
  return j.data;
}

export function hostexApiReady(): boolean {
  return !!process.env.HOSTEX_API_TOKEN;
}

export async function findPropertyId(listingId: string): Promise<number> {
  try {
    const map = JSON.parse(process.env.HOSTEX_PROPERTY_MAP || "{}");
    if (map[listingId]) return Number(map[listingId]);
  } catch { /* ignore bad JSON */ }
  for (let offset = 0; offset < 500; offset += 100) {
    const d = await api("/properties?limit=100&offset=" + offset);
    const props: { id: number; channels?: { channel_type: string; listing_id: string }[] }[] = d.properties || [];
    const hit = props.find(function (p) {
      return (p.channels || []).some(function (c) {
        return (c.channel_type === "booking_site" || c.channel_type === "hostex_direct") && String(c.listing_id).split(/[^0-9]/).indexOf(String(listingId)) !== -1;
      });
    }) || props.find(function (p) { return String(p.id) === String(listingId); });
    if (hit) return hit.id;
    if (props.length < 100) break;
  }
  throw new Error("No Hostex property found for booking-site listing " + listingId + " (set HOSTEX_PROPERTY_MAP)");
}

async function pickId(path: string, key: string, envId: string | undefined, pattern: RegExp): Promise<number> {
  if (envId) return Number(envId);
  const d = await api(path);
  const list: { id: number; name: string }[] = d[key] || [];
  const hit = list.find(function (x) { return pattern.test(x.name || ""); }) || list[0];
  if (!hit) throw new Error("Hostex has no " + key + " set up");
  return hit.id;
}

export interface DirectBooking {
  txnid: string; // also our channel_id, so a retry never creates a second booking
  listingId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  name: string;
  email: string;
  phone: string;
  amount: number;
  remarks: string;
}

export async function createPaidReservation(b: DirectBooking): Promise<{ code: string; status: string }> {
  const propertyId = await findPropertyId(b.listingId);
  const channelId = await pickId("/custom_channels", "custom_channels", process.env.HOSTEX_CUSTOM_CHANNEL_ID, /website|direct|ritumbhara/i);
  const incomeId = await pickId("/income_methods", "income_methods", process.env.HOSTEX_INCOME_METHOD_ID, /payu|online|gateway/i);
  const d = await api("/reservations", {
    method: "POST",
    body: JSON.stringify({
      property_id: propertyId,
      custom_channel_id: channelId,
      check_in_date: b.checkIn,
      check_out_date: b.checkOut,
      guest_name: b.name,
      currency: "INR",
      rate_amount: b.amount,
      commission_amount: 0,
      received_amount: b.amount,
      income_method_id: incomeId,
      number_of_guests: b.guests,
      email: b.email,
      mobile: b.phone,
      remarks: b.remarks,
      channel_id: b.txnid,
    }),
  });
  return { code: d.reservation.reservation_code, status: d.reservation.status };
}
