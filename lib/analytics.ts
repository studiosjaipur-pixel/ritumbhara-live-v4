// Google Analytics 4 and Meta Pixel. Both stay OFF unless their ID is set in Vercel:
//   NEXT_PUBLIC_GA_ID          e.g. G-XXXXXXXXXX
//   NEXT_PUBLIC_META_PIXEL_ID  e.g. 123456789012345
// Every call is wrapped so a tracking error can never break a click, a page or the checkout.

export const GA_ID = (process.env.NEXT_PUBLIC_GA_ID || "").trim();
export const META_PIXEL_ID = (process.env.NEXT_PUBLIC_META_PIXEL_ID || "").trim();
export const ANALYTICS_ON = Boolean(GA_ID || META_PIXEL_ID);

type Params = Record<string, string | number | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

// GA4 event name, Meta standard event name, shared params.
export function track(gaEvent: string, metaEvent: string | null, params: Params = {}) {
  try {
    if (GA_ID && typeof window.gtag === "function") window.gtag("event", gaEvent, params);
  } catch {}
  try {
    if (META_PIXEL_ID && metaEvent && typeof window.fbq === "function") {
      const meta: Params = {};
      if (params.value !== undefined) meta.value = params.value;
      if (params.currency) meta.currency = params.currency;
      if (params.item_id) meta.content_ids = String(params.item_id);
      window.fbq("track", metaEvent, meta, params.transaction_id ? { eventID: String(params.transaction_id) } : undefined);
    }
  } catch {}
}
