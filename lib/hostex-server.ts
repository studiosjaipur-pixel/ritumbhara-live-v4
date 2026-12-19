// Server-side read of Hostex listing details for stay cards (title, photo, rooms, base price).
// Cached for an hour; returns null if Hostex can't be reached, so cards fall back to our own config.
import { HOSTEX_HOST_ID, HOSTEX_WIDGET_HOST } from "@/lib/hostex";

export interface HostexCardData {
  title: string;
  photo?: string;
  guests?: number;
  bedrooms?: number;
  beds?: number;
  baths?: number;
  placeType?: string;
  basePrice?: number; // rupees
  photos?: string[]; // full photo set, large size, in Hostex order
}

export async function getHostexCardData(listingId: string): Promise<HostexCardData | null> {
  try {
    const res = await fetch(HOSTEX_WIDGET_HOST + "/api/guest/listing/" + encodeURIComponent(listingId) + "?host_id=" + HOSTEX_HOST_ID + "&language=en", {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const j = await res.json();
    const d = j && j.error_code === 0 ? j.data : null;
    if (!d) return null;
    const photo = d.photos && d.photos[0] && d.photos[0].urls ? d.photos[0].urls.w960 || d.photos[0].urls.public : undefined;
    const beds = Array.isArray(d.beds) ? d.beds.reduce(function (n: number, b: { count?: number }) { return n + (b.count || 0); }, 0) : undefined;
    return {
      title: String(d.title || ""),
      photo: photo,
      guests: d.max_number_of_guests || undefined,
      bedrooms: typeof d.bedroom === "number" ? d.bedroom : undefined,
      beds: beds || undefined,
      baths: typeof d.bathroom === "number" ? d.bathroom : undefined,
      placeType: d.type_str || undefined,
      basePrice: d.base_price ? d.base_price / 100 : undefined,
      photos: Array.isArray(d.photos)
        ? d.photos.map(function (ph: { urls?: { w1440?: string; public?: string } }) { return ph.urls ? ph.urls.w1440 || ph.urls.public : undefined; }).filter(Boolean)
        : undefined,
    };
  } catch {
    return null;
  }
}

// Hostex cover photo and base nightly price for each stay, keyed by our property slug, in one
// fetch per stay. Prices are server rendered on cards so guests see a from price before picking
// dates, instead of a blank line while the browser fetches it.
export async function getHostexCardExtras(list: { slug: string; hostexListingId?: string }[]): Promise<{ photos: Record<string, string>; basePrices: Record<string, number> }> {
  const photos: Record<string, string> = {};
  const basePrices: Record<string, number> = {};
  await Promise.all(list.map(async function (p) {
    if (!p.hostexListingId) return;
    const d = await getHostexCardData(p.hostexListingId);
    if (d && d.photo) photos[p.slug] = d.photo;
    if (d && d.basePrice) basePrices[p.slug] = d.basePrice;
  }));
  return { photos: photos, basePrices: basePrices };
}

// Hostex cover photo for each stay, keyed by our property slug (stays without one are left out).
export async function getHostexPhotos(list: { slug: string; hostexListingId?: string }[]): Promise<Record<string, string>> {
  return (await getHostexCardExtras(list)).photos;
}
