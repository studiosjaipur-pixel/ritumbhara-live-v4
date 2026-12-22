"use client";
import VoiceBookingAssistant from "@/components/VoiceBookingAssistant";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { destinations } from "@/config/destinations.config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { addDays, formatShort, nightsBetween, plural, todayISO, validateDates, weekendPresets } from "@/lib/trip";
import { track } from "@/lib/analytics";

// Conversational booking agent: chats with the guest step by step (name, location, dates,
// adults, purpose, budget, preferences), checks live Hostex availability and prices through
// /api/booking-agent, recommends the best fit with reasons, then hands over to the existing
// secure checkout (PayU when enabled, otherwise Hostex checkout). The guest name never leaves
// the browser except in the WhatsApp fallback message the guest chooses to send. It never asks
// for card details in chat; payment and full guest details happen on secure checkout.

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
  recommended?: boolean;
  withinBudget?: boolean | null;
  reasons?: string[];
}

type Status = "idle" | "checking" | "done" | "error";
type Step = "name" | "where" | "dates" | "adults" | "purpose" | "budget" | "prefs" | "summary";

const STEPS: Step[] = ["name", "where", "dates", "adults", "purpose", "budget", "prefs", "summary"];
const PURPOSES = [
  { id: "leisure", label: "Holiday or break" },
  { id: "work", label: "Work trip" },
  { id: "family", label: "Family stay" },
  { id: "wedding", label: "Wedding guests" },
  { id: "hospital", label: "Hospital visit" },
  { id: "long-stay", label: "Long stay" },
];
const BUDGETS = [
  { value: 1500, label: "Up to ₹1,500/night" },
  { value: 2500, label: "Up to ₹2,500/night" },
  { value: 4000, label: "Up to ₹4,000/night" },
  { value: 0, label: "Flexible" },
];
const PREFS = [
  { id: "workspace", label: "Work desk" },
  { id: "kitchen", label: "Kitchen" },
  { id: "pool", label: "Pool" },
  { id: "balcony", label: "Balcony" },
  { id: "parking", label: "Parking" },
  { id: "wifi", label: "Fast Wi-Fi" },
  { id: "king-bed", label: "King bed" },
  { id: "pets", label: "Pets welcome" },
];

const inputClass = "w-full min-h-[44px] rounded-sm border border-charcoal/20 bg-white px-3 text-sm text-charcoal";
const labelClass = "block text-xs font-semibold uppercase tracking-wide text-charcoal-muted mb-1";

export default function BookingAgent() {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"voice"|"guided">("voice");
  const [step, setStep] = useState<Step>("name");
  const [today, setToday] = useState("");
  const [name, setName] = useState("");
  const [destination, setDestination] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [adults, setAdults] = useState(2);
  const [purpose, setPurpose] = useState("");
  const [budget, setBudget] = useState(0);
  const [prefs, setPrefs] = useState<string[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [results, setResults] = useState<AgentResult[]>([]);
  const [searched, setSearched] = useState("");
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(function () { setToday(todayISO()); }, []);
  useEffect(function () {
    if (!open) return;
    function onKey(e: KeyboardEvent) { if (e.key === "Escape") setOpen(false); }
    document.addEventListener("keydown", onKey);
    return function () { document.removeEventListener("keydown", onKey); };
  }, [open]);
  useEffect(function () {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [step, status, results]);

  if (pathname.indexOf("/checkout") === 0 || pathname.indexOf("/booking") === 0) return null;

  const onPropertyPage = pathname.indexOf("/properties/") === 0;
  const firstName = name.trim().split(" ")[0];
  const dateError = validateDates(checkIn, checkOut, today);
  const hasRange = !!(checkIn && checkOut && checkOut > checkIn && !dateError);
  const nights = hasRange ? nightsBetween(checkIn, checkOut) : 0;
  const destName = destination ? (destinations.find(function (d) { return d.slug === destination; }) || {}).name || destination : "anywhere";
  const purposeLabel = (PURPOSES.find(function (p) { return p.id === purpose; }) || {}).label || "";
  const budgetLabel = (BUDGETS.find(function (b) { return b.value === budget; }) || {}).label || "Flexible";
  const prefLabels = prefs.map(function (id) { return (PREFS.find(function (p) { return p.id === id; }) || {}).label || id; });
  const tripLine = (hasRange ? formatShort(checkIn) + " to " + formatShort(checkOut) + ", " + plural(nights, "night") + ", " : "") +
    plural(adults, "adult") + ", " + destName +
    (purposeLabel ? ", " + purposeLabel.toLowerCase() : "") +
    (budget ? ", budget " + budgetLabel.toLowerCase() : "") +
    (prefLabels.length ? ", wants " + prefLabels.join(", ").toLowerCase() : "");
  const waUrl = buildWhatsAppUrl(
    "Hi, I am " + (firstName || "a guest") + " using the booking agent on ritumbhara.com and need help booking. My trip: " + tripLine + ".",
    "W-AGENT"
  );

  function go(next: Step) { setStep(next); setStatus("idle"); setMessage(""); }
  function advance() {
    const i = STEPS.indexOf(step);
    if (i < STEPS.length - 1) go(STEPS[i + 1]);
  }
  function back() {
    const i = STEPS.indexOf(step);
    if (i > 0) go(STEPS[i - 1]);
  }
  function togglePref(id: string) {
    setPrefs(prefs.indexOf(id) >= 0 ? prefs.filter(function (p) { return p !== id; }) : prefs.concat([id]));
  }

  async function check() {
    if (!hasRange) { go("dates"); setStatus("error"); setMessage(dateError || "Pick your dates and I will check live availability."); return; }
    setStatus("checking"); setMessage(""); setResults([]);
    track("booking_agent_search", null, { destination: destination || "all", guests: adults, nights: nights, purpose: purpose || "none", budget: budget });
    try {
      const res = await fetch("/api/booking-agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ destination: destination, checkIn: checkIn, checkOut: checkOut, guests: adults, purpose: purpose, budgetPerNight: budget, preferences: prefs }),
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
  const primaryBtn = "flex-1 min-h-[48px] rounded-sm bg-burgundy text-ivory font-semibold disabled:opacity-60 active:scale-[0.99] transition-transform";
  const ghostBtn = "min-h-[48px] px-4 rounded-sm border border-charcoal/25 text-sm font-medium text-charcoal";

  function AgentSays(props: { children: React.ReactNode }) {
    return (
      <div className="flex gap-2">
        <span aria-hidden="true" className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sage text-ivory text-xs font-bold">R</span>
        <p className="rounded-2xl rounded-tl-sm bg-white border border-charcoal/10 px-3 py-2 text-sm text-charcoal">{props.children}</p>
      </div>
    );
  }

  const summaryRows: { label: string; value: string; step: Step }[] = [
    { label: "Name", value: firstName || "Guest", step: "name" },
    { label: "Location", value: destName, step: "where" },
    { label: "Dates", value: hasRange ? formatShort(checkIn) + " to " + formatShort(checkOut) + " (" + plural(nights, "night") + ")" : "Not picked", step: "dates" },
    { label: "Adults", value: String(adults), step: "adults" },
    { label: "Purpose", value: purposeLabel || "Not said", step: "purpose" },
    { label: "Budget", value: budgetLabel, step: "budget" },
    { label: "Preferences", value: prefLabels.length ? prefLabels.join(", ") : "No must haves", step: "prefs" },
  ];

  return (
    <>
      <button
        type="button"
        onClick={function () { setOpen(!open); }}
        aria-expanded={open}
        aria-label={open ? "Close booking agent" : "Open booking agent"}
        className={"fixed z-[60] left-3 sm:left-4 max-w-[calc(100vw-1.5rem)] inline-flex items-center gap-2 min-h-[48px] px-4 rounded-full bg-sage text-ivory text-sm font-semibold shadow-[0_6px_18px_rgba(38,34,31,0.25)] hover-fine:bg-charcoal active:scale-[0.97] transition-[background-color,transform] duration-200 " +
          (onPropertyPage ? "bottom-[calc(5.5rem+env(safe-area-inset-bottom))] lg:bottom-[calc(1.5rem+env(safe-area-inset-bottom))]" : "bottom-[calc(1rem+env(safe-area-inset-bottom))] sm:bottom-[calc(1.5rem+env(safe-area-inset-bottom))]")}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 12a8 8 0 0 1-8 8H4l-1 1V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8z" />
          <path d="M8.5 11h.01M12 11h.01M15.5 11h.01" strokeWidth="2.6" />
        </svg>
        {open ? "Close" : "Book with voice / chat"}
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Ritumbhara booking agent"
          className={"fixed z-[70] left-3 sm:left-4 w-[min(calc(100vw-1.5rem),380px)] flex max-h-[80svh] flex-col overflow-hidden rounded-2xl border border-charcoal/15 bg-ivory shadow-[0_18px_50px_rgba(38,34,31,0.3)] " +
            (onPropertyPage ? "bottom-[calc(9rem+env(safe-area-inset-bottom))] lg:bottom-[calc(5rem+env(safe-area-inset-bottom))]" : "bottom-[calc(4.5rem+env(safe-area-inset-bottom))] sm:bottom-[calc(5rem+env(safe-area-inset-bottom))]")}
        >
          <div className="bg-burgundy text-ivory px-5 py-4">
            <p className="font-display text-xl leading-tight">Namaste{mode === "guided" && firstName ? ", " + firstName : ""}. Find your stay</p>
            <p className="text-sm text-ivory/85 mt-1">Chat with me for a minute. I check live availability, recommend the best fit for your trip, then take you to secure checkout. I never ask for card details here.</p>
            <div className="flex gap-2 mt-3"><button type="button" aria-pressed={mode==="voice"} className="min-h-[44px] px-3 border border-ivory/60 rounded-sm text-sm" onClick={()=>setMode("voice")}>Voice / type</button><button type="button" aria-pressed={mode==="guided"} className="min-h-[44px] px-3 border border-ivory/60 rounded-sm text-sm" onClick={()=>setMode("guided")}>Guided form</button></div>
          </div>

          <div ref={scrollRef} className="overflow-y-auto px-5 py-4 space-y-4">{mode==="voice"?<VoiceBookingAssistant/>:<>
            {step === "name" ? (
              <>
                <AgentSays>First, what should I call you?</AgentSays>
                <div>
                  <label htmlFor="agent-name" className={labelClass}>Your name</label>
                  <input id="agent-name" type="text" autoComplete="given-name" placeholder="Your first name" value={name} className={inputClass}
                    onChange={function (e) { setName(e.target.value); }}
                    onKeyDown={function (e) { if (e.key === "Enter") advance(); }} />
                </div>
                <div className="flex gap-2">
                  <button type="button" className={primaryBtn} onClick={advance}>{name.trim() ? "Nice to meet you" : "Continue"}</button>
                  {!name.trim() ? <button type="button" className={ghostBtn} onClick={advance}>Skip</button> : null}
                </div>
              </>
            ) : null}

            {step === "where" ? (
              <>
                <AgentSays>{firstName ? firstName + ", where" : "Where"} are you headed? Jaipur, Alwar and Sariska are our homes. Pick anywhere if you are still deciding.</AgentSays>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={chip(destination === "")} onClick={function () { setDestination(""); }}>Anywhere</button>
                  {destinations.map(function (d) {
                    return <button key={d.slug} type="button" className={chip(destination === d.slug)} onClick={function () { setDestination(d.slug); }}>{d.name}</button>;
                  })}
                </div>
                <div className="flex gap-2">
                  <button type="button" className={ghostBtn} onClick={back}>Back</button>
                  <button type="button" className={primaryBtn} onClick={advance}>{destName === "anywhere" ? "Show me anywhere" : destName + " it is"}</button>
                </div>
              </>
            ) : null}

            {step === "dates" ? (
              <>
                <AgentSays>When are you coming{destName !== "anywhere" ? " to " + destName : ""}? I will only show stays actually free on your dates.</AgentSays>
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
                {hasRange ? <p className="text-sm text-charcoal">{plural(nights, "night")}, {formatShort(checkIn)} to {formatShort(checkOut)}. Good.</p> : null}
                {status === "error" && message ? <p role="alert" className="text-sm text-burgundy font-medium">{message}</p> : null}
                <div className="flex gap-2">
                  <button type="button" className={ghostBtn} onClick={back}>Back</button>
                  <button type="button" className={primaryBtn} disabled={!hasRange} onClick={advance}>Those dates work</button>
                </div>
              </>
            ) : null}

            {step === "adults" ? (
              <>
                <AgentSays>How many adults are staying? I will skip stays that cannot sleep your group.</AgentSays>
                <div className="flex flex-wrap gap-2">
                  {[1, 2, 3, 4, 5, 6, 7, 8].map(function (n) {
                    return <button key={n} type="button" className={chip(adults === n)} onClick={function () { setAdults(n); }}>{n === 8 ? "8+" : String(n)}</button>;
                  })}
                </div>
                {adults > 4 ? <p className="text-xs text-charcoal-soft">For larger groups I will show our biggest stays. WhatsApp us if you need several studios together.</p> : null}
                <div className="flex gap-2">
                  <button type="button" className={ghostBtn} onClick={back}>Back</button>
                  <button type="button" className={primaryBtn} onClick={advance}>{plural(adults, "adult")}, continue</button>
                </div>
              </>
            ) : null}

            {step === "purpose" ? (
              <>
                <AgentSays>What is the trip for? It helps me pick the right kind of stay, not just the cheapest.</AgentSays>
                <div className="flex flex-wrap gap-2">
                  {PURPOSES.map(function (p) {
                    return <button key={p.id} type="button" className={chip(purpose === p.id)} onClick={function () { setPurpose(purpose === p.id ? "" : p.id); }}>{p.label}</button>;
                  })}
                </div>
                <div className="flex gap-2">
                  <button type="button" className={ghostBtn} onClick={back}>Back</button>
                  <button type="button" className={primaryBtn} onClick={advance}>{purposeLabel || "Skip this"}</button>
                </div>
              </>
            ) : null}

            {step === "budget" ? (
              <>
                <AgentSays>Any budget per night in mind? If something good fits it, I will show only those. If nothing fits, I will say so honestly and show the closest.</AgentSays>
                <div className="flex flex-wrap gap-2">
                  {BUDGETS.map(function (b) {
                    return <button key={b.label} type="button" className={chip(budget === b.value)} onClick={function () { setBudget(b.value); }}>{b.label}</button>;
                  })}
                </div>
                <div className="flex gap-2">
                  <button type="button" className={ghostBtn} onClick={back}>Back</button>
                  <button type="button" className={primaryBtn} onClick={advance}>Continue</button>
                </div>
              </>
            ) : null}

            {step === "prefs" ? (
              <>
                <AgentSays>Last thing. Any must haves? Tap all that matter, or skip if you are easy.</AgentSays>
                <div className="flex flex-wrap gap-2">
                  {PREFS.map(function (p) {
                    return <button key={p.id} type="button" aria-pressed={prefs.indexOf(p.id) >= 0} className={chip(prefs.indexOf(p.id) >= 0)} onClick={function () { togglePref(p.id); }}>{p.label}</button>;
                  })}
                </div>
                <div className="flex gap-2">
                  <button type="button" className={ghostBtn} onClick={back}>Back</button>
                  <button type="button" className={primaryBtn} onClick={advance}>{prefLabels.length ? "Got it" : "No must haves"}</button>
                </div>
              </>
            ) : null}

            {step === "summary" ? (
              <>
                <AgentSays>Here is your trip{firstName ? ", " + firstName : ""}. Tap anything to change it, then I will check live availability and recommend your best fit.</AgentSays>
                <div className="rounded-sm border border-charcoal/15 bg-white divide-y divide-charcoal/10">
                  {summaryRows.map(function (row) {
                    return (
                      <button key={row.label} type="button" onClick={function () { go(row.step); }}
                        className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left min-h-[44px]">
                        <span className="text-xs font-semibold uppercase tracking-wide text-charcoal-muted">{row.label}</span>
                        <span className="text-sm font-medium text-charcoal text-right">{row.value}</span>
                      </button>
                    );
                  })}
                </div>

                <button type="button" onClick={check} disabled={status === "checking" || !hasRange} className={primaryBtn + " w-full"}>
                  {status === "checking" ? "Checking live availability…" : "Find my stay"}
                </button>

                <div aria-live="polite">
                  {status === "error" && message ? <p role="alert" className="text-sm text-burgundy font-medium">{message}</p> : null}
                  {status === "done" ? (
                    results.length > 0 ? (
                      <div className="space-y-3">
                        <AgentSays>
                          {results[0].recommended ? "My pick for you is " + results[0].name + (results[0].reasons && results[0].reasons.length ? ", because it is " + results[0].reasons.join(", ").toLowerCase() : "") + ". " : ""}
                          {budget && results.every(function (r) { return r.withinBudget; }) ? "All of these fit your budget. " : ""}
                          {budget && results.every(function (r) { return !r.withinBudget; }) ? "Honestly, nothing free fits that budget on these dates, so these are the closest. " : ""}
                          Prices are live totals for {searched}. Book direct, no OTA fees.
                        </AgentSays>
                        {results.map(function (r) {
                          return (
                            <div key={r.slug} className={"rounded-sm border bg-white p-4 " + (r.recommended ? "border-burgundy" : "border-charcoal/15")}>
                              {r.recommended ? <p className="text-xs font-bold uppercase tracking-wide text-burgundy mb-1">Recommended for you</p> : null}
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
                              {r.reasons && r.reasons.length ? (
                                <p className="text-xs text-charcoal-soft mt-2">{r.reasons.join(" · ")}</p>
                              ) : null}
                              <div className="flex gap-2 mt-3">
                                <a href={r.checkoutUrl} data-book-cta="booking-agent-checkout" data-book-property={r.slug}
                                  className="flex-1 inline-flex items-center justify-center min-h-[44px] rounded-sm bg-burgundy text-ivory text-sm font-semibold">
                                  Book this stay
                                </a>
                                <a href={r.stayUrl} className="inline-flex items-center justify-center min-h-[44px] px-3 rounded-sm border border-charcoal/25 text-sm font-medium text-charcoal">
                                  View stay
                                </a>
                              </div>
                            </div>
                          );
                        })}
                        <p className="text-xs text-charcoal-soft">Booking takes you to secure checkout for your full name, contact details and payment. Nothing is charged in this chat. Free cancellation up to 1 day before check in.</p>
                      </div>
                    ) : (
                      <AgentSays>Nothing is free online for {searched}. Try other dates above, or send me your trip on WhatsApp and the team will check cancellations and nearby dates.</AgentSays>
                    )
                  ) : null}
                </div>
              </>
            ) : null}

            <a href={waUrl} target="_blank" rel="noopener" data-wa-ref="W-AGENT" data-wa-cta="booking-agent"
              className="flex items-center justify-center min-h-[44px] w-full rounded-sm border border-sage text-sage text-sm font-semibold">
              Prefer a human? WhatsApp us
            </a></>}
          </div>
        </div>
      ) : null}
    </>
  );
}
