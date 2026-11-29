import Link from "next/link";
import { Property } from "@/config/properties.config";
import { destinations } from "@/config/destinations.config";
import { isPropertyPlacementVerified } from "@/config/locations.config";
import { getHostexCardData } from "@/lib/hostex-server";
import { plural } from "@/lib/trip";
import FallbackImage from "@/components/immersive/FallbackImage";
import SaveStayButton from "@/components/SaveStayButton";
import StayCardPrice from "@/components/StayCardPrice";
import Reveal from "@/components/Reveal";

// Homepage "Featured Properties" in the same style as the /book results: wide photo, the listing's title,
// rooms and beds, and the nightly price on the right. Details come from Hostex (cached hourly); if Hostex
// can't be reached, the card falls back to our own name, photo and capacity.
export default async function FeaturedStays({ stays }: { stays: Property[] }) {
  const data = await Promise.all(stays.map(function (p) { return p.hostexListingId ? getHostexCardData(p.hostexListingId) : Promise.resolve(null); }));

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
      {stays.map(function (p, i) {
        const h = data[i];
        const destination = destinations.find(function (d) { return d.slug === p.destinationSlug; });
        const place = destination && isPropertyPlacementVerified(p.slug, destination.slug) ? destination.name + ", India" : destination ? destination.state + ", India" : "";
        const guests = (h && h.guests) || p.maxGuests;
        const facts = [
          guests ? plural(guests, "guest") : "",
          // Our own bedroom count wins: Hostex reports 1 for some multi-bedroom stays.
          p.bedrooms !== undefined ? plural(p.bedrooms, "bedroom") : h && h.bedrooms !== undefined ? plural(h.bedrooms, "bedroom") : "",
          h && h.beds ? plural(h.beds, "bed") : "",
          h && h.baths !== undefined ? plural(h.baths, "bath") : "",
        ].filter(Boolean);
        const title = h && h.title ? h.title : p.name;
        return (
          <Reveal key={p.slug} delay={i * 90}>
            <div className="relative h-full">
              <Link href={"/properties/" + p.slug} className="group flex flex-col h-full">
                <div className="relative aspect-[5/3] w-full overflow-hidden rounded-xl bg-sand">
                  <FallbackImage
                    src={(h && h.photo) || p.heroImage}
                    alt={p.name}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-[250ms] ease-snap group-hover-fine:scale-[1.03]"
                  />
                  <span className="absolute top-3 left-3 text-[11px] font-semibold bg-ivory/95 text-burgundy px-2.5 py-1 rounded-sm">{"★"} Superhost</span>
                </div>
                <div className="flex flex-col flex-1 pt-3.5">
                  <h3 className="text-[1.05rem] leading-snug font-medium text-charcoal group-hover-fine:text-burgundy transition-colors line-clamp-2">{title}</h3>
                  <p className="flex items-center gap-1 text-sm text-charcoal-soft mt-1">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" /></svg>
                    {p.name + (place ? " · " + place : "")}
                  </p>
                  {facts.length > 0 && <p className="text-sm text-charcoal-soft mt-2">{facts.join(" · ")}</p>}
                  <div className="mt-auto pt-2 flex items-end justify-between gap-3">
                    <span className="text-sm text-charcoal-soft">{(h && h.placeType) || p.propertyType}</span>
                    {p.hostexListingId ? (
                      <StayCardPrice listingId={p.hostexListingId} maxGuests={p.maxGuests} variant="compact" initialBase={h && h.basePrice ? h.basePrice : undefined} />
                    ) : null}
                  </div>
                </div>
              </Link>
              <div className="absolute right-3 top-3">
                <SaveStayButton slug={p.slug} name={p.name} />
              </div>
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}
