"use client";
import { useState } from "react";

// Round share button for a stay: the phone's share sheet where available, otherwise WhatsApp with the link.
export default function ShareStayButton({ name, path }: { name: string; path: string }) {
  const [note, setNote] = useState("");

  async function onClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const url = window.location.origin + path;
    const text = name + " by Ritumbhara — book direct, no OTA fees";
    const nav = navigator as Navigator & { share?: (d: ShareData) => Promise<void> };
    if (nav.share) {
      try { await nav.share({ title: name, text: text, url: url }); return; } catch { return; }
    }
    window.open("https://wa.me/?text=" + encodeURIComponent(text + "\n" + url), "_blank", "noopener");
    setNote("Opening WhatsApp to share");
    window.setTimeout(function () { setNote(""); }, 2500);
  }

  return (
    <>
      <button
        type="button"
        aria-label={"Share " + name}
        onClick={onClick}
        data-share-cta="stay"
        className="w-11 h-11 flex items-center justify-center rounded-full bg-ivory/95 shadow-sm text-charcoal hover-fine:text-burgundy active:scale-90 transition-[color,transform] duration-150"
      >
        <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
        </svg>
      </button>
      <span role="status" aria-live="polite" className={note ? "fixed bottom-24 left-1/2 -translate-x-1/2 z-[70] bg-charcoal text-ivory text-sm px-4 py-2.5 rounded-sm shadow-lg rb-fade" : "sr-only"}>{note}</span>
    </>
  );
}
