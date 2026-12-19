import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Agent API: live stay availability for AI assistants",
  description:
    "Other agents can search Ritumbhara stays in Jaipur, Alwar and Sariska through a read-only availability API and MCP-style tools, then hand guests to secure checkout.",
  alternates: { canonical: "/agent-api" },
};

const code = { background: "#1c1917", color: "#f5f0e8", padding: "16px", borderRadius: "12px", overflowX: "auto" as const, fontSize: "13px", lineHeight: 1.6 };

export default function AgentApiPage() {
  return React.createElement(
    "main",
    { className: "mx-auto max-w-3xl px-5 py-16" },
    React.createElement("h1", { className: "font-display text-4xl mb-4" }, "Ritumbhara Agent API"),
    React.createElement(
      "p",
      { className: "mb-6" },
      "AI assistants and travel agents can talk to Ritumbhara directly. Search live availability and prices for serviced studios, apartments and villas in Jaipur, Alwar and Sariska, then send the guest to the secure checkout link in each result to book and pay. Every endpoint is read-only: nothing here takes payment, card details or guest personal data."
    ),
    React.createElement("h2", { className: "font-display text-2xl mt-10 mb-3" }, "Discovery"),
    React.createElement(
      "ul",
      { className: "list-disc pl-6 space-y-1" },
      React.createElement("li", null, "Agent card: ", React.createElement("a", { href: "/.well-known/agent-card.json", className: "underline" }, "/.well-known/agent-card.json")),
      React.createElement("li", null, "Assistant reference: ", React.createElement("a", { href: "/llms.txt", className: "underline" }, "/llms.txt"), " and ", React.createElement("a", { href: "/llms-full.txt", className: "underline" }, "/llms-full.txt")),
      React.createElement("li", null, "Stay catalogue: ", React.createElement("a", { href: "/api/agent/stays", className: "underline" }, "/api/agent/stays"))
    ),
    React.createElement("h2", { className: "font-display text-2xl mt-10 mb-3" }, "Availability API"),
    React.createElement("p", { className: "mb-3" }, "GET with query parameters, or POST the same fields as JSON. Dates are YYYY-MM-DD, stays of 1 to 60 nights, 1 to 20 guests. Optional: purpose, budgetPerNight in INR, preferences, limit up to 10."),
    React.createElement("pre", { style: code }, "GET https://www.ritumbhara.com/api/agent/availability\n  ?destination=jaipur&checkIn=2027-01-15&checkOut=2027-01-17&guests=2\n  &purpose=work&budgetPerNight=2500&preferences=workspace,wifi"),
    React.createElement("p", { className: "my-3" }, "Each result carries the live total, per-night price, why it was recommended, the stay page and a checkoutUrl. Send the guest to checkoutUrl to finish booking; the price is re-checked at checkout."),
    React.createElement("h2", { className: "font-display text-2xl mt-10 mb-3" }, "MCP-style tools"),
    React.createElement("p", { className: "mb-3" }, "POST JSON-RPC 2.0 to /api/mcp. Methods: initialize, ping, tools/list, tools/call. Tools: search_availability, list_stays, get_stay, booking_handoff."),
    React.createElement("pre", { style: code }, 'POST https://www.ritumbhara.com/api/mcp\n{\n  "jsonrpc": "2.0", "id": 1, "method": "tools/call",\n  "params": {\n    "name": "search_availability",\n    "arguments": { "destination": "jaipur", "checkIn": "2027-01-15",\n      "checkOut": "2027-01-17", "guests": 2 }\n  }\n}'),
    React.createElement("h2", { className: "font-display text-2xl mt-10 mb-3" }, "Rules for agents"),
    React.createElement(
      "ul",
      { className: "list-disc pl-6 space-y-1" },
      React.createElement("li", null, "Never collect card details or guest personal data. Payment happens only on the secure checkout linked from a result."),
      React.createElement("li", null, "Quote only the live totals returned here, with dates and guests. Prices change by date."),
      React.createElement("li", null, "Rate limits apply per IP: 20 searches a minute. Honour Retry-After."),
      React.createElement("li", null, "Direct booking terms: no OTA fees, instant confirmation, free cancellation up to 1 day before check in.")
    )
  );
}
