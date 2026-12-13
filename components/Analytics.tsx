"use client";
import { useEffect, useRef } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { GA_ID, META_PIXEL_ID, ANALYTICS_ON, initGoogleAnalytics, track } from "@/lib/analytics";

// Loads GA4 and the Meta Pixel (only if their IDs are set) and records:
//  - page views, including moves between pages without a full reload
//  - WhatsApp link clicks → GA4 "whatsapp_click" (intent, not a submitted enquiry) / Meta "Contact"
//  - third-party booking links → GA4 "booking_engine_click" (no booking confirmation)
//  - clicking Book now → GA4 "book_now_click" (intent only); rendering the valid native checkout form → "begin_checkout" / Meta "InitiateCheckout"
//  - a property page view       → GA4 "view_item" / Meta "ViewContent"
// Paid bookings are recorded on the confirmation page (components/PurchaseTracker.tsx).
// Page URLs keep only allowlisted campaign tags; checkout and WhatsApp link details are excluded.
export default function Analytics() {
  const pathname = usePathname() || "/";
  const first = useRef(true);

  useEffect(function () {
    if (!ANALYTICS_ON) return;
    try { initGoogleAnalytics(); } catch {}
    track("page_view", null);
    if (first.current) {
      first.current = false; // Meta’s loader sends the initial page view.
    } else {
      try { if (META_PIXEL_ID && window.fbq) window.fbq("track", "PageView"); } catch {}
    }
    const m = pathname.match(/^\/properties\/([a-z0-9-]+)$/);
    if (m) track("view_item", "ViewContent", { item_id: m[1], items: [{ item_id: m[1] }] });
    const checkoutForm = document.querySelector<HTMLFormElement>('form[data-checkout-form="native"]');
    if (checkoutForm) {
      const property = /^[a-z0-9-]{1,80}$/.test(checkoutForm.dataset.bookProperty || "") ? checkoutForm.dataset.bookProperty : undefined;
      track("begin_checkout", "InitiateCheckout", { currency: "INR", item_id: property, items: property ? [{ item_id: property }] : undefined });
    }
  }, [pathname]);

  useEffect(function () {
    if (!ANALYTICS_ON) return;
    function onClick(e: MouseEvent) {
      try {
        if (!e.isTrusted || (e.type === "auxclick" && e.button !== 1)) return;
        const t = e.target as Element | null;
        const link = t?.closest?.<HTMLAnchorElement>("a[href]");
        if (!link) return;
        const url = new URL(link.href);
        const cta = link.dataset.bookCta || "";
        const property = /^[a-z0-9-]{1,80}$/.test(link.dataset.bookProperty || "") ? link.dataset.bookProperty : undefined;
        if (url.hostname === "wa.me" || url.hostname === "api.whatsapp.com") {
          if (window.location.pathname.startsWith("/booking/")) return; // post-payment support is not enquiry intent
          const waCta = link.dataset.waCta || "";
          track("whatsapp_click", "Contact", { method: "whatsapp", cta: /^[a-z0-9_-]{1,64}$/i.test(waCta) ? waCta : undefined });
        } else if (url.origin === window.location.origin && url.pathname === "/checkout" && cta.startsWith("payu-checkout")) {
          track("book_now_click", null, { currency: "INR", item_id: property, items: property ? [{ item_id: property }] : undefined });
        } else if (url.hostname === "reservations.hotel-spider.com" || cta.startsWith("hostex-checkout")) {
          track("booking_engine_click", null, { provider: cta.startsWith("hostex-checkout") ? "hostex" : "hotel_spider", item_id: property });
        }
      } catch {}
    }
    document.addEventListener("click", onClick, { capture: true, passive: true });
    document.addEventListener("auxclick", onClick, { capture: true, passive: true });
    return function () {
      document.removeEventListener("click", onClick, { capture: true } as EventListenerOptions);
      document.removeEventListener("auxclick", onClick, { capture: true } as EventListenerOptions);
    };
  }, []);

  if (!ANALYTICS_ON) return null;
  return (
    <>
      {GA_ID ? (
        <Script src={"https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA_ID)} strategy="afterInteractive" />
      ) : null}
      {META_PIXEL_ID ? (
        <Script id="meta-pixel" strategy="afterInteractive">
          {"!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init'," + JSON.stringify(META_PIXEL_ID) + ");fbq('track','PageView');"}
        </Script>
      ) : null}
    </>
  );
}
