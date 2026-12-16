import { Metadata } from "next";
import React from "react";
import Link from "next/link";
import FaqAccordion from "@/components/FaqAccordion";
import CheckAvailabilityWidget from "@/components/CheckAvailabilityWidget";
import { socialMetadata } from "@/lib/seo";
import { breadcrumbSchema, faqSchema } from "@/lib/schema";
import JsonLd from "@/components/JsonLd";

const pageTitle = "Private Pool Villa Near Sariska | Ritumbhara";
const pageDescription = "Villa 65 in Dhanwala, 12 km from Alwar city: three bedrooms, a private pool and garden for up to six guests near Sariska Tiger Reserve. Check your dates.";

export const metadata: Metadata = {
    title: { absolute: pageTitle },
    description: pageDescription,
    alternates: { canonical: "/stays-in-sariska" },
    ...socialMetadata("/stays-in-sariska", pageTitle, pageDescription),
};

const faqs = [
  {
        q: "How far is the villa from Alwar city?",
        a: "The property is a straightforward 12 km (about 30 minutes) drive from Alwar city. Free, ample parking is available on the premises for multiple vehicles.",
  },
  {
        q: "How do I get there from Delhi?",
        a: "Approximately 160 km via NH48 and NH248A, around 3 to 3.5 hours — a comfortable weekend road trip.",
  },
  {
        q: "How do I get there from Jaipur?",
        a: "Approximately 150 km via NH48, around 2.5 to 3 hours by road.",
  },
  {
        q: "Can I reach the villa by train?",
        a: "Alwar Railway Station is 15 km away and well-connected to Delhi, Jaipur, and other major cities. From the station, you can hire a local cab to reach the property — our co-host is also happy to help with reliable local taxi recommendations for arrival or sightseeing.",
  },
  {
        q: "What's the final stretch of the drive like?",
        a: "The last stretch leading to the property passes through a beautiful, rustic rural area. Standard cars access it daily, but an SUV or high-clearance vehicle is recommended for maximum comfort, especially during the monsoon season.",
  },
  {
        q: "Is there anything to see besides the villa itself?",
        a: "Sariska Tiger Reserve, with its Neelkanth Mahadev Temple, Pandupol Hanuman Temple, and Kankwari Fort, is nearby, and Alwar city adds Bala Quila Fort and Siliserh Lake for a day trip.",
  },
  {
        q: "Can I book directly instead of through an OTA?",
        a: "Yes. Booking directly lets you contact Ritumbhara for date-specific pricing and booking support. Compare the final price and cancellation terms for your dates before confirming.",
  },
  ];


export default function SariskaStaysPage() {
    return React.createElement(
          "main",
      { className: "max-w-7xl mx-auto px-6 lg:px-10 pt-28 lg:pt-32 pb-24" },
    React.createElement(JsonLd, { data: breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Sariska", path: "/destinations/sariska" }, { name: "Private pool villa near Sariska", path: "/stays-in-sariska" }]) }),
    React.createElement(JsonLd, { data: faqSchema(faqs.map(function (f) { return { question: f.q, answer: f.a }; })) }),
          React.createElement(
                  "section",
            { className: "pt-6 pb-10 md:pb-12 border-b border-line" },
                  React.createElement("p", { className: "flex items-center gap-3 text-sm font-medium text-sage mb-3" }, React.createElement("span", { "aria-hidden": true, className: "h-px w-8 bg-burgundy" }), "Sariska"),
                  React.createElement("h1", { className: "text-[2.6rem] md:text-[3.25rem] lg:text-[3.75rem] text-charcoal leading-[1.04] mb-6" }, "Private Pool Villa Near Sariska"),
                  React.createElement("p", { className: "text-lg text-charcoal-soft max-w-2xl mb-8" }, "Villa 65 is a three-bedroom private pool villa with a garden for up to six guests in Dhanwala, Alwar district. Plan a weekend escape from Delhi NCR or Jaipur."),
                  React.createElement(
                            "div",
                    { className: "flex" },
                            React.createElement(CheckAvailabilityWidget, { variant: "inline", defaultDestination: "sariska" })
                          )
                ),
          React.createElement("section", { className: "py-10 md:py-12 border-b border-line max-w-3xl" },
            React.createElement("h2", { className: "text-3xl md:text-[2.5rem] text-charcoal mb-5" }, "Your weekend at Villa 65"),
            React.createElement("p", { className: "text-charcoal-soft leading-relaxed mb-5" }, "Spend the first evening together in the garden, plan a separate safari or sightseeing outing the next day, and leave time to enjoy the private pool. Confirm safari availability separately before finalising your travel dates."),
            React.createElement("h3", { className: "text-lg font-semibold text-charcoal mt-7 mb-2" }, "Which Sariska safari gate should I plan around?"),
            React.createElement("p", { className: "text-charcoal-soft leading-relaxed mb-4" }, "Use the gate named on your safari permit. The Sariska main gate and Tehla Gate are separate entrances. For an early safari, check the drive from Villa 65 in Dhanwala to the exact gate before booking your stay, and allow time for the reporting instructions on your permit."),
            React.createElement("p", { className: "text-charcoal-soft leading-relaxed mb-5" }, "For two nights from Delhi NCR or Jaipur, arrive on day one, keep day two for the safari and leave the last morning free. Villa 65 suits a group of up to six that wants all three bedrooms and the private pool to itself. If your priority is the shortest drive to Tehla for an early slot, compare a stay closer to that gate before deciding."),
            React.createElement("p", { className: "text-charcoal-soft leading-relaxed mb-5" }, "Book the safari separately and check the gate on the ", React.createElement("a", { href: "https://forest.rajasthan.gov.in/content/raj/forest/hi/forest-department/fmdss-.html", className: "text-burgundy underline underline-offset-4" }, "Rajasthan Forest Department’s wildlife booking guide"), "."),
            React.createElement(Link, { href: "/properties/villa-65-sariska", className: "inline-flex items-center min-h-[48px] px-6 bg-burgundy text-ivory font-semibold rounded-sm" }, "Explore Villa 65 and check rates"),
            React.createElement("p", { className: "mt-4" }, React.createElement(Link, { href: "/journal/where-to-stay-near-sariska", className: "text-burgundy underline underline-offset-4" }, "Read our guide to staying near Sariska")),
            React.createElement("p", { className: "mt-3" }, React.createElement(Link, { href: "/studios-in-alwar", className: "text-burgundy underline underline-offset-4" }, "Compare studios and a family apartment in Alwar city")),
            React.createElement("p", { className: "mt-3" }, React.createElement(Link, { href: "/book", className: "text-burgundy underline underline-offset-4" }, "Check dates across all Ritumbhara stays"))
          ),
          React.createElement(
                  "section",
            { className: "py-10 md:py-12 max-w-3xl" },
                  React.createElement("h2", { className: "text-3xl md:text-[2.5rem] text-charcoal mb-5" }, "About Sariska"),
                  React.createElement("p", { className: "text-charcoal-soft leading-relaxed mb-4" }, "This villa sits in a scenic, rural stretch of the Alwar district, just 12 km from Alwar city and within easy reach of Sariska Tiger Reserve — home to the 6th-century Neelkanth Mahadev Temple, the Pandupol Hanuman Temple, and Kankwari Fort, all set in the Aravalli hills."),
                  React.createElement("p", { className: "text-charcoal-soft leading-relaxed" }, "Staying here puts you close to jeep safaris and the reserve's temples, while Alwar city's Bala Quila Fort and Siliserh Lake are a short drive away for a day trip.")
                ),
          React.createElement(
                  "section",
            { className: "py-10 md:py-12 max-w-3xl" },
                  React.createElement("h2", { className: "text-3xl md:text-[2.5rem] text-charcoal mb-5" }, "Getting There"),
                  React.createElement("p", { className: "text-charcoal-soft leading-relaxed mb-6" }, "Getting around is easy with a private vehicle, which is highly recommended given the scenic, rural location."),
                  React.createElement("h3", { className: "text-sm font-semibold text-sage mt-2 mb-2" }, "By Car / Self-Drive"),
                  React.createElement(
                            "ul",
                    { className: "space-y-2 text-charcoal-soft mb-6" },
                            React.createElement("li", null, "From Alwar city: 12 km, about 30 minutes. Free, ample on-site parking for multiple vehicles."),
                            React.createElement("li", null, "From Delhi: approximately 160 km via NH48 and NH248A, around 3 to 3.5 hours."),
                            React.createElement("li", null, "From Jaipur: approximately 150 km via NH48, around 2.5 to 3 hours.")
                          ),
                  React.createElement("h3", { className: "text-sm font-semibold text-sage mt-2 mb-2" }, "By Train & Taxi"),
                  React.createElement("p", { className: "text-charcoal-soft leading-relaxed mb-6" }, "Alwar Railway Station is 15 km away and well-connected to Delhi, Jaipur, and other major cities. From the station, hire a local cab to reach the property — our co-host is also happy to help with reliable local taxi recommendations for arrival or sightseeing."),
                  React.createElement("h3", { className: "text-sm font-semibold text-sage mt-2 mb-2" }, "Nearby Essentials"),
                  React.createElement(
                            "ul",
                    { className: "space-y-2 text-charcoal-soft mb-6" },
                            React.createElement("li", null, "Petrol station: ~8 km"),
                            React.createElement("li", null, "Grocery & local market: ~10 km"),
                            React.createElement("li", null, "ATM & pharmacy: ~10–12 km (in Alwar city)")
                          ),
                  React.createElement("p", { className: "text-sm text-charcoal-muted italic" }, "Please note: the final stretch leading to the property passes through a beautiful, rustic rural area. While standard cars access it daily, an SUV or high-clearance vehicle is recommended for maximum comfort, especially during the monsoon season.")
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
                  React.createElement(Link, { href: "/destinations/sariska", className: "inline-flex items-center min-h-[44px] text-burgundy font-semibold underline decoration-burgundy/30 underline-offset-4 hover:decoration-burgundy" }, "See the full Sariska destination guide →")
                ),
          React.createElement(
                  "section",
            { className: "py-10 md:py-12 border-t border-line" },
                  React.createElement(
                            "div",
                    { className: "max-w-xl mx-auto text-center" },
                            React.createElement("h2", { className: "text-3xl md:text-[2.5rem] text-charcoal mb-6" }, "Check Availability Near Sariska"),
                            React.createElement(
                                        "div",
                              { className: "flex justify-center" },
                                        React.createElement(CheckAvailabilityWidget, { variant: "inline", defaultDestination: "sariska" })
                                      )
                          )
                )
        );
}
