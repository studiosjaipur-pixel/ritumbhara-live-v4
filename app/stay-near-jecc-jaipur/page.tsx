import { Metadata } from "next";
import Link from "next/link";
import FaqAccordion from "@/components/FaqAccordion";
import CheckAvailabilityWidget from "@/components/CheckAvailabilityWidget";
import JsonLd from "@/components/JsonLd";
import TrustStrip from "@/components/TrustStrip";
import { socialMetadata } from "@/lib/seo";
import { breadcrumbSchema, faqSchema } from "@/lib/schema";

const pageTitle = "Stay Near JECC Jaipur for Exhibitions | Ritumbhara";
const pageDescription =
  "Serviced studios in Jagatpura, Jaipur, about 7 minutes from JECC and 15 km from the airport. Studio 1212 sleeps two with a work desk and kitchenette — check your dates.";
const canonicalPath = "/stay-near-jecc-jaipur";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: canonicalPath },
  ...socialMetadata(canonicalPath, pageTitle, pageDescription),
};

const faqs = [
  {
    question: "How far is the stay from JECC?",
    answer:
      "The Jaipur Exhibition & Convention Centre is about 7 minutes by car from our Ashadeep Rainbow Studios in the Jagatpura area. Check the route for your exact entrance and reporting time before you travel.",
  },
  {
    question: "How far is Jaipur airport?",
    answer:
      "Jaipur International Airport (JAI, Sanganer) is around 15 km away, about a 26-minute drive by car or taxi.",
  },
  {
    question: "Which studio suits an exhibition or work trip?",
    answer:
      "Studio 1212 is a furnished option for up to two guests near Bombay Hospital, with a queen bed, work desk and kitchenette. Review the listing photos and amenities before booking.",
  },
  {
    question: "Can our team stay in more than one studio?",
    answer:
      "Studio 1212 sleeps up to two guests. If your team needs more space or separate rooms, send us your dates and guest count so we can check whether multiple studios are available.",
  },
  {
    question: "How do I get to JECC each morning?",
    answer:
      "Ride-hailing services like Uber and Ola operate throughout Jaipur and reach the property easily. Save both the studio address and your JECC entrance pin before your first morning.",
  },
  {
    question: "Can I book directly instead of through an OTA?",
    answer:
      "Yes. Check rates and availability for your dates on the property page, or contact Ritumbhara if you need more than one studio.",
  },
];

export default function StayNearJeccJaipurPage() {
  return (
    <main className="max-w-7xl mx-auto px-6 lg:px-10 pt-28 lg:pt-32 pb-24">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Jaipur", path: "/destinations/jaipur" },
          { name: "Stay near JECC Jaipur", path: canonicalPath },
        ])}
      />
      <JsonLd data={faqSchema(faqs)} />

      <section className="pt-6 pb-10 md:pb-12 border-b border-line">
        <p className="flex items-center gap-3 text-sm font-medium text-sage mb-3">
          <span aria-hidden="true" className="h-px w-8 bg-burgundy" />
          Jaipur · Jagatpura
        </p>
        <h1 className="text-[2.6rem] md:text-[3.25rem] lg:text-[3.75rem] text-charcoal leading-[1.04] mb-6">
          Stay Near JECC Jaipur
        </h1>
        <p className="text-lg text-charcoal-soft max-w-2xl mb-8">
          Travelling for an exhibition, conference or work trip at the Jaipur
          Exhibition &amp; Convention Centre? Our serviced studios at Ashadeep
          Rainbow Studios in the Jagatpura area are about 7 minutes by car
          from JECC, so your morning starts close to the venue — not across
          the city.
        </p>
        <div className="flex">
          <CheckAvailabilityWidget variant="inline" defaultDestination="jaipur" />
        </div>
      </section>

      <TrustStrip waRef="W-PAGE-jecc-TRUST" waMessage="Hi, I need a stay near JECC Jaipur. My exhibition dates, team size and guests are:" />

      <section className="py-10 md:py-12 border-b border-line max-w-3xl">
        <h2 className="text-3xl md:text-[2.5rem] text-charcoal mb-5">
          A base built around your exhibition day
        </h2>
        <h3 className="text-lg font-semibold mb-2">Work after the show floor</h3>
        <p className="text-charcoal-soft leading-relaxed mb-5">
          Studio 1212 is a furnished option for up to two guests near Bombay
          Hospital, with a queen bed, work desk and kitchenette — space to
          type up the day&apos;s conversations and prepare a light meal before
          an early start.
        </p>
        <Link
          href="/properties/studio-1212"
          className="inline-flex items-center min-h-[48px] px-6 bg-burgundy text-ivory font-semibold rounded-sm"
        >
          See Studio 1212 and photos
        </Link>

        <h3 className="text-lg font-semibold mt-8 mb-2">Bringing a team?</h3>
        <p className="text-charcoal-soft leading-relaxed mb-5">
          One studio sleeps up to two guests. If exhibitors or colleagues need
          separate rooms, send us your dates and guest count so we can check
          whether multiple studios are available for the same nights.
        </p>
        <Link
          href="/contact"
          className="inline-flex items-center min-h-[44px] text-burgundy font-semibold underline underline-offset-4"
        >
          Ask about multiple studios for your team
        </Link>

        <h3 className="text-lg font-semibold mt-8 mb-2">Plan the awkward ends</h3>
        <p className="text-charcoal-soft leading-relaxed mb-5">
          Setup and teardown days rarely match check-in and check-out times.
          Tell us your actual arrival and departure plans — a precise question
          about luggage on your last afternoon is easier to answer than a
          general enquiry about flexibility.
        </p>
        <p className="mt-4">
          <Link href="/journal/jaipur-stays-jecc-work-trip" className="text-burgundy underline underline-offset-4">
            Read our guide to a Jaipur work trip to JECC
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
        <h2 className="text-3xl md:text-[2.5rem] text-charcoal mb-5">Getting there</h2>
        <ul className="space-y-2 text-charcoal-soft mb-6">
          <li>Jaipur Exhibition &amp; Convention Centre: about 7 minutes by car</li>
          <li>Jaipur International Airport (JAI, Sanganer): around 15 km, about a 26-minute drive</li>
          <li>Getor Jagatpura Railway Station: about 7–8 km (approx. 7–10 minutes)</li>
          <li>Chokhi Dhani: about 6 minutes by car</li>
          <li>World Trade Park: about 12 minutes</li>
        </ul>
        <p className="text-charcoal-soft leading-relaxed">
          Ashadeep Rainbow Studios is in Karolan Ka Barh, Jeerota village —
          about 19 km from central Jaipur. For an exhibition trip, that trade
          works in your favour: you are close to JECC and the airport side of
          the city, with Hawa Mahal and City Palace each about 20 minutes away
          when you have an evening free.
        </p>
      </section>

      <section className="py-10 md:py-12 max-w-3xl">
        <h2 className="text-3xl md:text-[2.5rem] text-charcoal mb-6">
          Frequently Asked Questions
        </h2>
        <FaqAccordion items={faqs} />
      </section>

      <section className="pb-12 max-w-3xl">
        <Link
          href="/destinations/jaipur"
          className="inline-flex items-center min-h-[44px] text-burgundy font-semibold underline decoration-burgundy/30 underline-offset-4 hover:decoration-burgundy"
        >
          See the full Jaipur destination guide →
        </Link>
      </section>

      <section className="py-10 md:py-12 border-t border-line">
        <div className="max-w-xl mx-auto text-center">
          <h2 className="text-3xl md:text-[2.5rem] text-charcoal mb-6">
            Check Availability Near JECC
          </h2>
          <div className="flex justify-center">
            <Link
              href="/properties/studio-1212#book"
              className="inline-flex items-center min-h-[48px] px-6 bg-burgundy text-ivory font-semibold rounded-sm"
            >
              See availability for Studio 1212
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
