"use client";
import { useEffect, useState } from "react";

const key = "rb_villa_ad";
const villa = "villa-65-sariska";
function current() {
  const choice = JSON.parse(localStorage.getItem(key) || "null");
  return choice && choice.until > Date.now() ? choice : null;
}

export default function AdMeasurement() {
  const [ref, setRef] = useState("");
  useEffect(() => {
    try {
      if (location.pathname.replace(/\/$/, "") !== "/properties/" + villa) return;
      const params = new URLSearchParams(location.search);
      const id = params.get("oppref") || (params.get("utm_source") === "openai" && params.get("click_id"));
      if (!id || id.length > 2048 || current()?.id === id || current()?.denied) return;
      setRef(id);
    } catch {}
  }, []);
  function choose(allow: boolean) {
    try {
      localStorage.setItem(key, JSON.stringify({ id: allow ? ref : "", denied: !allow, until: Date.now() + 30*86400000 }));
    } catch {}
    setRef("");
  }
  if (!ref) return null;
  return <aside className="fixed top-24 left-4 right-4 z-[90] max-w-md rounded-xl bg-white p-4 text-sm text-black shadow-lg">
    Allow Ritumbhara to share an ad click identifier and booking activity with OpenAI for 30 days to measure this ad?
    <div className="mt-2 flex gap-6">
      <button onClick={() => choose(true)}>Allow</button>
      <button onClick={() => choose(false)}>Decline</button>
    </div>
  </aside>;
}

export function measureBooking(stay: string, event: "lead_created" | "order_created", localId: string) {
  try {
    if (stay !== villa || !localId) return;
    const ref = current()?.id;
    if (!ref) return;
    const marker = key + event + localId;
    if (localStorage.getItem(marker)) return;
    const params = new URLSearchParams({
      pid: "Jrmez5fRoASWp7ktV89qYD", event, oppref: ref,
      event_id: crypto.randomUUID(),
      "data[type]": event === "lead_created" ? "customer_action" : "contents"
    });
    const sent = fetch("https://bzr.openai.com/v1/sdk/events?" + params, {
      mode: "no-cors", credentials: "omit", referrerPolicy: "origin", keepalive: true
    });
    localStorage.setItem(marker, "1");
    void sent.catch(() => { try { localStorage.removeItem(marker); } catch {} });
  } catch { /* Never interrupt checkout. */ }
}
