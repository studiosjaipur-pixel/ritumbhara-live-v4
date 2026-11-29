"use client";
import { useEffect, useState } from "react";
import { useTrip } from "@/lib/useTrip";
import { useHostexQuote } from "@/lib/useHostexQuote";
import { fetchHostexBasePrice, formatINR } from "@/lib/hostex";
import { todayISO } from "@/lib/trip";

// Price and availability line on a stay card. With the visitor's dates: "Available · ₹3,050 total" or
// "Booked for your dates". Without dates: the base "From ₹1,525 / night". Hostex stays only.
export default function StayCardPrice({ listingId, maxGuests }: { listingId: string; maxGuests?: number }) {
  const [trip] = useTrip();
  const [today, setToday] = useState("");
  const [base, setBase] = useState<number | null>(null);
  useEffect(function () { setToday(todayISO()); }, []);

  const guests = maxGuests ? Math.min(trip.guests, maxGuests) : trip.guests;
  const hasRange = !!(today && trip.checkIn && trip.checkOut && trip.checkIn >= today && trip.checkOut > trip.checkIn);
  const quote = useHostexQuote(listingId, trip.checkIn, trip.checkOut, guests, hasRange);

  useEffect(function () {
    if (hasRange) return;
    let live = true;
    fetchHostexBasePrice(listingId).then(function (b) { if (live) setBase(b); });
    return function () { live = false; };
  }, [listingId, hasRange]);

  let content: React.ReactNode = null;
  if (hasRange) {
    if (quote.status === "ready" && quote.data && quote.data.available) {
      content = (
        <>
          <span className="text-sage font-semibold">Available</span>
          <span className="text-charcoal">{" · ₹" + quote.data.totalStr + " total"}</span>
        </>
      );
    } else if (quote.status === "ready") {
      content = <span className="text-charcoal-muted">Booked for your dates</span>;
    } else if (quote.status === "loading") {
      content = <span className="text-charcoal-muted">Checking your dates…</span>;
    }
  } else if (base) {
    content = (
      <>
        <span className="text-charcoal-soft">From </span>
        <span className="font-semibold text-charcoal">{"₹" + formatINR(base)}</span>
        <span className="text-charcoal-soft"> / night</span>
      </>
    );
  }

  return <p className="text-sm mt-2 min-h-[1.25rem]" aria-live="polite">{content}</p>;
}
