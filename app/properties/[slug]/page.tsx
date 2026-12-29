import React from "react";
import Image from "next/image";
import { isPublicProperty, properties } from "@/config/properties.config";
import { destinations } from "@/config/destinations.config";
import { testimonials } from "@/config/testimonials.config";
import { getLocationDetails, isPropertyPlacementVerified } from "@/config/locations.config";
import { bookingEngine } from "@/config/booking.config";
import { notFound } from "next/navigation";
import Link from "next/link";
import PropertyBooking from "@/components/PropertyBooking";
import PropertyGallery from "@/components/PropertyGallery";
import FallbackImage from "@/components/immersive/FallbackImage";
import type { SceneSlug } from "@/components/immersive/DestinationScene";
import HeroPhotosButton from "@/components/HeroPhotosButton";
import SaveStayButton from "@/components/SaveStayButton";
import ShareStayButton from "@/components/ShareStayButton";
import { getHostexCardData } from "@/lib/hostex-server";

// Existing standalone landing pages with directions and FAQs for each destination (Week 3: UX-005, UX-012).
const travelGuides: Record<string, string> = {
  jaipur: "/serviced-apartments-jaipur",
  alwar: "/studios-in-alwar",
  sariska: "/stays-in-sariska",
};

type StayAnswer = { question: string; answer: string; guide?: { href: string; label: string } };

const stayAnswers: Record<string, StayAnswer> = {
  "villa-65-sariska": {
    question: "Is Villa 65 a private pool villa for six near Sariska?",
    answer: "Yes. Villa 65 is an entire three-bedroom villa in Dhanwala, Alwar district, with its own pool and garden. It sleeps up to six guests. If you are planning a safari, confirm the entry gate on your permit separately from your stay.",
    guide: { href: "/journal/where-to-stay-near-sariska", label: "Compare Sariska safari gates before your stay" },
  },
  "apartment-813": {
    question: "Where can a family of six stay together in Alwar?",
    answer: "Apartment 813 is a three-bedroom serviced penthouse at Wonder Megacity in Alwar that sleeps up to six guests. It has a terrace and a kitchenette.",
  },
  "studio-502-alwar": {
    question: "Does Studio 502 work for two guests?",
    answer: "Studio 502 sleeps up to two guests and has a private balcony. Confirm any specific amenities you need before booking.",
  },
  "studio-807-alwar": {
    question: "Which studio for two has mountain views in Alwar?",
    answer: "Studio 807 at Wonder Megacity is a top-floor studio for two with mountain views and Wi-Fi.",
  },
  "studio-808-alwar": {
    question: "Does Studio 808 have a kitchenette?",
    answer: "Yes. Studio 808 is a top-floor corner studio for two, with a kitchenette and mountain views.",
  },
  "studio-603-alwar": {
    question: "Does Studio 603 have a balcony?",
    answer: "Yes. Studio 603 is a studio for two with a Juliet balcony and Wi-Fi.",
  },
};

export function generateStaticParams() {
  return properties.map(function (p) { return { slug: p.slug }; });
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const property = properties.find(function (p) { return p.slug === params.slug; });
  if (!property) return {};
  if (!isPublicProperty(property)) return {
    title: property.name,
    description: "Property information and support for existing Ritumbhara guests.",
    robots: { index: false, follow: true },
  };
  const title = property.seoTitle || property.name;
  const description = property.seoDescription || property.description;
  // Link previews (WhatsApp, social) use the same Hostex cover photo as the page.
  const hx = property.hostexListingId ? await getHostexCardData(property.hostexListingId) : null;
  const shareImage = (hx && hx.photo) || property.heroImage;
  return {
    title: title,
    description: description,
    alternates: { canonical: "/properties/" + property.slug },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: "Ritumbhara",
      title: title,
      description: description,
      url: "/properties/" + property.slug,
      images: [{ url: shareImage }],
    },
    twitter: {
      card: "summary_large_image",
      title: title,
      description: description,
      images: [shareImage],
    },
  };
}

export default async function PropertyPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const property = properties.find(function (p) { return p.slug === params.slug; });
  if (!property) return notFound();
  const publicStay = isPublicProperty(property);
  const stayAnswer = publicStay ? stayAnswers[property.slug] : undefined;
  const destination = destinations.find(function (d) { return d.slug === property.destinationSlug; });
  // Hotel-Spider does not confirm where the "Alwar"-named rooms are, so their pages make no city claim:
  // no destination name, area, distances, destination links or destination-matched testimonial.
  const placementVerified = !!destination && isPropertyPlacementVerified(property.slug, destination.slug);
  const placeDestination = placementVerified ? destination : undefined;
  const matchingTestimonial = placeDestination ? testimonials.find(function (t) { return t.location.toLowerCase() === placeDestination.name.toLowerCase(); }) : undefined;

  const schemaLocation = placeDestination ? getLocationDetails(property.slug, placeDestination.slug) : undefined;
  // Site-wide stay terms apply to every stay bookable on this website (via Hostex/PayU) or on the old engine.
  const termsApply = !!(property.bookingEngineListed || property.hostexListingId);
  const engineCheckIn = bookingEngine.checkIn.split(/\s*\u2013\s*|\s*-\s*/)[0];

  const lodgingSchema = {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    "@id": "https://www.ritumbhara.com/properties/" + property.slug + "#lodging",
    name: property.name,
    description: property.description,
    image: property.heroImage,
    telephone: property.contact.phone,
    email: property.contact.email,
    url: "https://www.ritumbhara.com/properties/" + property.slug,
    address: placeDestination
      ? {
          "@type": "PostalAddress",
          streetAddress: schemaLocation && schemaLocation.streetAddress ? schemaLocation.streetAddress : undefined,
          addressLocality: schemaLocation && schemaLocation.locality ? schemaLocation.locality : placeDestination.name,
          addressRegion: placeDestination.state,
          addressCountry: "IN",
        }
      : undefined,
    amenityFeature: property.amenities.map(function (a) {
      return { "@type": "LocationFeatureSpecification", name: a, value: true };
    }),
    // Booking-engine terms apply only to rooms listed there.
    checkinTime: termsApply ? engineCheckIn : undefined,
    checkoutTime: termsApply ? bookingEngine.checkOut : undefined,
    occupancy: property.maxGuests ? { "@type": "QuantitativeValue", maxValue: property.maxGuests, unitText: "guests" } : undefined,
    numberOfRooms: property.bedrooms,
    sameAs: property.googleBusinessProfile ? [property.googleBusinessProfile] : undefined,
    // Verified facts only: the managing company and the property's existing Hotel Spider booking page.
    parentOrganization: { "@type": "Organization", "@id": "https://www.ritumbhara.com/#organization", name: "Ritumbhara", url: "https://www.ritumbhara.com" },
    potentialAction: property.hotelSpiderBookingUrl ? { "@type": "ReserveAction", target: property.hotelSpiderBookingUrl } : undefined,
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.ritumbhara.com" },
      { "@type": "ListItem", position: 2, name: "Destinations", item: "https://www.ritumbhara.com/destinations" },
      placeDestination ? { "@type": "ListItem", position: 3, name: placeDestination.name, item: "https://www.ritumbhara.com/destinations/" + placeDestination.slug } : null,
      { "@type": "ListItem", position: placeDestination ? 4 : 3, name: property.name, item: "https://www.ritumbhara.com/properties/" + property.slug },
    ].filter(Boolean),
  };

  const guideHref = placeDestination ? travelGuides[placeDestination.slug] : undefined;
  const location = placeDestination ? getLocationDetails(property.slug, placeDestination.slug) : undefined;
  const heroAlt = property.name + " \u2014 " + property.propertyType.toLowerCase() + (placeDestination ? " in " + placeDestination.name + ", " + placeDestination.state : "");
  // Photos: the same Hostex set guests see on the /book page, falling back to our own config if Hostex can't be reached.
  const hostex = property.hostexListingId ? await getHostexCardData(property.hostexListingId) : null;
  const hostexPhotos = hostex && hostex.photos && hostex.photos.length ? hostex.photos.slice(0, 40) : null;
  const heroSrc = hostexPhotos ? hostexPhotos[0] : property.heroImage;
  const gallery = hostexPhotos
    ? hostexPhotos.slice(1).map(function (src, i) { return { src: src, alt: property.name + " \u2014 photo " + (i + 2) }; })
    : property.gallery || [];
  const nearby: string[] = location ? location.nearby : placeDestination ? placeDestination.thingsToDo.map(function (t) { return t.title; }) : [];
  const gettingThereList: string[] = location ? location.gettingThere : placeDestination && placeDestination.transportation ? [placeDestination.transportation] : [];
  // Where the place line and Location section point: verified area, verified city, the booking engine's
  // listed address, or nothing beyond the state.
  const placeLine = location
    ? location.area + ", " + (placeDestination ? placeDestination.state : "")
    : placeDestination
      ? placeDestination.name + ", " + placeDestination.state
      : "Rajasthan, India";
  const hasRoomLink = !!property.hotelSpiderBookingUrl;

  // Common guest questions (UX-007, UX-010). Answers use only verified site data; anything not yet
  // published (check-in/out times, cancellation terms, house rules) is a WhatsApp prompt, not an answer.
  // Stay terms verified on the Hotel-Spider booking engine; shown only for rooms listed there (UX-002/UX-007 data).
  const stayTerms: { label: string; value: string; wide?: boolean }[] = termsApply
    ? [
        ...(property.maxGuests ? [{ label: "Guests", value: "Up to " + property.maxGuests + " guests" }] : []),
        { label: "Check-in", value: bookingEngine.checkIn },
        { label: "Check-out", value: "By " + bookingEngine.checkOut },
        { label: "Payment", value: bookingEngine.payment },
        { label: "Cancellation", value: bookingEngine.cancellation, wide: true },
        { label: "Nightly rate", value: "Shown in \u20B9 (" + bookingEngine.currency + ") on our booking page for your dates and number of guests \u2014 rates vary with dates and availability.", wide: true },
      ]
    : [];
  const faqItems: { q: string; a: string }[] = [];
  if (destination) {
    faqItems.push({
      q: "Where is " + property.name + " located?",
      a: location
        ? location.area + ". " + location.summary + "."
        : placeDestination
          ? "In " + placeDestination.name + ", " + placeDestination.state + ". Message us on WhatsApp for directions."
          : "Message us on WhatsApp for the exact location and directions.",
    });
    const gettingThere = gettingThereList.join(". ");
    if (gettingThere) faqItems.push({ q: "How do I get there?", a: gettingThere + (/[.]$/.test(gettingThere) ? "" : ".") });
  }
  faqItems.push({
    q: "What amenities are included?",
    a: property.amenities.length > 0
      ? "Listed amenities for " + property.name + ": " + property.amenities.join(", ") + "."
      : "Amenity details for " + property.name + " haven't been listed here yet. Message us on WhatsApp and we'll confirm what's included before you book.",
  });
  faqItems.push({
    q: "What are the check-in and check-out times, cancellation terms and house rules?",
    a: termsApply
      ? "Check-in is " + bookingEngine.checkIn + " and check-out is by " + bookingEngine.checkOut + ". " + bookingEngine.cancellation + " For house rules, message us on WhatsApp."
      : "Message us on WhatsApp and we'll confirm the check-in and check-out times, cancellation terms and house rules for your dates before you book.",
  });
  if (publicStay) faqItems.push({
    q: "Can I book directly instead of through an OTA?",
    a: "Yes. Booking directly lets you contact Ritumbhara for date-specific pricing and booking support. Compare the final price and cancellation terms for your dates before confirming.",
  });

  return React.createElement(React.Fragment, null,
    publicStay && React.createElement("script", { type: "application/ld+json", dangerouslySetInnerHTML: { __html: JSON.stringify(lodgingSchema) } }),
    React.createElement("script", { type: "application/ld+json", dangerouslySetInnerHTML: { __html: JSON.stringify(breadcrumbSchema) } }),
    React.createElement("div", { className: "relative h-[62vh] min-h-[420px] max-h-[680px] w-full overflow-hidden bg-charcoal" },
      React.createElement(FallbackImage, { src: heroSrc, alt: heroAlt, sizes: "100vw", priority: true, note: false, scene: placeDestination ? (placeDestination.slug as SceneSlug) : undefined, className: "object-cover" }),
      React.createElement("div", { className: "absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/45" }),
      gallery.length > 0 && React.createElement(HeroPhotosButton, { count: gallery.length + 1 }),
      publicStay && React.createElement("div", { className: "absolute top-[6.5rem] right-4 lg:right-10 z-10 flex gap-2" }, React.createElement(ShareStayButton, { name: property.name, path: "/properties/" + property.slug }), React.createElement(SaveStayButton, { slug: property.slug, name: property.name })),
      React.createElement("div", { className: "absolute top-24 left-0 right-0 px-6 lg:px-10" },
        React.createElement("nav", { "aria-label": "Breadcrumb", className: "max-w-7xl mx-auto text-xs text-ivory/80 flex flex-wrap items-center gap-x-2" },
          React.createElement("a", { href: "/", className: "inline-flex items-center min-h-[44px] hover:text-ivory" }, "Home"),
          React.createElement("span", { "aria-hidden": true }, "/"),
          React.createElement(React.Fragment, null,
            React.createElement("a", { href: placeDestination ? "/destinations/" + placeDestination.slug : "/destinations", className: "inline-flex items-center min-h-[44px] hover:text-ivory" }, placeDestination ? placeDestination.name : "Destinations"),
            React.createElement("span", { "aria-hidden": true }, "/")
          ),
          React.createElement("span", { className: "text-ivory" }, property.name)
        )
      ),
      React.createElement("div", { className: "absolute bottom-0 left-0 right-0 px-6 lg:px-10 pb-8 lg:pb-12" },
        React.createElement("div", { className: "max-w-7xl mx-auto" },
          React.createElement("span", { className: "inline-block text-xs font-semibold tracking-wide bg-ivory/95 text-charcoal px-3 py-1.5 rounded-sm mb-4" }, property.propertyType),
          React.createElement("h1", { className: "text-[2.75rem] lg:text-[4rem] text-ivory leading-[1.02]" }, property.name),
          destination && React.createElement("p", { className: "flex items-center gap-1.5 text-ivory/90 text-sm font-medium mt-3" },
            React.createElement("svg", { width: 14, height: 14, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, "aria-hidden": true },
              React.createElement("path", { d: "M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" }),
              React.createElement("circle", { cx: 12, cy: 9.5, r: 2.5 })
            ),
            location || placeDestination ? placeLine : "Rajasthan, India"
          )
        )
      )
    ),
    React.createElement("main", { className: "max-w-7xl mx-auto px-6 lg:px-10 pt-10 lg:pt-14 pb-28 lg:pb-24" },
    React.createElement("div", { className: "grid lg:grid-cols-[1fr_380px] gap-10 lg:gap-16 items-start" },
      React.createElement("div", { className: "min-w-0" },
        React.createElement("p", { className: "text-lg lg:text-xl text-charcoal leading-relaxed mb-6 max-w-2xl" }, property.description),
        React.createElement("section", { "aria-label": "Book direct and earn member points", className: "mb-10 max-w-2xl rounded-lg border border-burgundy/30 bg-sand/60 px-5 py-4" },
          React.createElement("p", { className: "font-semibold text-charcoal" }, "Book direct and earn 10% back in member points"),
          React.createElement("p", { className: "mt-1 text-sm leading-relaxed text-charcoal-soft" }, "Skip OTA fees. Create your free member login before you book, so your points dashboard is ready for your next stay."),
          React.createElement("div", { className: "mt-1 flex flex-wrap gap-x-5" },
            React.createElement(Link, { href: "#book", className: "inline-flex min-h-[44px] items-center text-sm font-semibold text-burgundy underline underline-offset-4" }, "Check dates and book direct"),
            React.createElement(Link, { href: "/member", className: "inline-flex min-h-[44px] items-center text-sm font-semibold text-burgundy underline underline-offset-4" }, "Join free as a member"),
            property.slug === "villa-65-sariska" && React.createElement(Link, { href: "/new-year-party", className: "inline-flex min-h-[44px] items-center text-sm font-semibold text-burgundy underline underline-offset-4" }, "New Year party, 31 December"),
            property.slug === "villa-65-sariska" && React.createElement(Link, { href: "/packages", className: "inline-flex min-h-[44px] items-center text-sm font-semibold text-burgundy underline underline-offset-4" }, "Villa 65 stay packages"),
            property.slug === "villa-65-sariska" && React.createElement(Link, { href: "/journal/sariska-family-villa-weekend", className: "inline-flex min-h-[44px] items-center text-sm font-semibold text-burgundy underline underline-offset-4" }, "Planning a Sariska villa weekend")
          )
        ),
        stayAnswer && React.createElement("section", {
          id: "stay-at-a-glance",
          "aria-labelledby": "stay-at-a-glance-title",
          className: "mb-8 max-w-2xl scroll-mt-24 rounded-lg border border-line px-5 py-4",
        },
          React.createElement("h2", { id: "stay-at-a-glance-title", className: "mb-2 text-lg font-semibold text-charcoal" }, stayAnswer.question),
          React.createElement("p", { className: "leading-relaxed text-charcoal-soft" }, stayAnswer.answer),
          React.createElement("div", { className: "mt-2 flex flex-wrap gap-x-5" },
            React.createElement(Link, { href: "#book", className: "inline-flex min-h-[44px] items-center text-sm font-semibold text-burgundy underline underline-offset-4" }, "Check dates and price"),
            stayAnswer.guide && React.createElement(Link, { href: stayAnswer.guide.href, className: "inline-flex min-h-[44px] items-center text-sm font-semibold text-burgundy underline underline-offset-4" }, stayAnswer.guide.label)
          )
        ),
        // Photos with a full-screen viewer (tap any photo, arrows, swipe, keyboard). The hero is photo 1.
        gallery.length > 0 && React.createElement(PropertyGallery, { name: property.name, photos: [{ src: heroSrc, alt: heroAlt }].concat(gallery) }),
        React.createElement("section", { className: "mb-10" },
          React.createElement("h2", { className: "text-3xl mb-5" }, "Amenities"),
          property.amenities.length > 0
            ? React.createElement("ul", { className: "grid grid-cols-2 sm:grid-cols-3 gap-x-6 border-t border-line" },
                property.amenities.map(function (a) {
                  return React.createElement("li", { key: a, className: "flex items-center gap-2.5 text-[15px] text-charcoal border-b border-line py-3" },
                    React.createElement("svg", { width: 14, height: 14, viewBox: "0 0 24 24", fill: "none", stroke: "#5C6952", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true },
                      React.createElement("path", { d: "M5 12.5l4.5 4.5L19 7.5" })
                    ),
                    a
                  );
                })
              )
            : React.createElement("p", { className: "text-[15px] text-charcoal-soft border-y border-line py-4" }, "Amenity details for this property haven't been listed here yet. Message us on WhatsApp and we'll confirm what's included before you book.")
        ),
        destination && React.createElement("section", { className: "border-t border-line pt-6 mb-10" },
          React.createElement("h2", { className: "text-[1.6rem] leading-tight text-charcoal mb-1" }, "Location"),
          React.createElement("address", { className: "not-italic text-lg text-charcoal mb-1" }, placeLine),
          React.createElement("p", { className: "text-[15px] text-charcoal-soft mb-5" }, location
            ? location.summary
            : placeDestination
              ? "Exact location details on request \u2014 message us on WhatsApp for directions."
              : "Message us on WhatsApp for the exact location and directions."),
          React.createElement("div", { className: "grid sm:grid-cols-2 gap-x-8 gap-y-5 mb-4" },
            gettingThereList.length > 0 && React.createElement("div", null,
              React.createElement("h3", { className: "text-sm font-semibold text-sage mb-2" }, "Getting there"),
              React.createElement("ul", { className: "text-[15px] text-charcoal-soft leading-relaxed space-y-1.5" },
                gettingThereList.map(function (pt) {
                  return React.createElement("li", { key: pt, className: "flex gap-2.5" },
                    React.createElement("span", { "aria-hidden": true, className: "mt-[0.6em] w-1.5 h-1.5 shrink-0 rounded-full bg-sage" }),
                    pt
                  );
                })
              )
            ),
            nearby.length > 0 && React.createElement("div", null,
              React.createElement("h3", { className: "text-sm font-semibold text-sage mb-2" }, location ? "Nearby" : "In and around " + (placeDestination ? placeDestination.name : "")),
              React.createElement("ul", { className: "text-[15px] text-charcoal-soft leading-relaxed space-y-1.5" },
                nearby.map(function (pt) {
                  return React.createElement("li", { key: pt, className: "flex gap-2.5" },
                    React.createElement("span", { "aria-hidden": true, className: "mt-[0.6em] w-1.5 h-1.5 shrink-0 rounded-full bg-sage" }),
                    pt
                  );
                })
              )
            )
          ),
          React.createElement("div", { className: "flex flex-wrap gap-x-6 gap-y-1" },
            placeDestination && React.createElement(Link, { href: "/destinations/" + placeDestination.slug, className: "inline-flex items-center min-h-[44px] text-sm font-semibold text-burgundy underline decoration-burgundy/30 underline-offset-4 hover-fine:decoration-burgundy" }, "Explore " + placeDestination.name),
            guideHref && React.createElement(Link, { href: guideHref, className: "inline-flex items-center min-h-[44px] text-sm font-semibold text-burgundy underline decoration-burgundy/30 underline-offset-4 hover-fine:decoration-burgundy" }, "Travel guide & FAQs"),
            location && location.mapsQuery && React.createElement("a", { href: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(location.mapsQuery), target: "_blank", rel: "noopener", className: "inline-flex items-center min-h-[44px] text-sm font-semibold text-burgundy underline decoration-burgundy/30 underline-offset-4 hover-fine:decoration-burgundy" }, "View " + (location.mapsLabel || "the area") + " on Google Maps")
          ),
          // Map of the verified area or landmark (UX-003), with a note saying exactly what it shows. It sits in a
          // native <details> toggle so Google Maps only loads when a visitor asks for it, keeping page loads light.
          location && location.mapsQuery && React.createElement("details", { className: "group mt-2" },
            React.createElement("summary", { className: "inline-flex items-center gap-2 min-h-[44px] cursor-pointer list-none [&::-webkit-details-marker]:hidden text-sm font-semibold text-burgundy underline decoration-burgundy/30 underline-offset-4 hover-fine:decoration-burgundy" },
              React.createElement("span", { className: "group-open:hidden" }, "Show map"),
              React.createElement("span", { className: "hidden group-open:inline" }, "Hide map")
            ),
            React.createElement("figure", { className: "mt-2" },
              React.createElement("div", { className: "relative aspect-[4/3] sm:aspect-[16/9] w-full overflow-hidden rounded-sm bg-sand" },
                React.createElement("iframe", { src: "https://www.google.com/maps?q=" + encodeURIComponent(location.mapsQuery) + "&output=embed", title: "Map of " + (location.mapsLabel || location.mapsQuery), loading: "lazy", referrerPolicy: "no-referrer-when-downgrade", className: "absolute inset-0 w-full h-full border-0" })
              ),
              location.mapsNote && React.createElement("figcaption", { className: "text-xs text-charcoal-muted mt-2" }, location.mapsNote)
            )
          )
        ),
        React.createElement("section", { id: "before-you-book", className: "border-t border-line pt-6 mb-10 scroll-mt-28" },
          React.createElement("h2", { className: "text-[1.6rem] leading-tight text-charcoal mb-4" }, "Before You Book"),
          stayTerms.length > 0 && React.createElement("dl", { className: "grid sm:grid-cols-2 gap-x-8 border-t border-line mb-6" },
            stayTerms.map(function (t) {
              return React.createElement("div", { key: t.label, className: "py-3 border-b border-line" + (t.wide ? " sm:col-span-2" : "") },
                React.createElement("dt", { className: "text-xs font-semibold text-sage mb-0.5" }, t.label),
                React.createElement("dd", { className: "text-[15px] text-charcoal" }, t.value)
              );
            })
          ),
          React.createElement("div", { className: "divide-y divide-line border-y border-line" },
            faqItems.map(function (item) {
              return React.createElement("details", { key: item.q, className: "group" },
                React.createElement("summary", { className: "flex items-center justify-between gap-4 min-h-[52px] py-3 cursor-pointer list-none [&::-webkit-details-marker]:hidden font-semibold text-[16px] text-charcoal hover-fine:text-burgundy" },
                  item.q,
                  React.createElement("span", { "aria-hidden": true, className: "shrink-0 text-xl leading-none text-burgundy transition-transform duration-200 group-open:rotate-45" }, "+")
                ),
                React.createElement("p", { className: "pb-4 text-charcoal-soft leading-relaxed" }, item.a)
              );
            })
          )
        ),
        property.googleBusinessProfile && React.createElement("a", {
          href: property.googleBusinessProfile,
          className: "inline-flex items-center min-h-[44px] mb-6 text-sm font-semibold text-burgundy underline underline-offset-4",
        }, "Read guest reviews on Google"),
        matchingTestimonial && React.createElement("figure", { className: "border-t border-charcoal/20 pt-6" },
          React.createElement("blockquote", { className: "font-display text-[1.6rem] leading-snug text-charcoal mb-3" }, "\u201C" + matchingTestimonial.quote + "\u201D"),
          React.createElement("figcaption", { className: "text-sm text-charcoal-soft font-medium" }, matchingTestimonial.guestLabel + " \u2014 a guest in " + matchingTestimonial.location)
        )
      ),
      publicStay
        ? React.createElement(PropertyBooking, { slug: property.slug, name: property.name })
        : React.createElement("aside", { id: "book", className: "border border-line rounded-lg p-6 scroll-mt-28" },
            React.createElement("h2", { className: "text-2xl text-charcoal mb-3" }, "Not offered for new bookings"),
            React.createElement("p", { className: "text-charcoal-soft mb-4" }, "Already booked? Keep using the details on your confirmation, or contact us for help with your reservation."),
            React.createElement(Link, { href: "/contact", className: "block min-h-[44px] text-burgundy font-semibold underline" }, "Get help with an existing booking"),
            React.createElement(Link, { href: "/destinations/jaipur", className: "block min-h-[44px] text-burgundy font-semibold underline" }, "See current Jaipur studios")
          )
    ),
    )
  );
}
