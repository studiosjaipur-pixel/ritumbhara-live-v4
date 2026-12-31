import { Metadata } from "next";
import React from "react";
import Link from "next/link";
import FaqAccordion from "@/components/FaqAccordion";
import { socialMetadata } from "@/lib/seo";
import { breadcrumbSchema, faqSchema } from "@/lib/schema";
import JsonLd from "@/components/JsonLd";

const pageTitle = "Serviced Apartments in Jagatpura, Jaipur Near JECC | Ritumbhara";
const pageDescription = "Compare serviced studios at Ashadeep Rainbow Studios in Jagatpura, Jaipur, near JECC. Check kitchen facilities, guest capacity and live rates for your dates.";
const canonicalPath = "/serviced-apartments-jaipur";

export const metadata: Metadata = {
    title: { absolute: pageTitle },
    description: pageDescription,
    alternates: { canonical: canonicalPath },
    ...socialMetadata(canonicalPath, pageTitle, pageDescription),
};

const faqs = [
  { q: "Where exactly are the apartments located?", a: "At Ashadeep Rainbow Studios, Karolan Ka Barh, Jeerota village, in the Jagatpura area — about 19 km from central Jaipur." },
  { q: "How far is the airport?", a: "Jaipur International Airport (JAI, Sanganer) is around 15 km away, about a 26-minute drive." },
  { q: "Is the property well connected by train?", a: "Yes — Getor Jagatpura Railway Station is about 7–8 km away (7–10 minutes), Gandhinagar Jaipur Station is 10–12 km (14–15 minutes), Durgapura Railway Station is a 15–20 minute drive, and the Main Jaipur Railway Station is 18–20.7 km." },
  { q: "What's nearby for sightseeing?", a: "Chokhi Dhani is about 6 minutes by car, the Jaipur Exhibition & Convention Centre about 7 minutes, World Trade Park about 12 minutes, and Hawa Mahal and City Palace are each about 20 minutes away." },
  { q: "How do guests get around?", a: "Uber and Ola operate throughout Jaipur and reach the property easily. For the tourist circuit, booking a self-drive car or hiring a cab for the day is the most comfortable option — we're also happy to help with route details, transport bookings, or maps for local sightseeing." },
  { q: "Are these suitable for longer stays?", a: "Studio 1212 has a kitchenette and a work desk and sleeps up to two guests. Check the property page for your dates and amenities." },
  { q: "Can I book directly instead of through an OTA?", a: "Yes. Check rates and availability for your dates on the property page, or contact Ritumbhara if you need more than one studio." },
  ];


export default function JaipurServicedApartmentsPage() {
    return React.createElement(
          "main",
      { className: "max-w-7xl mx-auto px-6 lg:px-10 pt-28 lg:pt-32 pb-24" },
    React.createElement(JsonLd, { data: breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Jaipur", path: "/destinations/jaipur" }, { name: "Serviced apartments in Jagatpura, Jaipur", path: canonicalPath }]) }),
    React.createElement(JsonLd, { data: faqSchema(faqs.map(function (f) { return { question: f.q, answer: f.a }; })) }),
          React.createElement(
                  "section",
            { className: "pt-6 pb-10 md:pb-12 border-b border-line" },
                  React.createElement("p", { className: "flex items-center gap-3 text-sm font-medium text-sage mb-3" }, React.createElement("span", { "aria-hidden": true, className: "h-px w-8 bg-burgundy" }), "Jaipur"),
                  React.createElement("h1", { className: "text-[2.6rem] md:text-[3.25rem] lg:text-[3.75rem] text-charcoal leading-[1.04] mb-6" }, "Serviced Apartments in Jagatpura, Jaipur"),
                  React.createElement("p", { className: "text-lg text-charcoal-soft max-w-2xl mb-8" }, "Ritumbhara’s Jaipur stays are at Ashadeep Rainbow Studios in the Jagatpura area. Studio 1212 is a furnished option for up to two guests near Bombay Hospital, with a queen bed, work desk and kitchenette."),
                  React.createElement(
                            "div",
                    { className: "flex flex-wrap items-center gap-4" },
                            React.createElement(Link, { href: "/properties/studio-1212#book", className: "inline-flex items-center min-h-[48px] px-6 bg-burgundy text-ivory font-semibold rounded-sm" }, "Check dates for Studio 1212"),
                            React.createElement(Link, { href: "/destinations/jaipur", className: "inline-flex items-center min-h-[48px] text-burgundy font-semibold underline underline-offset-4" }, "Compare all Jaipur studios")
                          )
                ),
          React.createElement("section", { className: "py-10 md:py-12 border-b border-line max-w-3xl" },
            React.createElement("h2", { className: "text-3xl md:text-[2.5rem] text-charcoal mb-5" }, "Find a Jaipur stay that fits your trip"),
            React.createElement("h3", { className: "text-lg font-semibold mb-2" }, "Bringing more than two guests?"),
            React.createElement("p", { className: "text-charcoal-soft leading-relaxed mb-5" }, "Studio 1212 is one studio for up to two guests, not a multi-bedroom apartment. If you need more space or separate rooms, send us your dates and guest count so we can check whether multiple studios are available."),
            React.createElement(Link, { href: "/contact", className: "inline-flex items-center min-h-[48px] mb-6 text-burgundy font-semibold underline underline-offset-4" }, "Ask about multiple studios"),
            React.createElement("h3", { className: "text-lg font-semibold mb-2" }, "Which Jagatpura studios have cooking facilities?"),
            React.createElement("p", { className: "text-charcoal-soft leading-relaxed mb-4" }, "The following Jaipur studios have a listed kitchen or kitchenette and a recorded maximum of two guests each. Check the individual listing for appliances and dates. For families or teams of more than two, ask about separate studios; availability together is not guaranteed."),
            React.createElement("ul", { className: "divide-y divide-line border-y border-line mb-5" },
              React.createElement("li", { key: "212", className: "py-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1" }, React.createElement(Link, { href: "/properties/studio-212", className: "text-burgundy font-semibold underline underline-offset-4" }, "Studio 212"), React.createElement("span", { className: "text-sm text-charcoal-soft" }, "Up to 2 guests · Kitchen listed; dedicated workspace")),
              React.createElement("li", { key: "615", className: "py-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1" }, React.createElement(Link, { href: "/properties/studio-615", className: "text-burgundy font-semibold underline underline-offset-4" }, "Studio 615"), React.createElement("span", { className: "text-sm text-charcoal-soft" }, "Up to 2 guests · Kitchen listed; dedicated work desk")),
              React.createElement("li", { key: "616", className: "py-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1" }, React.createElement(Link, { href: "/properties/studio-616", className: "text-burgundy font-semibold underline underline-offset-4" }, "Studio 616"), React.createElement("span", { className: "text-sm text-charcoal-soft" }, "Up to 2 guests · Kitchen listed; Juliet balcony")),
              React.createElement("li", { key: "711", className: "py-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1" }, React.createElement(Link, { href: "/properties/studio-711", className: "text-burgundy font-semibold underline underline-offset-4" }, "Studio 711"), React.createElement("span", { className: "text-sm text-charcoal-soft" }, "Up to 2 guests · Kitchenette; workspace")),
              React.createElement("li", { key: "909", className: "py-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1" }, React.createElement(Link, { href: "/properties/studio-909", className: "text-burgundy font-semibold underline underline-offset-4" }, "Studio 909"), React.createElement("span", { className: "text-sm text-charcoal-soft" }, "Up to 2 guests · Kitchen listed; queen bed and Juliet balcony")),
              React.createElement("li", { key: "1210", className: "py-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1" }, React.createElement(Link, { href: "/properties/studio-1210", className: "text-burgundy font-semibold underline underline-offset-4" }, "Studio 1210"), React.createElement("span", { className: "text-sm text-charcoal-soft" }, "Up to 2 guests · Kitchenette; workspace")),
              React.createElement("li", { key: "1211", className: "py-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1" }, React.createElement(Link, { href: "/properties/studio-1211", className: "text-burgundy font-semibold underline underline-offset-4" }, "Studio 1211"), React.createElement("span", { className: "text-sm text-charcoal-soft" }, "Up to 2 guests · Kitchen listed; dedicated workspace")),
              React.createElement("li", { key: "1212", className: "py-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1" }, React.createElement(Link, { href: "/properties/studio-1212", className: "text-burgundy font-semibold underline underline-offset-4" }, "Studio 1212"), React.createElement("span", { className: "text-sm text-charcoal-soft" }, "Up to 2 guests · Kitchenette; queen bed and desk")),
              React.createElement("li", { key: "1213", className: "py-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1" }, React.createElement(Link, { href: "/properties/studio-1213", className: "text-burgundy font-semibold underline underline-offset-4" }, "Studio 1213"), React.createElement("span", { className: "text-sm text-charcoal-soft" }, "Up to 2 guests · Kitchen listed; queen bed and Juliet balcony"))
            ),
            React.createElement("h3", { className: "text-lg font-semibold mb-2" }, "Business trips and exhibition visits"),
            React.createElement("p", { className: "text-charcoal-soft leading-relaxed mb-5" }, "Travelling for meetings or an event at Jaipur Exhibition & Convention Centre? Compare the exact property location, workspace, Wi-Fi and transport options before choosing your stay."),
            React.createElement("p", { className: "text-charcoal-soft leading-relaxed mb-4" }, "For corporate visitors, project teams or exhibition delegates, request a date-specific accommodation quote at Ashadeep Rainbow Studios. Include your company name, check-in and check-out dates, number of guests and studios needed each night, and any invoicing requirements. We can then check suitable units and availability before confirming a quote."),
            React.createElement(Link, { href: "/contact", className: "inline-flex items-center min-h-[48px] mb-6 text-burgundy font-semibold underline underline-offset-4" }, "Request a corporate accommodation quote"),
            React.createElement("p", { className: "mb-6" }, React.createElement(Link, { href: "/packages#jaipur-wedding-studio-block", className: "text-burgundy underline underline-offset-4" }, "Planning wedding guest accommodation? See group booking guidance.")),
            React.createElement("h3", { className: "text-lg font-semibold mb-2" }, "Couple stays and longer visits"),
            React.createElement("p", { className: "text-charcoal-soft leading-relaxed mb-5" }, "For a weekend or a longer visit, Studio 1212 gives two guests a place to prep a light meal and a separate desk for work. Review the listing photos and amenities before booking."),
            React.createElement(Link, { href: "/properties/studio-1212", className: "inline-flex items-center min-h-[48px] px-6 bg-burgundy text-ivory font-semibold rounded-sm" }, "See Studio 1212 and photos"),
            React.createElement("p", { className: "mt-4" }, React.createElement(Link, { href: "/destinations/jaipur", className: "text-burgundy underline underline-offset-4" }, "Explore the Jaipur destination guide")),
            React.createElement("p", { className: "mt-3" }, React.createElement(Link, { href: "/journal/best-time-to-visit-jaipur", className: "text-burgundy underline underline-offset-4" }, "Plan your visit: best time to visit Jaipur")),
            React.createElement("p", { className: "mt-3" }, React.createElement(Link, { href: "/stay-near-jecc-jaipur", className: "text-burgundy underline underline-offset-4" }, "Staying near JECC for an exhibition or work trip?")),
            React.createElement("p", { className: "mt-3" }, React.createElement(Link, { href: "/journal/jaipur-stays-jecc-work-trip", className: "text-burgundy underline underline-offset-4" }, "Read our guide to a Jaipur work trip to JECC")),
            React.createElement("p", { className: "mt-3" }, React.createElement(Link, { href: "/stay-near-bombay-hospital-jaipur", className: "text-burgundy underline underline-offset-4" }, "Staying near Bombay Hospital with family?")),
            React.createElement("p", { className: "mt-3" }, React.createElement(Link, { href: "/wedding-guest-stays-jaipur", className: "text-burgundy underline underline-offset-4" }, "Need wedding guest studios in Jaipur?")),
            React.createElement("p", { className: "mt-3" }, React.createElement(Link, { href: "/book", className: "text-burgundy underline underline-offset-4" }, "Check dates across all Ritumbhara stays"))
          ),
          React.createElement(
                  "section",
            { className: "py-10 md:py-12 max-w-3xl" },
                  React.createElement("h2", { className: "text-3xl md:text-[2.5rem] text-charcoal mb-5" }, "About Jaipur"),
                  React.createElement("p", { className: "text-charcoal-soft leading-relaxed mb-4" }, "Ashadeep Rainbow Studios is in Karolan Ka Barh, Jeerota village — about 19 km from central Jaipur, close to both local life and city amenities. Central Jaipur's landmarks — Hawa Mahal, City Palace, and Jantar Mantar — along with the hilltop Amber Fort and Nahargarh Fort, are all a manageable drive away."),
                  React.createElement("p", { className: "text-charcoal-soft leading-relaxed" }, "A kitchenette and work desk are useful when you need to prepare light meals or work during your stay. Check the property details for exactly what’s included.")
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
                                        React.createElement("li", null, "• Check rates and availability for your dates on the property page"),
                                        React.createElement("li", null, "• Direct WhatsApp support before, during, and after your stay"),
                                        React.createElement("li", null, "• Review photos, studio amenities and guest capacity before booking")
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
                                        React.createElement(Link, { href: "/properties/studio-1212#book", className: "inline-flex items-center min-h-[48px] px-6 bg-burgundy text-ivory font-semibold rounded-sm" }, "See availability for Studio 1212")
                                      )
                          )
                )
        );
}
