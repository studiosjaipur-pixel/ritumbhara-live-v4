# Ritumbhara agent interoperability

So other agents can talk to ritumbhara.com and its booking agent.

## Discovery
- `/.well-known/agent-card.json` (alias `/.well-known/agent.json`): A2A-style agent card with skills, interfaces, booking terms and destinations.
- `/llms.txt` and `/llms-full.txt`: assistant reference, now with an Agent access section.
- `/agent-api`: human and agent readable docs page.
- Structured data in the root layout links the agent card and llms.txt as alternate representations, and the WebSite schema carries a SearchAction to /book.

## REST (read-only, CORS open, rate limited per IP)
- `GET|POST /api/agent/availability` — destination, checkIn, checkOut, guests, optional purpose, budgetPerNight, preferences, limit. Live Hostex totals plus absolute stayUrl and secure checkoutUrl per result. 20/min/IP, `X-RateLimit-*` and `Retry-After` headers.
- `GET /api/agent/stays?destination=` — public stay catalogue, no prices. 60/min/IP.

## MCP-style tools
- `POST /api/mcp` — JSON-RPC 2.0 streamable HTTP. `initialize`, `ping`, `tools/list`, `tools/call`, notifications accepted with 202.
- Tools: `search_availability`, `list_stays`, `get_stay`, `booking_handoff` (re-checks one stay live and returns its secure checkout URL, or honest unavailable plus alternatives).
- 20/min/IP.

## Safety
- Shared logic in `lib/booking-search.ts`, also used by the website booking agent widget, so prices and ranking cannot drift.
- No endpoint creates a reservation, takes payment, or accepts card details or guest personal data. Booking finishes on the existing secure checkout (PayU when enabled, otherwise Hostex), where price is re-checked.
- Input validated: destination allowlist, date format, no past check-in, 1-60 nights, 1-20 guests, preference and purpose allowlists, limit capped at 10.
