"use client";
import { useEffect, useRef } from "react";
import { mountAudit } from "./audit";

export default function StayAudit() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (root.current) mountAudit(root.current);
  }, []);
  return <div id="stay-audit" ref={root}>
    <main>
      <div className="intro">
        <div className="tag">For hotel and rental owners</div>
        <h1>Free <em>Stay Audit</em></h1>
        <p>See how your hotel or short-term rental is performing. Get a personalised report on occupancy, pricing, direct bookings and guest experience.</p>
        <a className="consult" href="https://topmate.io/shivam_lohiya/1325128" target="_blank" rel="noopener noreferrer">Book a 1:1 call with Shivam Lohiya</a>
        <img className="art" src="https://stay-audit-shivam.civilcapybara8.chatgpt.site/villa.webp" alt="" width="1536" height="1024" />
      </div>
      <section id="panel" aria-live="polite"><p>Loading your audit…</p></section>
    </main>
  </div>;
}
