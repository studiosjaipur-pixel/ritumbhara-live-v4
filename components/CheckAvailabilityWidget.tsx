"use client";
import { useEffect, useId, useState } from "react";
import { hostexCheckoutUrl, hostexSearchPath } from "@/lib/hostex";

// Set NEXT_PUBLIC_PAYU_ENABLED=1 in Vercel to send guests to our own PayU checkout instead of Hostex checkout.
const PAYU_ON = process.env.NEXT_PUBLIC_PAYU_ENABLED === "1" || process.env.NEXT_PUBLIC_PAYU_ENABLED === "true";
import { useHostexQuote } from "@/lib/useHostexQuote";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { destinations } from "@/config/destinations.config";
import { publicProperties as properties } from "@/config/properties.config";
import { bookingEngine } from "@/config/booking.config";
import { buildWhatsAppUrl, makeWhatsAppRef, pageRefFromPath } from "@/lib/whatsapp";
import { useTrip } from "@/lib/useTrip";
import { formatLong, nightsBetween, plural, todayISO, tripSummary, validateDates } from "@/lib/trip";
import DateGuestFields, { fieldClass, labelClass } from "@/components/DateGuestFields";
import AvailabilityCalendar from "@/components/AvailabilityCalendar";

// The site's main booking control. Visitors pick a stay, dates and guests; the dates are remembered across pages.
// When the stay is on Hostex, the form checks live price and availability and the button goes straight to Hostex
// checkout with dates and guests filled in. With "Any stay" it opens our /book results for those dates.
// Stays not on Hostex (and unavailable dates) fall back to WhatsApp with everything pre-filled.
//
// variant "hero" / "inline": a framed card for page sections. "stack": no frame, for dialogs and side panels.
// fixedPropertySlug: used on a property page, where the stay is already known.
export default function CheckAvailabilityWidget({
  variant,
  defaultDestination,
  fixedPropertySlug,
}: {
  variant?: "hero" | "inline" | "stack";
  defaultDestination?: string;
  fixedPropertySlug?: string;
}) {
  const operational = destinations.filter(function (d) { return d.status === "operational"; });
  const fixedProperty = fixedPropertySlug ? properties.find(function (p) { return p.slug === fixedPropertySlug; }) : undefined;

  const [trip, update] = useTrip();
  const [today, setToday] = useState("");
  const [calendarFailed, setCalendarFailed] = useState(false);
  const [destOverride, setDestOverride] = useState<string | null>(null);
  const [propOverride, setPropOverride] = useState<string | null>(null);
  const uid = useId();
  const waRef = makeWhatsAppRef(pageRefFromPath(usePathname() || "/"), "AVAILABILITY");

  useEffect(function () { setToday(todayISO()); }, []);

  const firstSlug = operational[0] ? operational[0].slug : "";
  const validDest = function (s?: string | null) { return !!s && operational.some(function (d) { return d.slug === s; }); };
  const destinationSlug = fixedProperty
    ? fixedProperty.destinationSlug
    : validDest(destOverride) ? (destOverride as string)
    : validDest(defaultDestination) ? (defaultDestination as string)
    : validDest(trip.destination) ? trip.destination
    : firstSlug;
  const destination = destinations.find(function (d) { return d.slug === destinationSlug; });
  const destinationStays = properties.filter(function (p) { return p.destinationSlug === destinationSlug; });
  const stayCandidate = fixedProperty ? fixedProperty.slug : propOverride !== null ? propOverride : trip.property;
  const selectedStay = destinationStays.find(function (p) { return p.slug === stayCandidate; });

  // On a property page the guest count never exceeds that stay's listed capacity, whatever was entered elsewhere.
  const guests = fixedProperty && fixedProperty.maxGuests ? Math.min(trip.guests, fixedProperty.maxGuests) : trip.guests;
  const dateError = validateDates(trip.checkIn, trip.checkOut, today);
  const hasRange = !!(trip.checkIn && trip.checkOut && trip.checkOut > trip.checkIn);

  // Direct booking on Hostex.
  const hostexId = selectedStay ? selectedStay.hostexListingId : undefined;
  const anyHostexHere = destinationStays.some(function (p) { return !!p.hostexListingId; });
  const canQuote = !!hostexId && hasRange && !dateError;
  const q = useHostexQuote(hostexId, trip.checkIn, trip.checkOut, guests, canQuote);

  // Does the group fit? Uses capacities listed on the booking engine only; unknown capacities are never assumed.
  const pool = selectedStay ? [selectedStay] : destinationStays;
  const knownFits = pool.filter(function (p) { return p.maxGuests !== undefined && p.maxGuests >= guests; }).length;
  const unknownCapacity = pool.filter(function (p) { return p.maxGuests === undefined; }).length;
  let fitNote = "";
  if (selectedStay && selectedStay.maxGuests !== undefined && guests > selectedStay.maxGuests) {
    fitNote = selectedStay.name + " sleeps up to " + selectedStay.maxGuests + ". Choose another stay or message us and we’ll suggest a plan.";
  } else if (!selectedStay && !fixedProperty && guests > 2) {
    if (knownFits > 0) fitNote = plural(knownFits, "stay") + " in " + (destination ? destination.name : "this destination") + " list room for " + guests + " guests.";
    else if (unknownCapacity > 0) fitNote = "Message us to confirm room for " + guests + " guests.";
    else fitNote = "None of our stays here list room for " + guests + " guests. Message us and we’ll suggest options.";
  }

  function buildMessage() {
    const where = selectedStay
      ? selectedStay.name + (destination ? " in " + destination.name : "")
      : destination ? "a stay in " + destination.name : "a Ritumbhara stay";
    let message = "Hi, I'd like to check availability for " + where;
    if (hasRange) {
      message += " from " + formatLong(trip.checkIn) + " to " + formatLong(trip.checkOut) + " (" + plural(nightsBetween(trip.checkIn, trip.checkOut), "night") + ")";
    } else if (trip.checkIn) {
      message += " from " + formatLong(trip.checkIn);
    }
    message += " for " + plural(guests, "guest") + ".";
    return message;
  }

  const framed = variant !== "stack";
  const wrapper = framed
    ? "bg-sand/70 border-t-2 border-burgundy rounded-sm p-5 " + (variant === "hero" ? "lg:p-6 max-w-xl" : "sm:p-6 max-w-2xl")
    : "";

  const ctaClass =
    "flex items-center justify-center min-h-[48px] text-center bg-burgundy text-ivory font-semibold py-3 px-4 rounded-sm hover-fine:bg-burgundy-deep active:scale-[0.98] active:duration-100 active:ease-out transition-[background-color,transform] duration-200 ease-snap w-full";

  return (
    <div className={wrapper}>
      {!fixedProperty && (
        <div className={"grid gap-3 mb-3 " + (destinationStays.length > 1 ? "grid-cols-2" : "grid-cols-1")}>
          <div className="flex flex-col min-w-0">
            <label htmlFor={uid + "-dest"} className={labelClass}>Destination</label>
            <select
              id={uid + "-dest"}
              value={destinationSlug}
              onChange={function (e) {
                setDestOverride(e.target.value);
                setPropOverride("");
                update({ destination: e.target.value, property: "" });
              }}
              className={fieldClass}
            >
              {operational.map(function (d) {
                return <option key={d.slug} value={d.slug}>{d.name}</option>;
              })}
            </select>
          </div>
          {destinationStays.length > 1 && (
            <div className="flex flex-col min-w-0">
              <label htmlFor={uid + "-stay"} className={labelClass}>Stay</label>
              <select
                id={uid + "-stay"}
                value={selectedStay ? selectedStay.slug : ""}
                onChange={function (e) {
                  setPropOverride(e.target.value);
                  update({ property: e.target.value });
                }}
                className={fieldClass}
              >
                <option value="">Any stay</option>
                {destinationStays.map(function (p) {
                  return <option key={p.slug} value={p.slug}>{p.name}</option>;
                })}
              </select>
            </div>
          )}
        </div>
      )}

      {fixedProperty && fixedProperty.hostexListingId && !calendarFailed ? (
        <AvailabilityCalendar listingId={fixedProperty.hostexListingId} trip={trip} update={update} today={today} onFail={function () { setCalendarFailed(true); }} />
      ) : null}
      <DateGuestFields
        trip={trip}
        update={update}
        today={today}
        maxGuests={fixedProperty ? fixedProperty.maxGuests : undefined}
        hideDates={!!(fixedProperty && fixedProperty.hostexListingId && !calendarFailed)}
      />

      <div className="min-h-[1.25rem] mt-3 mb-3 text-sm" aria-live="polite">
        {dateError ? (
          <p role="alert" className="text-burgundy font-medium">{dateError}</p>
        ) : (
          <p className="text-charcoal-soft">{hasRange || trip.checkIn ? tripSummary({ ...trip, guests: guests }) : (hostexId ? "Tap your check-in and check-out dates to see the total." : anyHostexHere ? "Add your dates to see live prices, or browse all stays now." : "Add dates to get an exact answer, or send guests only and we’ll suggest dates.")}</p>
        )}
        {fitNote && !dateError ? <p className="text-charcoal-muted text-xs mt-1">{fitNote}</p> : null}
      </div>

      {(function () {
        if (dateError) {
          return (
            <button type="button" aria-disabled="true" onClick={function () { document.getElementById(uid + "-dest")?.focus(); }} className={ctaClass + " opacity-60 cursor-not-allowed"}>
              Fix the dates above to continue
            </button>
          );
        }
        const waLink = (label: string, primary: boolean) => (
          <a
            href={buildWhatsAppUrl(buildMessage(), waRef)}
            // Context for click tracking (components/WhatsAppClickTracker.tsx). Booking details only, no personal data.
            data-wa-ref={waRef}
            data-wa-cta="availability"
            data-wa-destination={selectedStay ? selectedStay.slug : destinationSlug}
            data-wa-check-in={trip.checkIn}
            data-wa-check-out={trip.checkOut}
            data-wa-guests={String(guests)}
            target="_blank"
            rel="noopener"
            className={primary ? ctaClass : "flex items-center justify-center min-h-[44px] mt-1 text-sm font-semibold text-burgundy underline decoration-burgundy/30 underline-offset-4 hover-fine:decoration-burgundy"}
          >
            {label}
          </a>
        );

        // A specific Hostex stay: live price, then straight to Hostex checkout.
        if (hostexId) {
          if (!hasRange) {
            return (
              <>
                <button type="button" aria-disabled="true" className={ctaClass + " opacity-60 cursor-not-allowed"}>{trip.checkIn ? "Choose your check-out date" : "Choose dates to book"}</button>
                {waLink("Or ask us on WhatsApp", false)}
              </>
            );
          }
          if (q.status === "loading" || q.status === "idle") {
            return <button type="button" aria-disabled="true" aria-busy="true" className={ctaClass + " opacity-80 cursor-wait"}>Checking live price…</button>;
          }
          if (q.status === "ready" && q.data && q.data.available && q.data.ratePlanId) {
            return (
              <>
                <p className="text-sm text-charcoal mb-2">
                  <span className="font-display text-[1.35rem]">{"₹" + q.data.totalStr}</span>
                  <span className="text-charcoal-soft">{" total · ₹" + q.data.averageStr + " / night"}</span>
                </p>
                {PAYU_ON && selectedStay ? (
                  <a
                    href={"/checkout?" + new URLSearchParams({ stay: selectedStay.slug, in: trip.checkIn, out: trip.checkOut, g: String(guests) }).toString()}
                    data-book-cta="payu-checkout"
                    data-book-property={selectedStay.slug}
                    className={ctaClass}
                  >
                    {"Book now · Pay ₹" + q.data.totalStr}
                  </a>
                ) : (
                  <a
                    href={hostexCheckoutUrl(hostexId, q.data.ratePlanId, trip.checkIn, trip.checkOut, guests)}
                    data-book-cta="hostex-checkout"
                    data-book-property={selectedStay ? selectedStay.slug : ""}
                    className={ctaClass}
                  >
                    Book now
                  </a>
                )}
                {waLink("Questions first? Ask us on WhatsApp", false)}
              </>
            );
          }
          if (q.status === "ready") {
            return (
              <>
                <p role="status" className="text-sm text-burgundy font-medium mb-2">Not available for these dates. Pick other dates above, or book another stay.</p>
                <Link href={hostexSearchPath(trip.checkIn, trip.checkOut, guests)} data-book-cta="hostex-search-unavailable" className={ctaClass}>Book now</Link>
                {waLink("Or ask us on WhatsApp", false)}
              </>
            );
          }
          // Couldn't reach Hostex: let them pick on the booking page instead.
          return (
            <>
              <Link href={hostexSearchPath(trip.checkIn, trip.checkOut, guests)} className={ctaClass}>Continue to booking</Link>
              {waLink("Or ask us on WhatsApp", false)}
            </>
          );
        }

        // Any stay in a destination with Hostex stays: open our booking results for these dates.
        if (!selectedStay && anyHostexHere && hasRange) {
          return (
            <>
              <Link href={hostexSearchPath(trip.checkIn, trip.checkOut, guests)} data-book-cta="hostex-search" className={ctaClass}>See available stays &amp; prices</Link>
              {waLink("Or ask us on WhatsApp", false)}
            </>
          );
        }

        // No dates yet, but this place has bookable stays: lead with live prices, WhatsApp as the backup.
        if (!selectedStay && anyHostexHere) {
          return (
            <>
              <Link href="/book" data-book-cta="hostex-browse" className={ctaClass}>See stays &amp; live prices</Link>
              {waLink("Or ask us on WhatsApp", false)}
            </>
          );
        }

        return waLink("Check Availability via WhatsApp", true);
      })()}

      {fixedProperty && fixedProperty.hostexListingId ? null : fixedProperty ? (
        <a
          href={fixedProperty.hotelSpiderBookingUrl || bookingEngine.generalUrl}
          target="_blank"
          rel="noopener"
          className="flex items-center justify-center min-h-[48px] mt-2 text-center border border-burgundy text-burgundy font-semibold py-3 px-4 rounded-sm hover-fine:bg-burgundy hover-fine:text-ivory active:scale-[0.98] transition-[background-color,color,transform] duration-200 ease-snap w-full"
        >
          {fixedProperty.hotelSpiderBookingUrl ? "Check Live Price & Book" : "Browse Bookable Rooms"}
        </a>
      ) : destination && !fixedProperty ? (
        <Link href={"/destinations/" + destination.slug} className="flex items-center justify-center min-h-[44px] mt-1 text-sm font-semibold text-burgundy underline decoration-burgundy/30 underline-offset-4 hover-fine:decoration-burgundy transition-colors">
          {"See all stays in " + destination.name + " →"}
        </Link>
      ) : null}

      {hostexId || anyHostexHere ? (
        <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-charcoal-muted" aria-label="Why book direct">
          <li><span className="text-sage" aria-hidden>{"\u2713 "}</span>No OTA fees</li>
          <li><span className="text-sage" aria-hidden>{"\u2713 "}</span>420+ Airbnb reviews</li>
          <li><span className="text-sage" aria-hidden>{"\u2713 "}</span>Real people on WhatsApp</li>
        </ul>
      ) : (
        <p className="text-xs text-center text-charcoal-muted mt-3">We reply directly {"\u2014"} no OTA fees, real-time human answers</p>
      )}
    </div>
  );
}
