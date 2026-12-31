import React from "react";
import Link from "next/link";
import Image, { getImageProps } from "next/image";
import { destinations } from "@/config/destinations.config";
import { isPlacementVerified } from "@/config/locations.config";
import { bookingEngine } from "@/config/booking.config";
import { publicProperties as properties } from "@/config/properties.config";
import FeaturedStays from "@/components/FeaturedStays";
import IndiaMap from "@/components/IndiaMap";
import Testimonials from "@/components/Testimonials";
import CheckAvailabilityWidget from "@/components/CheckAvailabilityWidget";
import LeadCaptureForm from "@/components/LeadCaptureForm";
import FaqAccordion from "@/components/FaqAccordion";
import Reveal from "@/components/Reveal";
import ImmersiveHero from "@/components/immersive/ImmersiveHero";
import StandardMarquee from "@/components/immersive/StandardMarquee";
import DestinationJourney, { type JourneyStop } from "@/components/immersive/DestinationJourney";
import type { SceneSlug } from "@/components/immersive/DestinationScene";
import { homeFaqs } from "@/lib/home-faqs";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const faqs = homeFaqs;

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map(function (f) {
    return {
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    };
  }),
};

// The ten commitments, exactly as listed in the existing Standard copy.
const standardItems = ["Guest experience", "Cleanliness", "Hospitality", "Interior design", "Technology", "Housekeeping", "Service", "Local experiences", "Safety", "Communication"];

export default function Home() {
  const featured = properties.filter(function (p) { return p.featured; });
  // Hero photograph: an existing property image already used elsewhere on the site.
  const heroProperty = featured[0];
  const heroDestination = heroProperty ? destinations.find(function (d) { return d.slug === heroProperty.destinationSlug; }) : undefined;
  // Hero photo (UX-006). It is only shown from the lg breakpoint up, so it is rendered as <picture> with a
  // desktop-only <source>: phones no longer download a photo they never display, while desktop keeps
  // Next's optimised srcset, high fetch priority and early discovery in the initial HTML.
  const heroImg = heroProperty
    ? getImageProps({ src: heroProperty.heroImage, alt: heroProperty.name, fill: true, quality: 75, sizes: "(max-width: 1440px) 45vw, 650px" }).props
    : undefined;
  // Only destinations whose stays' placement is verified (Hotel-Spider does not confirm the "Alwar"-named rooms).
  const openDestinations = destinations.filter(function (d) { return d.status === "operational" && isPlacementVerified(d.slug); });
  const journeyStops: JourneyStop[] = destinations.map(function (d) {
    return { slug: d.slug as SceneSlug, name: d.name, state: d.state, story: d.shortStory, proximity: d.proximity, comingSoon: d.status !== "operational" };
  });
  const openStates = openDestinations.map(function (d) { return d.state; }).filter(function (st, i, all) { return all.indexOf(st) === i; });

return React.createElement("main", null,
                           React.createElement("script", { type: "application/ld+json", dangerouslySetInnerHTML: { __html: JSON.stringify(faqSchema) } }),
                           // Immersive opening, then the ten commitments as a ticker, then a pinned scroll through the destinations.
                           <ImmersiveHero stops={openDestinations.map(function (d) { return { slug: d.slug, name: d.name }; })}>
                             <div>
                               <CheckAvailabilityWidget variant="hero" />
                               <div className="px-5 pt-4 text-center">
                                 <p className="text-sm text-charcoal-soft">Book direct, no OTA fees, and earn <strong className="text-charcoal">10% back in member points</strong> for your next stay.</p>
                                 <div className="mt-1 flex flex-wrap items-center justify-center gap-x-5">
                                   <Link href="/member" className="inline-flex items-center min-h-[44px] text-sm font-semibold text-burgundy underline underline-offset-4">Join free as a member</Link>
                                   <Link href="/new-year-party" className="inline-flex items-center min-h-[44px] text-sm font-semibold text-burgundy underline underline-offset-4">New Year party, 31 December</Link>
                                   <Link href="/packages" className="inline-flex items-center min-h-[44px] text-sm font-semibold text-burgundy underline underline-offset-4">Stay packages</Link>
                                 </div>
                               </div>
                               <div className="px-5 pb-5 text-center">
                                 <a href={buildWhatsAppUrl("Hi, I need help choosing a Ritumbhara stay.", "W-HOME-TRIP-HELP")} data-wa-ref="W-HOME-TRIP-HELP" data-wa-cta="home-trip-help" target="_blank" rel="noopener" className="inline-flex items-center justify-center min-h-[44px] text-sm font-semibold text-burgundy underline underline-offset-4">Not sure where to stay? Ask us on WhatsApp</a>
                               </div>
                             </div>
                           </ImmersiveHero>,
                           <StandardMarquee items={standardItems} />,
                           <DestinationJourney stops={journeyStops} />,
                           <section id="destinations" aria-label="Where we are in India" className="scroll-mt-28 bg-sand/40">
                             <div className="max-w-7xl mx-auto px-6 lg:px-10 py-14 lg:py-20 grid lg:grid-cols-[0.9fr_1.1fr] gap-10 lg:gap-16 items-center">
                               <Reveal>
                                 <h2 className="text-4xl lg:text-5xl text-charcoal mb-4">One standard, across India</h2>
                                 <p className="text-charcoal-soft leading-relaxed max-w-md mb-6">Every stay is managed the same way, whichever city it is in. See all places and filter by group size.</p>
                                 <Link href="/destinations" className="inline-flex items-center justify-center min-h-[48px] px-6 bg-burgundy text-ivory font-semibold rounded-sm transition-[background-color,transform] duration-200 ease-snap hover-fine:bg-burgundy-deep active:scale-[0.98]">Browse all stays</Link>
                                 <nav aria-label="Find accommodation by destination" className="mt-5 flex flex-col items-start gap-1">
                                   <Link href="/serviced-apartments-jaipur" className="inline-flex items-center min-h-[44px] text-burgundy font-semibold underline underline-offset-4">Serviced apartments at Ashadeep Rainbow Studios, Jaipur</Link>
                                   <Link href="/studios-in-alwar" className="inline-flex items-center min-h-[44px] text-burgundy font-semibold underline underline-offset-4">Studios and apartments in Alwar</Link>
                                   <Link href="/stays-in-sariska" className="inline-flex items-center min-h-[44px] text-burgundy font-semibold underline underline-offset-4">Private pool villa near Sariska</Link>
                                   <Link href="/stay-near-jecc-jaipur" className="inline-flex items-center min-h-[44px] text-burgundy font-semibold underline underline-offset-4">Stay near JECC Jaipur for exhibitions</Link>
                                   <Link href="/book" className="inline-flex items-center min-h-[44px] text-burgundy font-semibold underline underline-offset-4">Check dates and book direct</Link>
                                   <Link href="/member" className="inline-flex items-center min-h-[44px] text-burgundy font-semibold underline underline-offset-4">Members earn 10% back in points</Link>
                                   <Link href="/packages" className="inline-flex items-center min-h-[44px] text-burgundy font-semibold underline underline-offset-4">New Year and workation packages</Link>
                                 </nav>
                               </Reveal>
                               <Reveal delay={120}><IndiaMap /></Reveal>
                             </div>
                           </section>,
                           React.createElement("section", { className: "border-y border-line bg-sand/50" },
                                               React.createElement("div", { className: "max-w-7xl mx-auto px-6 lg:px-10 py-10 lg:py-12 grid sm:grid-cols-3 gap-8 sm:gap-0 sm:divide-x sm:divide-line" },
                                                                   React.createElement("div", { className: "sm:px-8 sm:first:pl-0" },
                                                                                       React.createElement("p", { className: "text-burgundy text-lg mb-1", "aria-hidden": true }, "★"),
                                                                                       React.createElement("h3", { className: "text-charcoal font-semibold mb-1.5" }, "Airbnb Superhost"),
                                                                                       React.createElement("p", { className: "text-charcoal-soft text-sm leading-relaxed" }, "420+ Airbnb guest reviews since 2020, for cleanliness, communication and hospitality across our stays.")
                                                                                       ),
                                                                   React.createElement("div", { className: "sm:px-8" },
                                                                                       React.createElement("p", { className: "text-burgundy text-lg mb-1", "aria-hidden": true }, "₹"),
                                                                                       React.createElement("h3", { className: "text-charcoal font-semibold mb-1.5" }, "No OTA Booking Fees"),
                                                                                       React.createElement("p", { className: "text-charcoal-soft text-sm leading-relaxed" }, "Book direct with Ritumbhara and skip the third-party commission markups.")
                                                                                       ),
                                                                   React.createElement("div", { className: "sm:px-8" },
                                                                                       React.createElement("p", { className: "text-burgundy text-lg mb-1", "aria-hidden": true }, "☎"),
                                                                                       React.createElement("h3", { className: "text-charcoal font-semibold mb-1.5" }, "Real Human Support"),
                                                                                       React.createElement("p", { className: "text-charcoal-soft text-sm leading-relaxed" }, "Reach our team directly by phone or WhatsApp for personal support before, during and after your stay.")
                                                                                       )
                                                                   )
                                               ),
                           React.createElement("section", { id: "properties", className: "scroll-mt-28 py-16 lg:py-24" },
                                               React.createElement("div", { className: "max-w-7xl mx-auto px-6 lg:px-10" },
                                                                   React.createElement("div", { className: "grid lg:grid-cols-[1fr_1fr] gap-4 lg:gap-16 items-end mb-10" },
                                                                                       React.createElement("h2", { className: "text-4xl lg:text-5xl text-charcoal" }, "Featured Properties"),
                                                                                       React.createElement("p", { className: "text-charcoal-soft leading-relaxed max-w-md lg:justify-self-end" }, "A handful of stays from across our portfolio — each managed to the same standard.")
                                                                                       ),
                                                                   React.createElement(FeaturedStays, { stays: featured }),
                                                                   React.createElement("div", { className: "mt-10 flex justify-center" },
                                                                                       React.createElement(Link, { href: "/destinations#all-stays", className: "inline-flex items-center justify-center min-h-[48px] px-6 border border-burgundy text-burgundy font-semibold rounded-sm hover-fine:bg-burgundy hover-fine:text-ivory active:scale-[0.98] transition-[background-color,color,transform] duration-200 ease-snap" }, "Browse all " + properties.length + " stays, filter by place and group size \u2192")
                                                                                       )
                                                                   )
                                               ),
                           // The one full-colour brand moment on the page.
                           React.createElement("section", { id: "standard", className: "scroll-mt-28 relative overflow-hidden bg-burgundy py-16 lg:py-24" },
                                               React.createElement("div", { className: "absolute inset-0 rb-jaali opacity-[0.12]", "aria-hidden": true }),
                                               React.createElement("div", { className: "relative max-w-7xl mx-auto px-6 lg:px-10 grid lg:grid-cols-[0.9fr_1.1fr] gap-10 lg:gap-16 items-center" },
                                                                   React.createElement("div", null,
                                                                                       React.createElement("h2", { className: "text-4xl lg:text-5xl text-ivory mb-5" }, "The Ritumbhara Standard"),
                                                                                       React.createElement("p", { className: "text-ivory/80 text-lg leading-relaxed max-w-xl" }, "Guest experience, cleanliness, hospitality, interior design, technology, housekeeping, service, local experiences, safety and communication, applied consistently across every property we manage."),
                                                                                       React.createElement(Link, { href: "/about#foco", className: "inline-flex items-center gap-1 min-h-[44px] mt-4 text-ivory font-semibold underline decoration-ivory/40 underline-offset-4 hover-fine:decoration-ivory transition-colors" }, "Learn about our FOCO model", React.createElement("span", { "aria-hidden": true }, "→"))
                                                                                       ),
                                                                   React.createElement("ul", { className: "grid grid-cols-2 gap-x-8 border-t border-ivory/20" },
                                                                                       standardItems.map(function (item) {
                                                                                         return React.createElement("li", { key: item, className: "border-b border-ivory/20 py-3.5 text-ivory text-[15px] sm:text-base font-medium flex items-center gap-3" },
                                                                                                                    React.createElement("span", { "aria-hidden": true, className: "w-1.5 h-1.5 rounded-full bg-sage-light shrink-0" }),
                                                                                                                    item
                                                                                                                    );
                                                                                       })
                                                                                       )
                                                                   )
                                               ),
                           React.createElement(Testimonials, null),
                           // Where we are and the booking terms (UX-010, UX-006). Address and terms are exactly as shown on the
                           // Hotel-Spider booking engine; the map is lazy-loaded so it costs nothing until it is scrolled near.
                           React.createElement("section", { className: "border-t border-line" },
                             React.createElement("div", { className: "max-w-7xl mx-auto px-6 lg:px-10 py-14 lg:py-20 grid lg:grid-cols-2 gap-12 lg:gap-16" },
                               React.createElement("div", { id: "find-us", className: "scroll-mt-28 min-w-0" },
                                 React.createElement("h2", { className: "text-4xl lg:text-5xl text-charcoal mb-5" }, "Find Us"),
                                 React.createElement("address", { className: "not-italic text-lg text-charcoal mb-1" }, "Ritumbhara, " + bookingEngine.address),
                                 React.createElement("p", { className: "text-sm text-charcoal-soft mb-5" }, "Our corporate address. Each property page has that stay\u2019s own location details."),
                                 React.createElement("div", { className: "relative aspect-[4/3] sm:aspect-[16/9] w-full overflow-hidden rounded-sm bg-sand mb-3" },
                                   React.createElement("iframe", { src: "https://www.google.com/maps?q=" + encodeURIComponent(bookingEngine.mapsQuery) + "&output=embed", title: "Map of " + bookingEngine.address, loading: "lazy", referrerPolicy: "no-referrer-when-downgrade", className: "absolute inset-0 w-full h-full border-0" })
                                 ),
                                 React.createElement("a", { href: bookingEngine.mapsUrl, target: "_blank", rel: "noopener", className: "inline-flex items-center min-h-[44px] text-sm font-semibold text-burgundy underline decoration-burgundy/30 underline-offset-4 hover-fine:decoration-burgundy" }, "Open in Google Maps")
                               ),
                               React.createElement("div", { id: "policies", className: "scroll-mt-28 min-w-0" },
                                 React.createElement("h2", { className: "text-4xl lg:text-5xl text-charcoal mb-5" }, "Booking Policies"),
                                 React.createElement("dl", { className: "border-t border-line mb-4" },
                                   [
                                     { label: "Check-in", value: bookingEngine.checkIn },
                                     { label: "Check-out", value: "By " + bookingEngine.checkOut },
                                     { label: "Cancellation", value: bookingEngine.cancellation },
                                     { label: "Payment", value: bookingEngine.payment },
                                   ].map(function (t) {
                                     return React.createElement("div", { key: t.label, className: "py-3 border-b border-line" },
                                       React.createElement("dt", { className: "text-xs font-semibold text-sage mb-0.5" }, t.label),
                                       React.createElement("dd", { className: "text-[15px] text-charcoal" }, t.value)
                                     );
                                   })
                                 ),
                                 React.createElement("p", { className: "text-sm text-charcoal-soft leading-relaxed" }, "These are the terms for stays booked and paid for on this website. If you arrange a stay with us on WhatsApp, please confirm the terms with us before you book.")
                               )
                             )
                           ),
                           React.createElement("section", { className: "max-w-7xl mx-auto px-6 lg:px-10 py-14 lg:py-20 flex justify-center" },
                                               React.createElement(LeadCaptureForm, {
                                                 title: "Not ready to book yet?",
                                                 subtitle: "Leave your email and we'll let you know about new destinations, availability, and offers.",
                                               })
                                               ),
                           React.createElement("section", { id: "faq", className: "scroll-mt-28 border-t border-line" },
                                               React.createElement("div", { className: "max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-24 grid lg:grid-cols-[0.8fr_1.2fr] gap-8 lg:gap-16" },
                                                                   React.createElement("h2", { className: "text-4xl lg:text-5xl text-charcoal" }, "Frequently Asked Questions"),
                                                                   React.createElement(FaqAccordion, { items: faqs })
                                                                   )
                                               )
                           );
}
