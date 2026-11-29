"use client";
import { useEffect, useMemo, useState } from "react";
import { Trip, addDays, fromISO, toISO } from "@/lib/trip";
import { fetchHostexBasePrice, fetchHostexBookedDates, formatINR } from "@/lib/hostex";

// Month calendar for one Hostex stay: booked nights are struck through, free ones can be tapped.
// First tap sets check-in, second sets check-out (a stay can't run across a booked night).
// Hostex gives availability per date but not a price per night, so the header shows the base
// "from" price; the exact total for the chosen dates appears below the calendar.
const WEEK = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const MONTHS_AHEAD = 12;

function monthStart(iso: string): string { return iso.slice(0, 8) + "01"; }
function addMonths(first: string, n: number): string {
  const d = fromISO(first);
  d.setMonth(d.getMonth() + n, 1);
  return toISO(d);
}

export default function AvailabilityCalendar({
  listingId,
  trip,
  update,
  today,
  onFail,
}: {
  listingId: string;
  trip: Trip;
  update: (patch: Partial<Trip>) => void;
  today: string;
  onFail?: () => void;
}) {
  const [booked, setBooked] = useState<Set<string> | null>(null);
  const [failed, setFailed] = useState(false);
  const [base, setBase] = useState<number | null>(null);
  const [month, setMonth] = useState("");

  useEffect(function () {
    if (!today) return;
    setMonth(monthStart(trip.checkIn && trip.checkIn >= today ? trip.checkIn : today));
    const ctrl = new AbortController();
    fetchHostexBookedDates(listingId, today, addDays(today, 366), ctrl.signal)
      .then(function (d) { setBooked(new Set(d)); })
      .catch(function () { if (!ctrl.signal.aborted) { setFailed(true); if (onFail) onFail(); } });
    fetchHostexBasePrice(listingId).then(setBase);
    return function () { ctrl.abort(); };
  }, [listingId, today]); // eslint-disable-line react-hooks/exhaustive-deps

  const firstMonth = today ? monthStart(today) : "";
  const lastMonth = firstMonth ? addMonths(firstMonth, MONTHS_AHEAD - 1) : "";

  const cells = useMemo(function () {
    if (!month) return [] as (string | null)[];
    const first = fromISO(month);
    const lead = (first.getDay() + 6) % 7; // Monday first
    const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const out: (string | null)[] = [];
    for (let i = 0; i < lead; i++) out.push(null);
    for (let d = 1; d <= days; d++) out.push(month.slice(0, 8) + String(d).padStart(2, "0"));
    return out;
  }, [month]);

  if (failed) return null; // the date fields below still work
  if (!month) return <div className="h-[340px]" aria-hidden="true" />;

  const choosingOut = !!trip.checkIn && !trip.checkOut;
  const isBooked = function (iso: string) { return !!booked && booked.has(iso); };
  const rangeClear = function (from: string, to: string) {
    for (let d = from; d < to; d = addDays(d, 1)) if (isBooked(d)) return false;
    return true;
  };

  function pick(iso: string) {
    if (trip.checkIn && !trip.checkOut && iso > trip.checkIn && rangeClear(trip.checkIn, iso)) {
      update({ checkOut: iso });
    } else if (!isBooked(iso)) {
      update({ checkIn: iso, checkOut: "" });
    }
  }

  const label = fromISO(month).toLocaleDateString("en-IN", { month: "long", year: "numeric" });

  return (
    <div className="mb-4">
      <div className="flex items-center justify-between gap-2 mb-2">
        <button type="button" aria-label="Previous month" disabled={month <= firstMonth} onClick={function () { setMonth(addMonths(month, -1)); }} className="w-10 h-10 flex items-center justify-center rounded-full text-burgundy hover-fine:bg-sand disabled:opacity-25 active:scale-90 transition-[background-color,transform]">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
        </button>
        <div className="text-center">
          <p className="font-semibold text-charcoal" aria-live="polite">{label}</p>
          {base ? <p className="text-xs text-charcoal-soft">{"From ₹" + formatINR(base) + " / night"}</p> : null}
        </div>
        <button type="button" aria-label="Next month" disabled={month >= lastMonth} onClick={function () { setMonth(addMonths(month, 1)); }} className="w-10 h-10 flex items-center justify-center rounded-full text-burgundy hover-fine:bg-sand disabled:opacity-25 active:scale-90 transition-[background-color,transform]">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
        </button>
      </div>

      <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-charcoal-muted mb-1" aria-hidden="true">
        {WEEK.map(function (w) { return <span key={w}>{w}</span>; })}
      </div>
      <div className="grid grid-cols-7 gap-y-1" role="grid" aria-label={"Availability for " + label}>
        {cells.map(function (iso, i) {
          if (!iso) return <span key={"e" + i} />;
          const past = iso < today;
          const taken = isBooked(iso);
          const isIn = iso === trip.checkIn;
          const isOut = iso === trip.checkOut;
          const inRange = !!(trip.checkIn && trip.checkOut && iso > trip.checkIn && iso < trip.checkOut);
          // While choosing check-out, a booked date can still be the check-out day if the nights before it are free.
          const canBeOut = choosingOut && iso > trip.checkIn && rangeClear(trip.checkIn, iso);
          const disabled = past || !booked || (taken && !canBeOut);
          const day = Number(iso.slice(8));
          const cls =
            isIn || isOut ? "bg-burgundy text-ivory font-semibold"
            : inRange ? "bg-burgundy/15 text-charcoal"
            : past ? "text-charcoal-muted/40"
            : taken && !canBeOut ? "text-charcoal-muted/50 line-through"
            : "text-charcoal hover-fine:bg-sand";
          return (
            <button
              key={iso}
              type="button"
              disabled={disabled}
              aria-pressed={isIn || isOut}
              aria-label={fromISO(iso).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }) + (taken ? ", booked" : past ? "" : ", available")}
              onClick={function () { pick(iso); }}
              className={"h-10 rounded-sm text-sm tabular-nums transition-colors disabled:cursor-not-allowed " + cls}
            >
              {day}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 mt-2 text-[11px] text-charcoal-muted">
        <span><span className="line-through">12</span> booked {"·"} tap a date to {choosingOut ? "choose check-out" : "choose check-in"}</span>
        {trip.checkIn ? (
          <button type="button" onClick={function () { update({ checkIn: "", checkOut: "" }); }} className="min-h-[32px] underline underline-offset-4 decoration-line hover-fine:text-burgundy">Clear dates</button>
        ) : null}
      </div>
    </div>
  );
}
