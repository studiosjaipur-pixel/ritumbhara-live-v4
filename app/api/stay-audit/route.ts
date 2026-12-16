// Only forward the consented fields to the existing Stay Audit lead store.
// Never proxy a read, session headers or the visitor's financial figures.
export async function POST(request: Request) {
  const fail = (status: number) => Response.json({saved:false}, {status});
  if (request.headers.get("sec-fetch-site") === "cross-site") return fail(403);
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return fail(415);
  if (Number(request.headers.get("content-length")) > 8192) return fail(413);
  const input = await request.json().catch(() => null);
  if (input?.consent !== true) return fail(400);
  const { id, fullName, phone, email, property, city, kind, goal } = input;
  const details = input.stage === "contact" ? {stage:"contact"} : {property, city, kind, goal};
  const body = JSON.stringify({id, fullName, phone, email, consent:true, ...details});
  if (body.length > 8192) return fail(413);
  try {
    const result = await fetch("https://stay-audit-shivam.civilcapybara8.chatgpt.site/api/contacts", {
      method: "POST", headers: {"Content-Type":"application/json"}, body,
      cache: "no-store", redirect: "error", signal: AbortSignal.timeout(11000)
    });
    if (!result.ok || (await result.json()).saved !== true) return fail(result.status === 400 ? 400 : 502);
    return Response.json({saved:true});
  } catch {
    return fail(502);
  }
}
