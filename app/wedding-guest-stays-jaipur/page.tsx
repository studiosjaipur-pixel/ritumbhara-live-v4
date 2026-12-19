import { Metadata } from "next";
import Link from "next/link";
import FaqAccordion from "@/components/FaqAccordion";
import CheckAvailabilityWidget from "@/components/CheckAvailabilityWidget";
import JsonLd from "@/components/JsonLd";
import TrustStrip from "@/components/TrustStrip";
import { socialMetadata } from "@/lib/seo";
import { breadcrumbSchema, faqSchema } from "@/lib/schema";

const pageTitle = "Wedding Guest Stays in Jaipur, Studios for Family Groups | Ritumbhara";
const pageDescription =
  "Serviced studios in Jagatpura, Jaipur for wedding guests and family overflow. Multiple studios for the same nights, book direct with live prices. Send dates and guest count.";
const canonicalPath = "/wedding-guest-stays-jaipur";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: canonicalPath },
  ...socialMetadata(canonicalPath, pageTitle, pageDescription),
};

const faqs = [
  {
    question: "Can our wedding guests stay in multiple studios?",
    answer:
      "Yes, subject to availability for your dates. Each studio sleeps up to two guests, so families can take separate studios in the same building instead of splitting across hotels. Send us your dates and guest count on WhatsApp and we will check how many studios are free together.",
  },
  {
    question: "Where are the studios?",
    answer:
      "Ashadeep Rainbow Studios is in Karolan Ka Barh, Jeerota village, in the Jagatpura area of Jaipur, about 19 km from central Jaipur and around 15 km from Jaipur International Airport. It suits weddings and venues on the Jagatpura, JECC and airport side of the city. Check your venue route before booking.",
  },
  {
    question: "How do guests book and pay?",
    answer:
      "Guests can book direct on this site with live prices, no OTA fees and instant confirmation. For a block of studios, one family member can message us on WhatsApp with dates and guest count and we will help coordinate.",
  },
  {
    question: "What if guest numbers change?",
    answer:
      "Direct bookings carry free cancellation up to 1 day before check in. Tell us early if numbers move, so extra studios can be released or added while they are still available.",
  },
  {
    question: "Is this a wedding venue?",
    answer:
      "No. Ritumbhara provides guest accommodation only, serviced studios for family and guests to sleep, dress and rest between functions. Your venue, catering and events stay with your wedding team.",
  },
];

export default function WeddingGuestStaysJaipurPage() {
  return (
    <main className="max-w-7xl mx-auto px-6 lg:px-10 pt-28 lg:pt-32 pb-24">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Jaipur", path: "/destinations/jaipur" },
          { name: "Wedding guest stays Jaipur", path: canonicalPath },
        ])}
      />
      <JsonLd data={faqSchema(faqs)} />

      <section className="pt-6 pb-10 md:pb-12 border-b border-line">
        <p className="flex items-center gap-3 text-sm font-medium text-sage mb-3">
          <span aria-hidden="true" className="h-px w-8 bg-burgundy" />
          Jaipur · Jagatpura
        </p>
        <h1 className="text-[2.6rem] md:text-[3.25rem] lg:text-[3.75rem] text-charcoal leading-[1.04] mb-6">
          Wedding Guest Stays in Jaipur
        </h1>
        <p className="text-lg text-charcoal-soft max-w-2xl mb-8">
          The venue is booked, the guest list is not sleeping there. Our
          serviced studios in Jagatpura give wedding family and overflow
          guests their own rooms in one building, with live prices and direct
          booking instead of last minute hotel hunting.
        </p>
        <div className="flex">
          <CheckAvailabilityWidget variant="inline" defaultDestination="jaipur" />
        </div>
      </section>

      <TrustStrip
        waRef="W-PAGE-wedding-TRUST"
        waMessage="Hi, I need wedding guest studios in Jaipur. Wedding dates, venue area and guest count are:"
      />

      <section className="py-10 md:py-12 border-b border-line max-w-3xl">
        <h2 className="text-3xl md:text-[2.5rem] text-charcoal mb-5">
          One building, separate rooms
        </h2>
        <p className="text-charcoal-soft leading-relaxed mb-5">
          Each studio sleeps up to two guests, so elders, couples and cousins
          get privacy without scattering across the city. Studio 1212 shows
          the format: queen bed, work desk and kitchenette for getting ready
          and resting between functions.
        </p>
        <Link
          href="/properties/studio-1212"
          className="inline-flex items-center min-h-[48px] px-6 bg-burgundy text-ivory font-semibold rounded-sm"
        >
          See Studio 1212 and photos
        </Link>

        <h3 className="text-lg font-semibold mt-8 mb-2">Block studios early</h3>
        <p className="text-charcoal-soft leading-relaxed mb-5">
          Wedding dates fill first. Send us your dates, venue area and guest
          count on WhatsApp and we will check how many studios are free
          together for those nights. Direct bookings carry free cancellation
          up to 1 day before check in if guest numbers change.
        </p>
        <p className="mt-4">
          <Link href="/packages#jaipur-wedding-studio-block" className="text-burgundy underline underline-offset-4">
            See group booking guidance for wedding studio blocks
          </Link>
        </p>
        <p className="mt-3">
          <Link href="/serviced-apartments-jaipur" className="text-burgundy underline underline-offset-4">
            Compare all serviced apartments in Jagatpura, Jaipur
          </Link>
        </p>
        <p className="mt-3">
          <Link href="/book" className="text-burgundy underline underline-offset-4">
            Check dates across all Ritumbhara stays
          </Link>
        </p>
      </section>

      <section className="py-10 md:py-12 max-w-3xl">
        <h2 className="text-3xl md:text-[2.5rem] text-charcoal mb-6">
          Frequently Asked Questions
        </h2>
        <FaqAccordion items={faqs} />
      </section>

      <section className="py-10 md:py-12 border-t border-line">
        <div className="max-w-xl mx-auto text-center">
          <h2 className="text-3xl md:text-[2.5rem] text-charcoal mb-6">
            Check Wedding Dates
          </h2>
          <div className="flex justify-center">
            <Link
              href="/book?destination=jaipur"
              className="inline-flex items-center min-h-[48px] px-6 bg-burgundy text-ivory font-semibold rounded-sm"
            >
              See Jaipur stays and live prices
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
