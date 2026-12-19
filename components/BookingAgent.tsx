"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { destinations } from "@/config/destinations.config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { addDays, formatShort, nightsBetween, plural, todayISO, validateDates, weekendPresets } from "@/lib/trip";
import { track } from "@/lib/analytics";

// Booking agent: a chat style widget that takes destination, dates and guests, checks live
// Hostex availability and prices through /api/booking-agent, then hands the guest to the
// existing secure checkout (PayU when enabled, otherwise Hostex checkout). It never asks for
// card details or personal data in the chat. WhatsApp is the fallback at every step.

interface AgentResult {
  slug: string;
  name: string;
  type: string;
  destination: string;
  maxGuests: number | null;
  totalStr: string;
  averageStr: string | null;
  nights: number;
  stayUrl: string;
  checkoutUrl: string;
}

type Status = "idle" | "checking" | "done" | "error";

const inputClass = "w-full min-h-[44px] rounded-sm border border-charcoal/20 bg-white px-3 text-sm text-charcoal";
const labelClass = "block text-xs font-semibold uppercase tracking-wide text-charcoal-muted mb-1";

export default function BookingAgent() {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const [today, setToday] = useState("");
  const [destination, setDestination] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(2);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [results, setResults] = useState<AgentResult[]>([]);
  const [searched, setSearched] = useState("");
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(function () { setToday(todayISO()); }, []);

  useEffect(function () {
    if (!open) return;
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") setOpen(false); }
    document.addEventListener("keydown", onKey);
    return function () { document.removeEventListener("keydown", onKey); };
  }, [open]);

  // Keep checkout and confirmation pages free of distractions.
  if (pathname.indexOf("/checkout") === 0 || pathname.indexOf("/booking") === 0) return null;

  const onPropertyPage = pathname.indexOf("/properties/") === 0;
  const dateError = validateDates(checkIn, checkOut, today);
  const hasRange = !!(checkIn && checkOut && checkOut > checkIn && !dateError);
  const nights = hasRange ? nightsBetween(checkIn, checkOut) : 0;
  const destName = destination ? (destinations.find(function (d) { return d.slug === destination; }) || {}).name || destination : "anywhere";
  const tripLine = hasRange
    ? formatShort(checkIn) + " to " + formatShort(checkOut) + ", " + plural(nights, "night") + ", " + plural(guests, "guest") + ", " + destName
    : plural(guests, "guest") + ", " + destName;
  const waUrl = buildWhatsAppUrl(
    "Hi, I was using the booking agent on ritumbhara.com and need help booking. My trip: " + tripLine + ".",
    "W-AGENT"
  );

  async function check() {
    if (!hasRange) {
      setStatus("error");
      setMessage(dateError || "Pick your check in and check out dates and I will check live availability.");
      return;
    }
    setStatus("checking");
    setMessage("");
    setResults([]);
    track("booking_agent_search", null, { destination: destination || "all", guests: guests, nights: nights });
    try {
      const res = await fetch("/api/booking-agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ destination: destination, checkIn: checkIn, checkOut: checkOut, guests: guests }),
      });
      const data = await res.json().catch(function () { return null; });
      if (!res.ok || !data || !data.ok) {
        setStatus("error");
        setMessage((data && data.message) || "I could not check live availability just now. Please try again, or ask us on WhatsApp.");
        return;
      }
      setResults(data.results || []);
      setSearched(tripLine);
      setStatus("done");
      track("booking_agent_results", null, { destination: destination || "all", available: (data.results || []).length });
    } catch {
      setStatus("error");
      setMessage("I could not check live availability just now. Please try again, or ask us on WhatsApp.");
    }
  }

  const chip = function (active: boolean) {
    return "min-h-[40px] px-3 rounded-full border text-sm font-medium transition-colors " +
      (active ? "bg-burgundy text-ivory border-burgundy" : "bg-white text-charcoal border-charcoal/25 hover-fine:border-burgundy");
  };

  return (
    <>
      <button
        type="button"
        onClick={function () { setOpen(!open); }}
        aria-expanded={open}
        aria-label={open ? "Close booking agent" : "Open booking agent"}
        className={"fixed z-[60] left-4 inline-flex items-center gap-2 min-h-[48px] px-4 rounded-full bg-sage text-ivory text-sm font-semibold shadow-[0_6px_18px_rgba(38,34,31,0.25)] hover-fine:bg-charcoal active:scale-[0.97] transition-[background-color,transform] duration-200 " +
          (onPropertyPage ? "bottom-[calc(5.5rem+env(safe-area-inset-bottom))] lg:bottom-[calc(1.5rem+env(safe-area-inset-bottom))]" : "bottom-[calc(1rem+env(safe-area-inset-bottom))] sm:bottom-[calc(1.5rem+env(safe-area-inset-bottom))]")}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 12a8 8 0 0 1-8 8H4l-1 1V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8z" />
          <path d="M8.5 11h.01M12 11h.01M15.5 11h.01" strokeWidth="2.6" />
        </svg>
        {open ? "Close" : "Book with agent"}
      </button>

      {open ? (
        <div
          ref={panelRef}
          role="dialog"
          aria-label="Ritumbhara booking agent"
          className={"fixed z-[70] left-4 w-[min(92vw,380px)] max-h-[78svh] overflow-y-auto rounded-2xl border border-charcoal/15 bg-ivory shadow-[0_18px_50px_rgba(38,34,31,0.3)] " +
            (onPropertyPage ? "bottom-[calc(9rem+env(safe-area-inset-bottom))] lg:bottom-[calc(5rem+env(safe-area-inset-bottom))]" : "bottom-[calc(4.5rem+env(safe-area-inset-bottom))] sm:bottom-[calc(5rem+env(safe-area-inset-bottom))]")}
        >
          <div className="bg-burgundy text-ivory px-5 py-4 rounded-t-2xl">
            <p className="font-display text-xl leading-tight">Namaste, I can book your stay</p>
            <p className="text-sm text-ivory/85 mt-1">Tell me where and when. I check live availability and prices, then take you to secure checkout. I never ask for card details here.</p>
          </div>

          <div className="px-5 py-4 space-y-4">
            <div>
              <span className={labelClass}>Where</span>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={chip(destination === "")} onClick={function () { setDestination(""); }}>Anywhere</button>
                {destinations.map(function (d) {
                  return (
                    <button key={d.slug} type="button" className={chip(destination === d.slug)} onClick={function () { setDestination(d.slug); }}>
                      {d.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="agent-checkin" className={labelClass}>Check in</label>
                <input id="agent-checkin" type="date" min={today || undefined} value={checkIn} className={inputClass}
                  onChange={function (e) {
                    const v = e.target.value;
                    setCheckIn(v);
                    if (v && (!checkOut || checkOut <= v)) setCheckOut(addDays(v, 2));
                  }} />
              </div>
              <div>
                <label htmlFor="agent-checkout" className={labelClass}>Check out</label>
                <input id="agent-checkout" type="date" min={checkIn ? addDays(checkIn, 1) : today || undefined} value={checkOut} className={inputClass}
                  onChange={function (e) { setCheckOut(e.target.value); }} />
              </div>
            </div>

            {today ? (
              <div className="flex flex-wrap gap-2">
                {weekendPresets(today).map(function (preset) {
                  return (
                    <button key={preset.id} type="button" className={chip(checkIn === preset.checkIn && checkOut === preset.checkOut)}
                      onClick={function () { setCheckIn(preset.checkIn); setCheckOut(preset.checkOut); }}>
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            ) : null}

            <div>
              <label htmlFor="agent-guests" className={labelClass}>Guests</label>
              <select id="agent-guests" value={guests} className={inputClass} onChange={function (e) { setGuests(Number(e.target.value)); }}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) {
                  return <option key={n} value={n}>{plural(n, "guest")}</option>;
                })}
              </select>
              {guests > 4 ? <p className="text-xs text-charcoal-soft mt-1">For larger groups I will show our biggest stays. WhatsApp us if you need several studios together.</p> : null}
            </div>

            <button type="button" onClick={check} disabled={status === "checking"}
              className="w-full min-h-[48px] rounded-sm bg-burgundy text-ivory font-semibold disabled:opacity-60 active:scale-[0.99] transition-transform">
              {status === "checking" ? "Checking live availability…" : "Check availability and prices"}
            </button>

            <div aria-live="polite">
              {status === "error" && message ? (
                <p role="alert" className="text-sm text-burgundy font-medium">{message}</p>
              ) : null}

              {status === "done" ? (
                results.length > 0 ? (
                  <div className="space-y-3">
                    <p className="text-sm text-charcoal">Good news. These stays are free for <span className="font-semibold">{searched}</span>. Prices are live totals, book direct with no OTA fees.</p>
                    {results.map(function (r) {
                      return (
                        <div key={r.slug} className="rounded-sm border border-charcoal/15 bg-white p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="font-semibold text-charcoal">{r.name}</p>
                              <p className="text-xs text-charcoal-soft">{r.type} · {r.destination}{r.maxGuests ? " · sleeps " + r.maxGuests : ""}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold text-charcoal">{"₹" + r.totalStr}</p>
                              <p className="text-xs text-charcoal-soft">{"total, " + plural(r.nights, "night")}{r.averageStr ? " · ₹" + r.averageStr + "/night" : ""}</p>
                            </div>
                          </div>
                          <div className="flex gap-2 mt-3">
                            <a href={r.checkoutUrl} data-book-cta="booking-agent-checkout" data-book-property={r.slug}
                              className="flex-1 inline-flex items-center justify-center min-h-[44px] rounded-sm bg-burgundy text-ivory text-sm font-semibold">
                              Book now
                            </a>
                            <a href={r.stayUrl} className="inline-flex items-center justify-center min-h-[44px] px-3 rounded-sm border border-charcoal/25 text-sm font-medium text-charcoal">
                              View stay
                            </a>
                          </div>
                        </div>
                      );
                    })}
                    <p className="text-xs text-charcoal-soft">Payment happens on secure checkout, never in this chat. Free cancellation up to 1 day before check in.</p>
                  </div>
                ) : (
                  <p className="text-sm text-charcoal">Nothing is free online for <span className="font-semibold">{searched}</span>. Try other dates, or send me your trip on WhatsApp and the team will check cancellations and nearby dates.</p>
                )
              ) : null}
            </div>

            <a href={waUrl} target="_blank" rel="noopener" data-wa-ref="W-AGENT" data-wa-cta="booking-agent"
              className="flex items-center justify-center min-h-[44px] w-full rounded-sm border border-sage text-sage text-sm font-semibold">
              Prefer a human? WhatsApp us
            </a>
          </div>
        </div>
      ) : null}
    </>
  );
}
