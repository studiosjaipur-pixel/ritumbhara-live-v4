// Agent interoperability surface for ritumbhara.com: discovery card, tool definitions,
// stay catalogue and shared rate limiting / CORS for the public agent endpoints.
// Everything here is read-only. No endpoint takes payment, card details or guest
// personal data; booking always finishes on the secure checkout a result links to.
import { publicProperties } from "@/config/properties.config";
import { destinations } from "@/config/destinations.config";
import { bookingEngine } from "@/config/booking.config";
import { SEARCH_PREFERENCES, SEARCH_PURPOSES } from "@/lib/booking-search";

export const AGENT_SITE = "https://www.ritumbhara.com";

export const AGENT_CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, MCP-Protocol-Version, Mcp-Session-Id",
  "Access-Control-Expose-Headers": "X-RateLimit-Limit, X-RateLimit-Remaining, Retry-After",
};

// Best-effort per-instance limiter, same approach as the booking widget route.
const buckets = new Map<string, { count: number; resetAt: number }>();
export function agentRateLimit(key: string, limitPerMinute: number): { limited: boolean; remaining: number; retryAfter: number } {
  const now = Date.now();
  const entry = buckets.get(key);
  if (!entry || entry.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + 60000 });
    return { limited: false, remaining: limitPerMinute - 1, retryAfter: 0 };
  }
  entry.count += 1;
  const limited = entry.count > limitPerMinute;
  return {
    limited: limited,
    remaining: Math.max(0, limitPerMinute - entry.count),
    retryAfter: limited ? Math.ceil((entry.resetAt - now) / 1000) : 0,
  };
}

export function clientIp(headers: Headers): string {
  return (headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
}

export function absoluteUrl(path: string): string {
  return path.startsWith("http") ? path : AGENT_SITE + path;
}

const availabilityInputSchema = {
  type: "object",
  properties: {
    destination: { type: "string", enum: ["jaipur", "alwar", "sariska", ""], description: "Destination slug, or empty for anywhere." },
    checkIn: { type: "string", format: "date", description: "Check-in date, YYYY-MM-DD." },
    checkOut: { type: "string", format: "date", description: "Check-out date, YYYY-MM-DD, 1 to 60 nights after check-in." },
    guests: { type: "integer", minimum: 1, maximum: 20, description: "Number of guests." },
    purpose: { type: "string", enum: SEARCH_PURPOSES, description: "Optional trip purpose used to rank stays." },
    budgetPerNight: { type: "number", minimum: 0, description: "Optional budget per night in INR. 0 or omitted means flexible." },
    preferences: {
      type: "array",
      items: { type: "string", enum: SEARCH_PREFERENCES },
      description: "Optional must-have preferences used to rank stays.",
    },
    limit: { type: "integer", minimum: 1, maximum: 10, description: "Maximum stays to return. Default 5." },
  },
  required: ["checkIn", "checkOut", "guests"],
  additionalProperties: false,
};

export const AGENT_TOOLS = [
  {
    name: "search_availability",
    description:
      "Search live Ritumbhara stay availability and total prices in Jaipur, Alwar and Sariska for dates and guests. Read-only. Each result carries a secure checkoutUrl where the guest completes booking and payment; never collect card details.",
    inputSchema: availabilityInputSchema,
  },
  {
    name: "list_stays",
    description: "List the public Ritumbhara stay catalogue: name, type, destination, max guests, amenities and stay page URL. No prices; use search_availability for live prices.",
    inputSchema: {
      type: "object",
      properties: {
        destination: { type: "string", enum: ["jaipur", "alwar", "sariska", ""], description: "Optional destination slug filter." },
      },
      additionalProperties: false,
    },
  },
  {
    name: "get_stay",
    description: "Get one stay from the catalogue by slug, as returned by list_stays or search_availability.",
    inputSchema: {
      type: "object",
      properties: { slug: { type: "string", description: "Stay slug, for example studio-616." } },
      required: ["slug"],
      additionalProperties: false,
    },
  },
  {
    name: "booking_handoff",
    description:
      "Re-check one stay live for dates and guests and return its secure checkout URL for the guest to book and pay. Read-only: this never creates a reservation or takes payment.",
    inputSchema: {
      type: "object",
      properties: {
        slug: { type: "string", description: "Stay slug." },
        checkIn: { type: "string", format: "date" },
        checkOut: { type: "string", format: "date" },
        guests: { type: "integer", minimum: 1, maximum: 20 },
      },
      required: ["slug", "checkIn", "checkOut", "guests"],
      additionalProperties: false,
    },
  },
];

export function stayCatalogue(destination?: string) {
  return publicProperties
    .filter(function (p) { return !destination || p.destinationSlug === destination; })
    .map(function (p) {
      const dest = destinations.find(function (d) { return d.slug === p.destinationSlug; });
      return {
        slug: p.slug,
        name: p.name,
        type: p.propertyType,
        destination: dest ? dest.name : p.destinationSlug,
        destinationSlug: p.destinationSlug,
        maxGuests: p.maxGuests || null,
        bedrooms: p.bedrooms || null,
        description: p.description,
        amenities: p.amenities,
        bookableOnline: !!p.hostexListingId,
        stayUrl: AGENT_SITE + "/properties/" + p.slug,
      };
    });
}

export function agentCard() {
  return {
    name: "Ritumbhara Booking Agent",
    description:
      "Read-only agent for Ritumbhara serviced studios, apartments and villas in Jaipur, Alwar and Sariska, Rajasthan, India. Search live availability and prices, browse the stay catalogue, and hand the guest to a secure checkout link to book. It never takes payment or card details.",
    url: AGENT_SITE + "/api/mcp",
    version: "1.0.0",
    provider: {
      organization: "Ritumbhara",
      url: AGENT_SITE,
      contact: { email: "shivam@ritumbhara.com", telephone: "+91-9503002629" },
    },
    documentationUrl: AGENT_SITE + "/agent-api",
    capabilities: { streaming: false, pushNotifications: false, stateTransitionHistory: false },
    defaultInputModes: ["text/plain", "application/json"],
    defaultOutputModes: ["application/json", "text/plain"],
    skills: AGENT_TOOLS.map(function (t) {
      return { id: t.name, name: t.name, description: t.description, tags: ["stays", "booking", "jaipur", "alwar", "sariska"] };
    }),
    interfaces: {
      mcp: {
        transport: "streamable-http",
        url: AGENT_SITE + "/api/mcp",
        note: "JSON-RPC 2.0. Methods: initialize, ping, tools/list, tools/call. Read-only tools only.",
      },
      rest: {
        availability: AGENT_SITE + "/api/agent/availability",
        stays: AGENT_SITE + "/api/agent/stays",
        note: "GET with query parameters or POST JSON. Rate limited per IP. CORS open for agent clients.",
      },
      llmsTxt: AGENT_SITE + "/llms.txt",
      llmsFullTxt: AGENT_SITE + "/llms-full.txt",
    },
    booking: {
      currency: bookingEngine.currency,
      checkIn: bookingEngine.checkIn,
      checkOut: bookingEngine.checkOut,
      cancellation: bookingEngine.cancellation,
      payment: "Guest pays only on the secure checkout linked from a search result. Agents must never collect card details or guest personal data.",
      directTerms: "No OTA fees, instant confirmation, free cancellation up to 1 day before check in on direct bookings.",
    },
    destinations: destinations
      .filter(function (d) { return d.status === "operational"; })
      .map(function (d) { return { slug: d.slug, name: d.name, state: d.state, url: AGENT_SITE + "/destinations/" + d.slug }; }),
  };
}
