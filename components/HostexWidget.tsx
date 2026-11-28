"use client";
import Script from "next/script";

// Hostex direct-booking widgets (Booking Site "ritumbhara.com", self-hosted, set up Nov 2026).
// Hostex rule: render these straight into the page, never inside an iframe.
// Bookings land in Hostex → Reservations. No payment account is connected yet, so guests send booking requests.
export const HOSTEX_WIDGET_ID =
  "eyJob3N0X2lkIjoiMTA1ODcyIiwid2lkZ2V0X2hvc3QiOiJodHRwczovL3cuaG9zdGV4Ym9va2luZy5zaXRlIn0=";
const HOSTEX_SCRIPT = "https://hostex.io/app/assets/js/hostex-widget.js?version=1795898224890";
export const HOSTEX_RESULT_PATH = "/book";

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      "hostex-booking-widget": { "listing-id": string; id: string };
      "hostex-search-widget": { "result-url": string; id: string };
      "hostex-search-result-widget": { id: string };
    }
  }
}

function HostexScript() {
  return <Script id="hostex-widget-js" src={HOSTEX_SCRIPT} type="module" strategy="afterInteractive" />;
}

export function HostexBookingWidget({ listingId }: { listingId: string }) {
  return (
    <>
      <HostexScript />
      <hostex-booking-widget listing-id={listingId} id={HOSTEX_WIDGET_ID}></hostex-booking-widget>
    </>
  );
}

export function HostexSearchWidget() {
  return (
    <>
      <HostexScript />
      <hostex-search-widget result-url={HOSTEX_RESULT_PATH} id={HOSTEX_WIDGET_ID}></hostex-search-widget>
    </>
  );
}

export function HostexSearchResults() {
  return (
    <>
      <HostexScript />
      <hostex-search-result-widget id={HOSTEX_WIDGET_ID}></hostex-search-result-widget>
    </>
  );
}
