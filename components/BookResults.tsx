"use client";
import { useEffect, useId, useState } from "react";
import { publicProperties as properties, Property } from "@/config/properties.config";
import { destinations } from "@/config/destinations.config";
import { useTrip } from "@/lib/useTrip";
import { HostexQuote, fetchHostexQuote, hostexCheckoutUrl } from "@/lib/hostex";
import { Trip, isISO, plural, todayISO, tripSummary, validateDates } from "@/lib/trip";
import DateGuestFields, { fieldClass, labelClass } from "@/components/DateGuestFields";
import PropertyCard from "@/components/PropertyCard";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

// Set NEXT_PUBLIC_PAYU_ENABLED=1 in Vercel to send guests to our own PayU checkout instead of Hostex checkout.
const PAYU_ON = process.env.NEXT_PUBLIC_PAYU_ENABLED === "1" || process.env.NEXT_PUBLIC_PAYU_ENABLED === "true";

type Q = { status: "loading" | "ready" | "error"; data?: HostexQuote };

const BOOKABLE = properties.filter(function (p) { return !!p.hostexListingId; });

function guestsFor(p: Property, guests: number) {
  return p.maxGuests ? Math.min(guests, p.maxGuests) : guests;
}

// The /book results: every bookable stay as a card that opens its page (dates and guests carry over), with a
// direct "Book now" button when the stay is free for the chosen dates. Dates arrive in the URL from the site's
// search forms (?check_in=&check_out=&adults=) and are kept in the URL as the visitor changes them.
export default function BookResults({ photos, basePrices }: { photos?: Record<string, string>; basePrices?: Record<string, number> }) {
  const [trip, update, ready] = useTrip();
  const [today, setToday] = useState("");
  const [dest, setDest] = useState("");
  const [quotes, setQuotes] = useState<Record<string, Q>>({});
  const uid = useId();

  // Read dates from the URL once.
  useEffect(function () {
    setToday(todayISO());
    const sp = new URLSearchParams(window.location.search);
    const ci = sp.get("check_in") || sp.get("checkin") || "";
    const co = sp.get("check_out") || sp.get("checkout") || "";
    const ad = parseInt(sp.get("adults") || sp.get("guests") || "", 10);
    const patch: Partial<Trip> = {};
    if (isISO(ci) && isISO(co) && co > ci) { patch.checkIn = ci; patch.checkOut = co; }
    if (ad >= 1 && ad <= 20) patch.guests = ad;
    const d = sp.get("destination") || "";
    if (destinations.some(function (x) { return x.slug === d; })) setDest(d);
    if (Object.keys(patch).length) update(patch);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep the URL in step so the page can be shared or reloaded.
  useEffect(function () {
    if (!ready) return;
    const sp = new URLSearchParams();
    if (trip.checkIn && trip.checkOut) { sp.set("check_in", trip.checkIn); sp.set("check_out", trip.checkOut); }
    sp.set("adults", String(trip.guests));
    if (dest) sp.set("destination", dest);
    window.history.replaceState(null, "", "/book?" + sp.toString());
  }, [ready, trip.checkIn, trip.checkOut, trip.guests, dest]);

  const dateError = validateDates(trip.checkIn, trip.checkOut, today);
  const hasRange = !!(today && trip.checkIn && trip.checkOut && trip.checkOut > trip.checkIn && !dateError);

  // Live price and availability for every bookable stay.
  useEffect(function () {
    if (!hasRange) { setQuotes({}); return; }
    const ctrl = new AbortController();
    const init: Record<string, Q> = {};
    BOOKABLE.forEach(function (p) { init[p.slug] = { status: "loading" }; });
    setQuotes(init);
    const t = setTimeout(function () {
      BOOKABLE.forEach(function (p) {
        fetchHostexQuote(p.hostexListingId as string, trip.checkIn, trip.checkOut, guestsFor(p, trip.guests), ctrl.signal)
          .then(function (data) { setQuotes(function (prev) { return { ...prev, [p.slug]: { status: "ready", data: data } }; }); })
          .catch(function () { if (!ctrl.signal.aborted) setQuotes(function (prev) { return { ...prev, [p.slug]: { status: "error" } }; }); });
      });
    }, 250);
    return function () { clearTimeout(t); ctrl.abort(); };
  }, [hasRange, trip.checkIn, trip.checkOut, trip.guests]);

  const destOptions = destinations.filter(function (d) { return BOOKABLE.some(function (p) { return p.destinationSlug === d.slug; }); });
  const fits = BOOKABLE.filter(function (p) {
    return (!dest || p.destinationSlug === dest) && (p.maxGuests === undefined || p.maxGuests >= trip.guests);
  });

  function isFree(p: Property) {
    const q = quotes[p.slug];
    return !!(q && q.status === "ready" && q.data && q.data.available);
  }
  function isBooked(p: Property) {
    const q = quotes[p.slug];
    return !!(q && q.status === "ready" && q.data && !q.data.available);
  }

  // Free stays first, then still-checking, then booked.
  const results = fits.slice().sort(function (a, b) {
    const rank = function (p: Property) { return isFree(p) ? 0 : isBooked(p) ? 2 : 1; };
    return rank(a) - rank(b) || Number(b.featured) - Number(a.featured);
  });
  const freeCount = fits.filter(isFree).length;
  const checking = hasRange && fits.some(function (p) { const q = quotes[p.slug]; return !q || q.status === "loading"; });

  let status = "";
  if (!hasRange) status = "Showing " + plural(fits.length, "stay") + " with from prices per night. Add your dates to see which are free and the total price.";
  else if (checking) status = "Checking " + plural(fits.length, "stay") + " for your dates…";
  else status = freeCount === 0 ? "No stays are free for these dates. Try other dates or ask us on WhatsApp." : plural(freeCount, "stay") + " available for your dates.";

  const waFallbackMessage = hasRange
    ? "Hi, I checked ritumbhara.com/book for " + tripSummary(trip) + (dest ? " in " + dest : "") + " and need help finding a stay. Can you suggest options?"
    : "Hi, I'm looking for a stay for " + plural(trip.guests, "guest") + ". Can you suggest options?";

  const btn = "flex items-center justify-center min-h-[48px] w-full text-center font-semibold rounded-sm active:scale-[0.98] transition-[background-color,color,transform] duration-200 ease-snap";

  return (
    <>
      <div className="bg-sand/70 border-t-2 border-burgundy rounded-sm p-5 sm:p-6 mb-8 max-w-3xl">
        <div className="flex flex-col min-w-0 mb-3 max-w-xs">
          <label htmlFor={uid + "-dest"} className={labelClass}>Location</label>
          <select id={uid + "-dest"} value={dest} onChange={function (e) { setDest(e.target.value); }} className={fieldClass}>
            <option value="">All locations</option>
            {destOptions.map(function (d) { return <option key={d.slug} value={d.slug}>{d.name}</option>; })}
          </select>
        </div>
        <DateGuestFields trip={trip} update={update} today={today} />
        <div className="mt-3 text-sm" aria-live="polite">
          {dateError ? <p role="alert" className="text-burgundy font-medium">{dateError}</p>
            : hasRange ? <p className="text-charcoal-soft">Your trip: <span className="font-semibold text-charcoal">{tripSummary(trip)}</span></p>
            : null}
        </div>
      </div>

      <p role="status" aria-live="polite" className="text-sm text-charcoal-muted mb-6">{status}</p>

      {hasRange && !checking && freeCount === 0 && results.length > 0 ? (
        <div className="border-t-2 border-burgundy bg-sand/70 rounded-sm p-6 max-w-xl mb-10">
          <p className="font-display text-[1.6rem] leading-tight text-charcoal mb-2">Nothing free online for {tripSummary(trip)}</p>
          <p className="text-charcoal-soft mb-4">Dates move and cancellations happen. Send us your trip on WhatsApp and we will check options, including nearby dates.</p>
          <a href={buildWhatsAppUrl(waFallbackMessage, "W-PAGE-book-NONEFREE")} data-wa-ref="W-PAGE-book-NONEFREE" data-wa-cta="book-none-free" target="_blank" rel="noopener" className="inline-flex items-center justify-center min-h-[48px] px-6 bg-burgundy text-ivory font-semibold rounded-sm">
            Send my dates on WhatsApp
          </a>
        </div>
      ) : null}

      {results.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10 sm:gap-y-12">
          {results.map(function (p) {
            const q = quotes[p.slug];
            const g = guestsFor(p, trip.guests);
            let action: React.ReactNode = null;
            if (hasRange && q && q.status === "ready" && q.data && q.data.available && q.data.ratePlanId) {
              const href = PAYU_ON
                ? "/checkout?" + new URLSearchParams({ stay: p.slug, in: trip.checkIn, out: trip.checkOut, g: String(g) }).toString()
                : hostexCheckoutUrl(p.hostexListingId as string, q.data.ratePlanId, trip.checkIn, trip.checkOut, g);
              action = (
                <a href={href} data-book-cta={PAYU_ON ? "payu-checkout-results" : "hostex-checkout-results"} data-book-property={p.slug} className={btn + " bg-burgundy text-ivory hover-fine:bg-burgundy-deep"}>
                  {"Book now · ₹" + q.data.totalStr}
                </a>
              );
            } else if (hasRange && q && q.status === "ready") {
              action = <p className="text-sm text-charcoal-muted text-center min-h-[48px] flex items-center justify-center">Booked for your dates</p>;
            } else if (!hasRange) {
              action = (
                <a href={"/properties/" + p.slug + "#book"} className={btn + " border border-burgundy text-burgundy hover-fine:bg-burgundy hover-fine:text-ivory"}>
                  Choose dates &amp; book
                </a>
              );
            }
            return (
              <div key={p.slug} className={"flex flex-col " + (isBooked(p) ? "opacity-60" : "")}>
                <div className="flex-1"><PropertyCard property={p} photo={photos ? photos[p.slug] : undefined} initialBase={basePrices ? basePrices[p.slug] : undefined} /></div>
                {action ? <div className="mt-3">{action}</div> : null}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="border-t-2 border-burgundy bg-sand/70 rounded-sm p-6 max-w-xl">
          <p className="font-display text-[1.6rem] leading-tight text-charcoal mb-2">No stays fit {plural(trip.guests, "guest")} here</p>
          <p className="text-charcoal-soft mb-4">Tell us what you need and we&rsquo;ll suggest options, including for larger groups.</p>
          <a href={buildWhatsAppUrl(waFallbackMessage, "W-PAGE-book-RESULTS")} data-wa-ref="W-PAGE-book-RESULTS" data-wa-cta="book-results" target="_blank" rel="noopener" className="inline-flex items-center justify-center min-h-[48px] px-6 bg-burgundy text-ivory font-semibold rounded-sm">
            Ask us on WhatsApp
          </a>
        </div>
      )}
    </>
  );
}
