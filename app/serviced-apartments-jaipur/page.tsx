import { Metadata } from "next";
import React from "react";
import Link from "next/link";
import FaqAccordion from "@/components/FaqAccordion";
import CheckAvailabilityWidget from "@/components/CheckAvailabilityWidget";
import { socialMetadata } from "@/lib/seo";

const pageTitle = "Serviced Apartments in Jaipur | Ritumbhara";
const pageDescription = "Explore serviced studios and apartments in Jaipur for business trips, couple stays and longer visits. Compare amenities and check live rates with Ritumbhara.";
const canonicalUrl = "https://www.ritumbhara.com/serviced-apartments-jaipur";

export const metadata: Metadata = {
    title: { absolute: pageTitle },
    description: pageDescription,
    alternates: { canonical: canonicalUrl },
    ...socialMetadata(canonicalUrl, pageTitle, pageDescription),
};

const faqs = [
  { q: "Where exactly are the apartments located?", a: "In Karolan Ka Barh, Jeerota village — about 19 km from central Jaipur, close to both local life and city amenities." },
  { q: "How far is the airport?", a: "Jaipur International Airport (JAI, Sanganer) is around 15 km away, about a 26-minute drive." },
  { q: "Is the property well connected by train?", a: "Yes — Getor Jagatpura Railway Station is about 7–8 km away (7–10 minutes), Gandhinagar Jaipur Station is 10–12 km (14–15 minutes), Durgapura Railway Station is a 15–20 minute drive, and the Main Jaipur Railway Station is 18–20.7 km." },
  { q: "What's nearby for sightseeing?", a: "Chokhi Dhani is about 6 minutes by car, the Jaipur Exhibition & Convention Centre about 7 minutes, World Trade Park about 12 minutes, and Hawa Mahal and City Palace are each about 20 minutes away." },
  { q: "How do guests get around?", a: "Uber and Ola operate throughout Jaipur and reach the property easily. For the tourist circuit, booking a self-drive car or hiring a cab for the day is the most comfortable option — we're also happy to help with route details, transport bookings, or maps for local sightseeing." },
  { q: "Are these suitable for longer stays?", a: "Yes — the apartment format with kitchen and living space tends to work better than a hotel room for stays of a week or more." },
  { q: "Can I book directly instead of through an OTA?", a: "Yes — booking directly with Ritumbhara gets you the same or better rates than Airbnb or other platforms, with no platform fees and direct WhatsApp support." },
  ];

// FAQPage structured data generated from the same FAQs shown on this page.
const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map(function (f) {
    return { "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } };
  }),
};

export default function JaipurServicedApartmentsPage() {
    return React.createElement(
          "main",
      { className: "max-w-7xl mx-auto px-6 lg:px-10 pt-28 lg:pt-32 pb-24" },
    React.createElement("script", { type: "application/ld+json", dangerouslySetInnerHTML: { __html: JSON.stringify(faqSchema) } }),
          React.createElement(
                  "section",
            { className: "pt-6 pb-10 md:pb-12 border-b border-line" },
                  React.createElement("p", { className: "flex items-center gap-3 text-sm font-medium text-sage mb-3" }, React.createElement("span", { "aria-hidden": true, className: "h-px w-8 bg-burgundy" }), "Jaipur"),
                  React.createElement("h1", { className: "text-[2.6rem] md:text-[3.25rem] lg:text-[3.75rem] text-charcoal leading-[1.04] mb-6" }, "Serviced Apartments in Jaipur"),
                  React.createElement("p", { className: "text-lg text-charcoal-soft max-w-2xl mb-8" }, "Explore serviced studios and apartments in Jaipur for business trips, couple getaways and longer visits. Compare individual stays, amenities and live rates before booking."),
                  React.createElement(
                            "div",
                    { className: "flex" },
                            React.createElement(CheckAvailabilityWidget, { variant: "inline", defaultDestination: "jaipur" })
                          )
                ),
          React.createElement("section", { className: "py-10 md:py-12 border-b border-line max-w-3xl" },
            React.createElement("h2", { className: "text-3xl md:text-[2.5rem] text-charcoal mb-5" }, "Find a Jaipur stay that fits your trip"),
            React.createElement("h3", { className: "text-lg font-semibold mb-2" }, "Family stays: an entire apartment or two hotel rooms?"),
            React.createElement("p", { className: "text-charcoal-soft leading-relaxed mb-5" }, "Choose an entire apartment if your family needs shared living space, separate sleeping areas and somewhere to prepare meals. Compare the listed maximum occupancy, bedroom count, kitchen facilities and total price for your dates; a studio for two is not a substitute for a larger family apartment. South Jaipur is worth considering for events near JECC or Sitapura, while a central location may be more convenient for a sightseeing-heavy trip. For a family of up to five, Apartment 103 in Vaishali Nagar has two bedrooms, a separate study and a kitchen with a fridge, microwave, cooker and cooking basics. Vaishali Nagar is a different neighbourhood from our south Jaipur studios: compare your sightseeing or event locations before choosing."),
            React.createElement(Link, { href: "/properties/apartment-103", className: "inline-flex items-center min-h-[48px] px-6 mb-6 bg-burgundy text-ivory font-semibold rounded-sm" }, "See Apartment 103 and check dates"),
            React.createElement("h3", { className: "text-lg font-semibold mb-2" }, "Business trips and exhibition visits"),
            React.createElement("p", { className: "text-charcoal-soft leading-relaxed mb-5" }, "Travelling for meetings or an event at Jaipur Exhibition & Convention Centre? Compare the exact property location, workspace, Wi-Fi and transport options before choosing your stay."),
            React.createElement("h3", { className: "text-lg font-semibold mb-2" }, "Couple stays and longer visits"),
            React.createElement("p", { className: "text-charcoal-soft leading-relaxed mb-5" }, "For a weekend or a longer visit, Studio 212 is an option for two guests with a Juliet balcony, kitchenette and dedicated workspace. Check the individual listing for amenities and availability."),
            React.createElement(Link, { href: "/properties/studio-212", className: "inline-flex items-center min-h-[48px] px-6 bg-burgundy text-ivory font-semibold rounded-sm" }, "Explore Studio 212"),
            React.createElement("p", { className: "mt-4" }, React.createElement(Link, { href: "/destinations/jaipur", className: "text-burgundy underline underline-offset-4" }, "Compare all Jaipur stays")),
            React.createElement("p", { className: "mt-3" }, React.createElement(Link, { href: "/journal/best-time-to-visit-jaipur", className: "text-burgundy underline underline-offset-4" }, "Plan your visit: best time to visit Jaipur"))
          ),
          React.createElement(
                  "section",
            { className: "py-10 md:py-12 max-w-3xl" },
                  React.createElement("h2", { className: "text-3xl md:text-[2.5rem] text-charcoal mb-5" }, "About Jaipur"),
                  React.createElement("p", { className: "text-charcoal-soft leading-relaxed mb-4" }, "These serviced apartments sit in Karolan Ka Barh, Jeerota village — about 19 km from central Jaipur, close to both local life and city amenities. Central Jaipur's landmarks — Hawa Mahal, City Palace, and Jantar Mantar — along with the hilltop Amber Fort and Nahargarh Fort, are all a manageable drive away."),
                  React.createElement("p", { className: "text-charcoal-soft leading-relaxed" }, "A serviced apartment gives more space and flexibility than a hotel room — useful for longer stays, families, or anyone who wants a kitchen and living area rather than just a room.")
                ),
          React.createElement(
                  "section",
            { className: "py-10 md:py-12 max-w-3xl" },
                  React.createElement("h2", { className: "text-3xl md:text-[2.5rem] text-charcoal mb-5" }, "Getting Around"),
                  React.createElement("h3", { className: "text-sm font-semibold text-sage mt-2 mb-2" }, "By Air"),
                  React.createElement("p", { className: "text-charcoal-soft leading-relaxed mb-6" }, "Jaipur International Airport (JAI, Sanganer) is around 15 km away, about a 26-minute drive by car or taxi."),
                  React.createElement("h3", { className: "text-sm font-semibold text-sage mt-2 mb-2" }, "By Train"),
                  React.createElement(
                            "ul",
                    { className: "space-y-2 text-charcoal-soft mb-6" },
                            React.createElement("li", null, "Getor Jagatpura Railway Station: ~7–8 km (approx. 7–10 minutes)"),
                            React.createElement("li", null, "Gandhinagar Jaipur Station: ~10–12 km (approx. 14–15 minutes)"),
                            React.createElement("li", null, "Durgapura Railway Station: 15–20 minute drive"),
                            React.createElement("li", null, "Main Jaipur Railway Station: 18–20.7 km")
                          ),
                  React.createElement("h3", { className: "text-sm font-semibold text-sage mt-2 mb-2" }, "Popular Places to Visit"),
                  React.createElement(
                            "ul",
                    { className: "space-y-2 text-charcoal-soft mb-6" },
                            React.createElement("li", null, "Chokhi Dhani: ~6 minutes by car"),
                            React.createElement("li", null, "Jaipur Exhibition & Convention Center: ~7 minutes"),
                            React.createElement("li", null, "World Trade Park: ~12 minutes"),
                            React.createElement("li", null, "Hawa Mahal & City Palace: ~20 minutes each")
                          ),
                  React.createElement("h3", { className: "text-sm font-semibold text-sage mt-2 mb-2" }, "Car & Cab Travel"),
                  React.createElement("p", { className: "text-charcoal-soft leading-relaxed" }, "Ride-hailing services like Uber and Ola operate throughout Jaipur and reach the property easily. To explore Jaipur's tourist circuit, booking a self-drive car or hiring a cab for the day is the most comfortable option — we're also happy to help with route details, transport bookings, or maps for local sightseeing if you'd like a more local experience.")
                ),
          React.createElement(
                  "section",
            { className: "py-10 md:py-12 border-t border-line" },
                  React.createElement(
                            "div",
                    { className: "max-w-3xl" },
                            React.createElement("h2", { className: "text-3xl md:text-[2.5rem] text-charcoal mb-5" }, "Why Book Direct"),
                            React.createElement(
                                        "ul",
                              { className: "space-y-3 text-charcoal-soft" },
                                        React.createElement("li", null, "• Same or better rates than Airbnb and other OTAs — no platform markup"),
                                        React.createElement("li", null, "• Direct WhatsApp support before, during, and after your stay"),
                                        React.createElement("li", null, "• Airbnb Superhost track record, verified guest reviews")
                                      )
                          )
                ),
          React.createElement(
                  "section",
            { className: "py-10 md:py-12 max-w-3xl" },
                  React.createElement("h2", { className: "text-3xl md:text-[2.5rem] text-charcoal mb-6" }, "Frequently Asked Questions"),
                  React.createElement(FaqAccordion, { items: faqs.map(function (f) { return { question: f.q, answer: f.a }; }) })
                ),
          React.createElement(
                  "section",
            { className: "pb-12 max-w-3xl" },
                  React.createElement(Link, { href: "/destinations/jaipur", className: "inline-flex items-center min-h-[44px] text-burgundy font-semibold underline decoration-burgundy/30 underline-offset-4 hover:decoration-burgundy" }, "See the full Jaipur destination guide →")
                ),
          React.createElement(
                  "section",
            { className: "py-10 md:py-12 border-t border-line" },
                  React.createElement(
                            "div",
                    { className: "max-w-xl mx-auto text-center" },
                            React.createElement("h2", { className: "text-3xl md:text-[2.5rem] text-charcoal mb-6" }, "Check Availability in Jaipur"),
                            React.createElement(
                                        "div",
                              { className: "flex justify-center" },
                                        React.createElement(CheckAvailabilityWidget, { variant: "inline", defaultDestination: "jaipur" })
                                      )
                          )
                )
        );
}
