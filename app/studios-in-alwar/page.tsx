import { Metadata } from "next";
import React from "react";
import Link from "next/link";
import FaqAccordion from "@/components/FaqAccordion";
import CheckAvailabilityWidget from "@/components/CheckAvailabilityWidget";
import { socialMetadata } from "@/lib/seo";
import { breadcrumbSchema, faqSchema } from "@/lib/schema";
import JsonLd from "@/components/JsonLd";

const pageTitle = "Family Serviced Apartments & Studios in Alwar | Ritumbhara";
const pageDescription = "Studios for two and a three-bedroom serviced apartment for up to six at Wonder Megacity, Alwar — for family visits, groups and longer trips. Check your dates.";

export const metadata: Metadata = {
    title: { absolute: pageTitle },
    description: pageDescription,
    alternates: { canonical: "/studios-in-alwar" },
    ...socialMetadata("/studios-in-alwar", pageTitle, pageDescription),
};

const faqs = [
  { q: "Where exactly is the studio located?", a: "The studio is in Wonder Megacity on 200 ft Road, Alwar — a well-known and easily accessible residential area. Search \u201cStudios by Ritumbhara Alwar\u201d on Google Maps for the exact location." },
  { q: "How do I get there from Delhi or Jaipur?", a: "Both Delhi NCR and Jaipur are approximately 3 hours by road — use the Delhi–Mumbai Expressway to reach the studio." },
  { q: "Can I reach the studio by train?", a: "Yes — the nearest station is Alwar Junction Railway Station, about 15–20 minutes from the property, with autos and taxis easily available outside." },
  { q: "What's the nearest airport?", a: "Jaipur International Airport is about 2.5–3 hours away, and Delhi IGI Airport is about 3.5–4 hours. Cab pickup can be arranged on request." },
  { q: "How do I find the exact building on arrival?", a: "Once you reach Wonder Megacity / 200 ft Road, call or message us and we'll guide you to the exact tower for a seamless check-in — we recommend staying in touch during the final 5 minutes of arrival." },
  { q: "Is Alwar a good base for visiting Sariska?", a: "Yes — Sariska Tiger Reserve is about 36 km from Alwar city, making it an easy half-day trip." },
  { q: "Can I book directly instead of through an OTA?", a: "Yes. Booking directly lets you contact Ritumbhara for date-specific pricing and booking support. Compare the final price and cancellation terms for your dates before confirming." },
  ];


export default function AlwarStudiosPage() {
    return React.createElement(
          "main",
      { className: "max-w-7xl mx-auto px-6 lg:px-10 pt-28 lg:pt-32 pb-24" },
    React.createElement(JsonLd, { data: breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Alwar", path: "/destinations/alwar" }, { name: "Family serviced apartments and studios in Alwar", path: "/studios-in-alwar" }]) }),
    React.createElement(JsonLd, { data: faqSchema(faqs.map(function (f) { return { question: f.q, answer: f.a }; })) }),
          React.createElement(
                  "section",
            { className: "pt-6 pb-10 md:pb-12 border-b border-line" },
                  React.createElement("p", { className: "flex items-center gap-3 text-sm font-medium text-sage mb-3" }, React.createElement("span", { "aria-hidden": true, className: "h-px w-8 bg-burgundy" }), "Alwar"),
                  React.createElement("h1", { className: "text-[2.6rem] md:text-[3.25rem] lg:text-[3.75rem] text-charcoal leading-[1.04] mb-6" }, "Studios & Serviced Apartments in Alwar"),
                  React.createElement("p", { className: "text-lg text-charcoal-soft max-w-2xl mb-8" }, "Choose a studio or a three-bedroom serviced apartment at Wonder Megacity, 200 ft Road, Alwar, for a family visit, business trip or weekend in Rajasthan."),
                  React.createElement(
                            "div",
                    { className: "flex" },
                            React.createElement(CheckAvailabilityWidget, { variant: "inline", defaultDestination: "alwar" })
                          )
                ),
          React.createElement("section", { className: "py-10 md:py-12 border-b border-line max-w-3xl" },
            React.createElement("h2", { className: "text-3xl md:text-[2.5rem] text-charcoal mb-5" }, "Choose the right space for your stay"),
            React.createElement("h3", { className: "text-lg font-semibold mb-2" }, "Studio for two"),
            React.createElement("p", { className: "text-charcoal-soft leading-relaxed mb-3" }, "Studio 807 at Wonder Megacity is an option for one or two guests. Contact our team for availability and details."),
            React.createElement(Link, { href: "/properties/studio-807-alwar", className: "inline-flex items-center min-h-[44px] text-burgundy font-semibold underline underline-offset-4" }, "Explore Studio 807"),
            React.createElement("h3", { className: "text-lg font-semibold mt-6 mb-2" }, "Three-bedroom apartment for families"),
            React.createElement("p", { className: "text-charcoal-soft leading-relaxed mb-3" }, "Apartment 813 accommodates up to six guests and offers separate bedrooms for families and small groups."),
            React.createElement(Link, { href: "/properties/apartment-813", className: "inline-flex items-center min-h-[44px] text-burgundy font-semibold underline underline-offset-4" }, "Explore Apartment 813"),
            React.createElement("p", { className: "mt-4" }, React.createElement(Link, { href: "/journal/alwar-family-stays-studio-or-apartment", className: "text-burgundy underline underline-offset-4" }, "Read our guide to choosing a studio or apartment in Alwar")),
            React.createElement("p", { className: "mt-3" }, React.createElement(Link, { href: "/journal/alwar-weekend-guide", className: "text-burgundy underline underline-offset-4" }, "Plan a weekend in Alwar")),
            React.createElement("p", { className: "mt-3" }, React.createElement(Link, { href: "/stays-in-sariska", className: "text-burgundy underline underline-offset-4" }, "Prefer a private pool villa near Sariska?")),
            React.createElement("p", { className: "mt-3" }, React.createElement(Link, { href: "/book", className: "text-burgundy underline underline-offset-4" }, "Check dates across all Ritumbhara stays"))
          ),
          React.createElement(
                  "section",
            { className: "py-10 md:py-12 max-w-3xl" },
                  React.createElement("h2", { className: "text-3xl md:text-[2.5rem] text-charcoal mb-5" }, "About the Location"),
                  React.createElement("p", { className: "text-charcoal-soft leading-relaxed mb-4" }, "The studio is located in Wonder Megacity on 200 ft Road, Alwar — a well-known and easily accessible residential area. Search \u201cStudios by Ritumbhara Alwar\u201d on Google Maps for the exact location."),
                  React.createElement("p", { className: "text-charcoal-soft leading-relaxed" }, "Alwar city's own landmarks — Bala Quila Fort and the City Palace (Vinay Vilas Mahal) — are nearby, with Siliserh Lake a short drive outside the city and Sariska Tiger Reserve roughly 36 km away for a half-day safari trip.")
                ),
          React.createElement(
                  "section",
            { className: "py-10 md:py-12 max-w-3xl" },
                  React.createElement("h2", { className: "text-3xl md:text-[2.5rem] text-charcoal mb-5" }, "Getting There"),
                  React.createElement("h3", { className: "text-sm font-semibold text-sage mt-2 mb-2" }, "By Car"),
                  React.createElement(
                            "ul",
                    { className: "space-y-2 text-charcoal-soft mb-6" },
                            React.createElement("li", null, "From Delhi NCR: approximately 3 hours"),
                            React.createElement("li", null, "From Jaipur: approximately 3 hours"),
                            React.createElement("li", null, "Use the Delhi–Mumbai Expressway to reach the studio")
                          ),
                  React.createElement("h3", { className: "text-sm font-semibold text-sage mt-2 mb-2" }, "By Train"),
                  React.createElement("p", { className: "text-charcoal-soft leading-relaxed mb-6" }, "Nearest station: Alwar Junction Railway Station, approximately 15–20 minutes from the property. Autos and taxis are easily available outside."),
                  React.createElement("h3", { className: "text-sm font-semibold text-sage mt-2 mb-2" }, "By Air"),
                  React.createElement(
                            "ul",
                    { className: "space-y-2 text-charcoal-soft mb-6" },
                            React.createElement("li", null, "Jaipur International Airport: ~2.5–3 hours"),
                            React.createElement("li", null, "Delhi IGI Airport: ~3.5–4 hours")
                          ),
                  React.createElement("p", { className: "text-charcoal-soft leading-relaxed mb-6" }, "Cab pickup can be arranged on request. Once you reach Wonder Megacity / 200 ft Road, call or message us and we'll guide you to the exact tower for a seamless check-in."),
                  React.createElement("p", { className: "text-sm text-charcoal-muted italic" }, "Tip for guests: for the most convenient experience, we recommend using Google Maps navigation and staying in touch with us during the final 5 minutes of arrival.")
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
                                        React.createElement("li", null, "• Contact Ritumbhara directly for date-specific pricing and booking support"),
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
                  React.createElement(Link, { href: "/destinations/alwar", className: "inline-flex items-center min-h-[44px] text-burgundy font-semibold underline decoration-burgundy/30 underline-offset-4 hover:decoration-burgundy" }, "See the full Alwar destination guide →")
                ),
          React.createElement(
                  "section",
            { className: "py-10 md:py-12 border-t border-line" },
                  React.createElement(
                            "div",
                    { className: "max-w-xl mx-auto text-center" },
                            React.createElement("h2", { className: "text-3xl md:text-[2.5rem] text-charcoal mb-6" }, "Check Availability in Alwar"),
                            React.createElement(
                                        "div",
                              { className: "flex justify-center" },
                                        React.createElement(CheckAvailabilityWidget, { variant: "inline", defaultDestination: "alwar" })
                                      )
                          )
                )
        );
}
