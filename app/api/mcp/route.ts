// MCP-style tools endpoint (streamable HTTP, JSON-RPC 2.0) so other agents can talk to
// Ritumbhara directly. Read-only tools: search_availability, list_stays, get_stay,
// booking_handoff. No tool creates a reservation, takes payment or accepts personal
// data; booking_handoff returns the secure checkout URL for the guest to finish.
import { NextRequest, NextResponse } from "next/server";
import { searchStays } from "@/lib/booking-search";
import {
  AGENT_CORS_HEADERS,
  AGENT_TOOLS,
  absoluteUrl,
  agentRateLimit,
  clientIp,
  stayCatalogue,
} from "@/lib/agent-interop";
import { publicProperties } from "@/config/properties.config";

export const dynamic = "force-dynamic";

const LIMIT = 20;
const PROTOCOLS = ["2025-03-26", "2024-11-05"];

function rpcResult(id: unknown, result: unknown, remaining: number) {
  return NextResponse.json(
    { jsonrpc: "2.0", id: id === undefined ? null : id, result: result },
    { headers: Object.assign({}, AGENT_CORS_HEADERS, { "X-RateLimit-Limit": String(LIMIT), "X-RateLimit-Remaining": String(remaining), "Cache-Control": "no-store" }) }
  );
}

function rpcError(id: unknown, code: number, message: string, status: number, remaining: number, retryAfter?: number) {
  const headers: Record<string, string> = Object.assign({}, AGENT_CORS_HEADERS, {
    "X-RateLimit-Limit": String(LIMIT),
    "X-RateLimit-Remaining": String(remaining),
    "Cache-Control": "no-store",
  });
  if (retryAfter) headers["Retry-After"] = String(retryAfter);
  return NextResponse.json(
    { jsonrpc: "2.0", id: id === undefined ? null : id, error: { code: code, message: message } },
    { status: status, headers: headers }
  );
}

function toolText(payload: unknown, isError?: boolean) {
  return {
    content: [{ type: "text", text: JSON.stringify(payload) }],
    structuredContent: payload,
    isError: !!isError,
  };
}

async function callTool(name: string, args: Record<string, unknown>) {
  if (name === "list_stays") {
    const destination = typeof args.destination === "string" ? args.destination.toLowerCase() : "";
    const stays = stayCatalogue(destination || undefined);
    return toolText({ ok: true, count: stays.length, stays: stays });
  }
  if (name === "get_stay") {
    const slug = typeof args.slug === "string" ? args.slug : "";
    const stay = stayCatalogue().find(function (s) { return s.slug === slug; });
    if (!stay) return toolText({ ok: false, message: "No stay with slug " + slug + ". Use list_stays." }, true);
    return toolText({ ok: true, stay: stay });
  }
  if (name === "search_availability") {
    const result = await searchStays(args);
    if (!result.ok) return toolText({ ok: false, message: result.message }, true);
    const results = result.results.map(function (r) {
      return Object.assign({}, r, {
        stayUrl: absoluteUrl(String(r.stayUrl)),
        checkoutUrl: absoluteUrl(String(r.checkoutUrl)),
      });
    });
    return toolText(Object.assign({}, result, {
      results: results,
      bookingNote: "Send the guest to checkoutUrl to book and pay securely. Never collect card details or guest personal data.",
    }));
  }
  if (name === "booking_handoff") {
    const slug = typeof args.slug === "string" ? args.slug : "";
    const property = publicProperties.find(function (p) { return p.slug === slug; });
    if (!property) return toolText({ ok: false, message: "No stay with slug " + slug + ". Use list_stays." }, true);
    const result = await searchStays({
      destination: property.destinationSlug,
      checkIn: args.checkIn,
      checkOut: args.checkOut,
      guests: args.guests,
      limit: 10,
    });
    if (!result.ok) return toolText({ ok: false, message: result.message }, true);
    const match = result.results.find(function (r) { return r.slug === slug; });
    if (!match) {
      return toolText({
        ok: false,
        available: false,
        message: property.name + " is not available for those dates and guests. Use search_availability for alternatives.",
        alternatives: result.results.slice(0, 3).map(function (r) {
          return Object.assign({}, r, { stayUrl: absoluteUrl(String(r.stayUrl)), checkoutUrl: absoluteUrl(String(r.checkoutUrl)) });
        }),
      });
    }
    return toolText({
      ok: true,
      available: true,
      stay: Object.assign({}, match, {
        stayUrl: absoluteUrl(String(match.stayUrl)),
        checkoutUrl: absoluteUrl(String(match.checkoutUrl)),
      }),
      bookingNote: "Send the guest to checkoutUrl to book and pay securely. Price is re-checked at checkout. Never collect card details or guest personal data.",
    });
  }
  return null;
}

export async function POST(req: NextRequest) {
  const rate = agentRateLimit("mcp:" + clientIp(req.headers), LIMIT);
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return rpcError(null, -32700, "Parse error: send JSON-RPC 2.0.", 400, rate.remaining);
  }
  const id = body.id;
  const method = typeof body.method === "string" ? body.method : "";
  const params = (body.params && typeof body.params === "object" ? body.params : {}) as Record<string, unknown>;

  // Notifications need no reply.
  if (method.startsWith("notifications/")) {
    return new Response(null, { status: 202, headers: AGENT_CORS_HEADERS });
  }
  if (rate.limited) {
    return rpcError(id, -32000, "Rate limit reached. Retry after " + rate.retryAfter + " seconds.", 429, rate.remaining, rate.retryAfter);
  }

  if (method === "initialize") {
    const asked = typeof params.protocolVersion === "string" ? params.protocolVersion : "";
    return rpcResult(id, {
      protocolVersion: PROTOCOLS.indexOf(asked) >= 0 ? asked : PROTOCOLS[0],
      capabilities: { tools: { listChanged: false } },
      serverInfo: { name: "ritumbhara-booking-agent", version: "1.0.0" },
      instructions:
        "Read-only Ritumbhara stay search for Jaipur, Alwar and Sariska. Use search_availability for live prices, then send the guest to the result checkoutUrl to book and pay. Never collect card details or guest personal data.",
    }, rate.remaining);
  }
  if (method === "ping") return rpcResult(id, {}, rate.remaining);
  if (method === "tools/list") return rpcResult(id, { tools: AGENT_TOOLS }, rate.remaining);
  if (method === "tools/call") {
    const name = typeof params.name === "string" ? params.name : "";
    const args = (params.arguments && typeof params.arguments === "object" ? params.arguments : {}) as Record<string, unknown>;
    const result = await callTool(name, args);
    if (!result) return rpcError(id, -32602, "Unknown tool: " + name, 400, rate.remaining);
    return rpcResult(id, result, rate.remaining);
  }
  return rpcError(id, -32601, "Method not found: " + method, 404, rate.remaining);
}

export function GET() {
  return NextResponse.json(
    {
      ok: true,
      name: "ritumbhara-booking-agent",
      transport: "streamable-http",
      note: "POST JSON-RPC 2.0 here. Methods: initialize, ping, tools/list, tools/call. Discovery card: /.well-known/agent-card.json. Docs: /agent-api.",
      tools: AGENT_TOOLS.map(function (t) { return t.name; }),
    },
    { headers: AGENT_CORS_HEADERS }
  );
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: AGENT_CORS_HEADERS });
}
