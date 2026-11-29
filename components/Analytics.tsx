"use client";
import { useEffect, useRef } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { GA_ID, META_PIXEL_ID, ANALYTICS_ON, track } from "@/lib/analytics";

// Loads GA4 and the Meta Pixel (only if their IDs are set) and records:
//  - page views, including moves between pages without a full reload
//  - WhatsApp clicks            → GA4 "generate_lead" / Meta "Contact"
//  - reaching /checkout         → GA4 "begin_checkout" / Meta "InitiateCheckout"
//  - a property page view       → GA4 "view_item" / Meta "ViewContent"
// Paid bookings are recorded on the confirmation page (components/PurchaseTracker.tsx).
// Page paths only, never query strings: checkout links carry guest details.
export default function Analytics() {
  const pathname = usePathname() || "/";
  const first = useRef(true);

  useEffect(function () {
    if (!ANALYTICS_ON) return;
    if (first.current) {
      first.current = false; // the first page view is sent by the loaders below
    } else {
      try { if (GA_ID && window.gtag) window.gtag("event", "page_view", { page_path: pathname, page_location: window.location.origin + pathname }); } catch {}
      try { if (META_PIXEL_ID && window.fbq) window.fbq("track", "PageView"); } catch {}
    }
    if (pathname.startsWith("/checkout")) track("begin_checkout", "InitiateCheckout", { currency: "INR" });
    const m = pathname.match(/^\/properties\/([^/]+)/);
    if (m) track("view_item", "ViewContent", { item_id: m[1] });
  }, [pathname]);

  useEffect(function () {
    if (!ANALYTICS_ON) return;
    function onClick(e: MouseEvent) {
      try {
        if (e.type === "auxclick" && e.button !== 1) return;
        const t = e.target as Element | null;
        const link = t && t.closest ? (t.closest('a[href*="wa.me/"]') as HTMLAnchorElement | null) : null;
        if (!link) return;
        track("generate_lead", "Contact", { method: "whatsapp", cta: link.dataset.waCta || "", page: window.location.pathname });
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
  const firstPath = "window.location.origin + window.location.pathname";
  return (
    <>
      {GA_ID ? (
        <>
          <Script src={"https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA_ID)} strategy="afterInteractive" />
          <Script id="ga4-init" strategy="afterInteractive">
            {"window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config'," + JSON.stringify(GA_ID) + ",{page_location:" + firstPath + "});"}
          </Script>
        </>
      ) : null}
      {META_PIXEL_ID ? (
        <Script id="meta-pixel" strategy="afterInteractive">
          {"!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init'," + JSON.stringify(META_PIXEL_ID) + ");fbq('track','PageView');"}
        </Script>
      ) : null}
    </>
  );
}
