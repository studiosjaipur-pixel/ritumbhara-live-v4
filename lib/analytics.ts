// GA4 and Meta are off unless their own public IDs are configured in Vercel.
export const GA_ID = (process.env.NEXT_PUBLIC_GA_ID || "").trim();
export const META_PIXEL_ID = (process.env.NEXT_PUBLIC_META_PIXEL_ID || "").trim();
export const ANALYTICS_ON = Boolean(GA_ID || META_PIXEL_ID);

type Item = { item_id: string; price?: number; quantity?: number };
type Params = Record<string, string | number | Item[] | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

const CAMPAIGN_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "utm_id"];

// No fragments, checkout query parameters, WhatsApp URLs, guest fields or payment references.
export function gaPageLocation(href: string): string {
  const url = new URL(href);
  const campaign = new URLSearchParams();
  for (const key of CAMPAIGN_KEYS) {
    const value = url.searchParams.get(key);
    if (value && /^[a-z0-9][a-z0-9 _.-]{0,79}$/i.test(value) && !/\d{7,}/.test(value)) campaign.set(key, value);
  }
  return url.origin + url.pathname + (campaign.size ? "?" + campaign : "");
}

function gaReferrer(referrer: string): string {
  try {
    const url = new URL(referrer);
    return url.protocol === "https:" || url.protocol === "http:" ? url.origin : "";
  } catch {
    return "";
  }
}

let googleConfigured = false;

export function initGoogleAnalytics() {
  if (!GA_ID || googleConfigured) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer?.push(arguments); };
  window.gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
  window.gtag("js", new Date());
  window.gtag("config", GA_ID, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: gaPageLocation(window.location.href),
    page_referrer: gaReferrer(document.referrer),
  });
  googleConfigured = true;
}

export function track(gaEvent: string, metaEvent: string | null, params: Params = {}) {
  let queued = false;
  try {
    if (GA_ID && googleConfigured && typeof window.gtag === "function") {
      window.gtag("event", gaEvent, {
        ...params,
        send_to: GA_ID,
        page_location: gaPageLocation(window.location.href),
        page_referrer: gaReferrer(document.referrer),
      });
      queued = true;
    }
  } catch {}
  try {
    if (META_PIXEL_ID && metaEvent && typeof window.fbq === "function") {
      const meta: Params = {};
      if (params.value !== undefined) meta.value = params.value;
      if (params.currency) meta.currency = params.currency;
      if (params.item_id) meta.content_ids = String(params.item_id);
      window.fbq("track", metaEvent, meta, params.transaction_id ? { eventID: String(params.transaction_id) } : undefined);
      queued = true;
    }
  } catch {}
  return queued;
}
