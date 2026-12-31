// Registers Ritumbhara public read-only operations with the agent runtime.
// Only names in agent-manifest.json actions.agentTools become website_* tools.
// No action creates a reservation, takes payment, or accepts personal data.
// booking_handoff is marked irreversible so the browser asks first; it only
// returns a secure checkout link where the guest books and pays.

const API_BASE = "https://www.ritumbhara.com";

export const destinationField = {
  type: "string",
  enum: ["jaipur", "alwar", "sariska"],
  description: "Destination: jaipur, alwar or sariska.",
};
export const dateField = (label) => ({
  type: "string",
  format: "date",
  description: label + " date, YYYY-MM-DD.",
});
export const guestsField = {
  type: "integer",
  minimum: 1,
  maximum: 30,
  description: "Number of guests.",
};
export const staySchema = {
  type: "object",
  additionalProperties: false,
  required: ["destination", "checkIn", "checkOut", "guests"],
  properties: {
    destination: destinationField,
    checkIn: dateField("Check-in"),
    checkOut: dateField("Check-out"),
    guests: guestsField,
  },
};

async function getJson(path) {
  const response = await fetch(API_BASE + path, { headers: { Accept: "application/json" } });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    return { ok: false, reason: (data && data.message) || "Ritumbhara availability could not be read just now. Please try again." };
  }
  return data;
}

export async function listStays(args = {}) {
  const q = args.destination ? "?destination=" + encodeURIComponent(args.destination) : "";
  const data = await getJson("/api/agent/stays" + q);
  if (data.ok === false) return data;
  return { ok: true, count: data.count, stays: data.stays, note: data.note };
}

export async function searchAvailability(args) {
  const q = new URLSearchParams({
    destination: args.destination,
    checkIn: args.checkIn,
    checkOut: args.checkOut,
    guests: String(args.guests),
    limit: "5",
  });
  const data = await getJson("/api/agent/availability?" + q.toString());
  if (data.ok === false) return { ok: false, reason: data.message || data.reason || "No availability could be read for those details." };
  return data;
}

export async function bookingHandoff(args) {
  const data = await searchAvailability(args);
  if (data.ok === false) return data;
  const first = (data.results || [])[0];
  if (!first) {
    return { ok: false, reason: "Nothing is available for those dates and guests. Try other dates." };
  }
  return {
    ok: true,
    stay: first,
    checkoutUrl: first.checkoutUrl,
    note: "Open checkoutUrl to book and pay securely. Price is rechecked at checkout. No reservation has been created yet.",
  };
}

export function actionDefinitions() {
  return [
    {
      name: "list_stays",
      description: "List Ritumbhara stays, optionally in one destination. Call before answering what stays exist. Returns public catalogue facts only, no live price. Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: { destination: destinationField },
      },
      execute: listStays,
    },
    {
      name: "search_availability",
      description: "Check live availability and total price for exact destination, check-in, check-out and guest count. Call before quoting any price or availability. Returns live totals and checkout links. Changes nothing.",
      effect: "read",
      inputSchema: staySchema,
      execute: searchAvailability,
    },
    {
      name: "booking_handoff",
      description: "Get the secure checkout link for the best available stay for exact destination, dates and guests. The browser asks the visitor to confirm first. Creates no reservation and takes no payment; the guest books and pays at checkout.",
      effect: "irreversible",
      inputSchema: staySchema,
      execute: bookingHandoff,
    },
  ];
}

export function registerActions(actions) {
  for (const definition of actionDefinitions()) actions.register(definition);
}
