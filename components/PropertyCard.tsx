import React from "react";
import Link from "next/link";
import { Property } from "@/config/properties.config";
import { destinations } from "@/config/destinations.config";
import { isPropertyPlacementVerified } from "@/config/locations.config";
import SaveStayButton from "@/components/SaveStayButton";
import StayCardPrice from "@/components/StayCardPrice";
import FallbackImage from "@/components/immersive/FallbackImage";
import type { SceneSlug } from "@/components/immersive/DestinationScene";

// Editorial card: photograph first, then place, name and a single quiet call to action.
export default function PropertyCard({ property, photo, initialBase }: { property: Property; photo?: string; initialBase?: number }) {
  // Location label from existing destination data (Week 3: UX-011).
  const destination = destinations.find(function (d) { return d.slug === property.destinationSlug; });
  // No city label where Hotel-Spider does not confirm the room's placement (the "Alwar"-named rooms).
  const locationLabel = destination ? (isPropertyPlacementVerified(property.slug, destination.slug) ? destination.name + ", " + destination.state : destination.state) : "";

  // Short, verified facts for the card: guest capacity from the booking engine, then up to two amenities
  // (skipping the engine's long "...individually controlled in room" variant, which repeats air conditioning).
  const cardFacts = (property.maxGuests ? ["Up to " + property.maxGuests + " guests"] : []).concat(
    property.amenities.filter(function (a) { return a.indexOf("individually controlled") === -1; }).slice(0, property.maxGuests ? 2 : 3)
  );
  return React.createElement("div", { className: "relative h-full" },
  React.createElement(Link, {
    href: "/properties/" + property.slug,
    className: "property-card city-" + property.destinationSlug + " group flex flex-col h-full",
  },
    React.createElement("div", { className: "relative aspect-[4/3] sm:aspect-[4/5] w-full overflow-hidden rounded-sm bg-sand" },
      React.createElement(FallbackImage, {
        src: photo || property.heroImage,
        alt: property.name,
        sizes: "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw",
        scene: destination && isPropertyPlacementVerified(property.slug, destination.slug) ? (destination.slug as SceneSlug) : undefined,
        className: "object-cover transition-transform duration-700 ease-snap group-hover-fine:scale-[1.04]",
      }),
      React.createElement("div", { className: "absolute top-3 left-3 right-3 flex items-start justify-between gap-2" },
        React.createElement("span", { className: "text-[11px] font-semibold tracking-wide bg-ivory/95 text-charcoal px-2.5 py-1 rounded-sm" }, property.propertyType),
        React.createElement("span", { className: "text-[11px] font-semibold bg-ivory/95 text-burgundy px-2.5 py-1 rounded-sm" }, "★ Superhost")
      )
    ),
    React.createElement("div", { className: "flex flex-col flex-1 pt-4" },
      locationLabel && React.createElement("p", { className: "text-xs font-medium text-sage mb-1" }, locationLabel),
      React.createElement("h3", { className: "font-display text-[1.75rem] leading-tight text-charcoal group-hover-fine:text-burgundy transition-colors" }, property.name),
      cardFacts.length > 0 && React.createElement("p", { className: "text-sm text-charcoal-soft mt-1.5" }, cardFacts.join(" · ")),
      property.hostexListingId && React.createElement(StayCardPrice, { listingId: property.hostexListingId, maxGuests: property.maxGuests, initialBase: initialBase }),
      React.createElement("div", { className: "mt-auto pt-4 flex items-center justify-between gap-3 border-b border-line pb-3" },
        React.createElement("span", { className: "text-xs text-charcoal-muted" }, "Book direct · No OTA fees"),
        React.createElement("span", { className: "inline-flex items-center gap-1 text-sm font-semibold text-burgundy" },
          "Availability & pricing",
          React.createElement("span", { "aria-hidden": true, className: "transition-transform duration-200 group-hover-fine:translate-x-0.5" }, "→")
        )
      )
    )
  ),
  // Save-to-shortlist sits over the photo's lower corner, outside the link so the two controls never nest.
  React.createElement("div", { className: "absolute right-3 top-12 sm:top-[3.25rem]" }, React.createElement(SaveStayButton, { slug: property.slug, name: property.name }))
  );
}
