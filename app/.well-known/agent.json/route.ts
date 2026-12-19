import { NextResponse } from "next/server";
import { agentCard, AGENT_CORS_HEADERS } from "@/lib/agent-interop";

export const dynamic = "force-static";

export function GET() {
  return NextResponse.json(agentCard(), {
    headers: Object.assign({}, AGENT_CORS_HEADERS, {
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    }),
  });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: AGENT_CORS_HEADERS });
}
