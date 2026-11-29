"use client";
import { useEffect, useState } from "react";
import { HostexQuote, fetchHostexQuote } from "@/lib/hostex";

export type QuoteState = { status: "idle" | "loading" | "ready" | "error"; data?: HostexQuote };

// Live Hostex price/availability for one listing and date range. "idle" when there is nothing to look up.
export function useHostexQuote(listingId: string | undefined, checkIn: string, checkOut: string, adults: number, enabled: boolean): QuoteState {
  const key = enabled && listingId && checkIn && checkOut && checkOut > checkIn ? [listingId, checkIn, checkOut, adults].join("|") : "";
  const [state, setState] = useState<{ key: string } & QuoteState>({ key: "", status: "idle" });

  useEffect(function () {
    if (!key || !listingId) return;
    const ctrl = new AbortController();
    setState({ key: key, status: "loading" });
    const t = setTimeout(function () {
      fetchHostexQuote(listingId, checkIn, checkOut, adults, ctrl.signal)
        .then(function (data) { setState({ key: key, status: "ready", data: data }); })
        .catch(function () { if (!ctrl.signal.aborted) setState({ key: key, status: "error" }); });
    }, 250);
    return function () { clearTimeout(t); ctrl.abort(); };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!key) return { status: "idle" };
  if (state.key !== key) return { status: "loading" };
  return { status: state.status, data: state.data };
}
