import { Metadata } from "next";
import Link from "next/link";
import FaqAccordion from "@/components/FaqAccordion";
import CheckAvailabilityWidget from "@/components/CheckAvailabilityWidget";
import JsonLd from "@/components/JsonLd";
import TrustStrip from "@/components/TrustStrip";
import { socialMetadata } from "@/lib/seo";
import { breadcrumbSchema, faqSchema } from "@/lib/schema";

const pageTitle = "Stay Near Bombay Hospital Jaipur for Patient Families | Ritumbhara";
const pageDescription =
  "Serviced studios in Jagatpura, Jaipur near Bombay Hospital for patient attendants and visiting family. Kitchenette, work desk, weekly stays. Check your dates and book direct.";
const canonicalPath = "/stay-near-bombay-hospital-jaipur";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: canonicalPath },
  ...socialMetadata(canonicalPath, pageTitle, pageDescription),
};

const faqs = [
  {
    question: "Who is this stay for?",
    answer:
      "Family members and attendants travelling with a patient at Bombay Hospital in Jagatpura, Jaipur, who need a quiet studio nearby instead of a hotel room across the city. Studio 1212 sleeps up to two guests with a queen bed, work desk and kitchenette.",
  },
  {
    question: "Can we cook simple food during a long stay?",
    answer:
      "Studio 1212 has a kitchenette, so attendants can prepare light meals and keep to the patient's routine. Check the listing photos and amenities for exactly what is included before booking.",
  },
  {
    question: "What if the discharge date moves?",
    answer:
      "Book the nights you are sure about first. Direct bookings here carry free cancellation up to 1 day before check in, and if you need extra nights, message us on WhatsApp with your dates so we can check availability before you rebook.",
  },
  {
    question: "Can more family members stay nearby?",
    answer:
      "One studio sleeps up to two guests. If more family is travelling, send us your dates and guest count and we will check whether multiple studios are free for the same nights.",
  },
  {
    question: "How far is the airport?",
    answer:
      "Jaipur International Airport (JAI, Sanganer) is around 15 km away, about a 26 minute drive by car or taxi. Ride hailing services like Uber and Ola reach the property easily.",
  },
  {
    question: "Can I book directly instead of through an OTA?",
    answer:
      "Yes. Book direct on this site for no OTA fees and instant confirmation, or message us on WhatsApp if your dates are uncertain and you want help choosing.",
  },
];

export default function StayNearBombayHospitalJaipurPage() {
  return (
    <main className="max-w-7xl mx-auto px-6 lg:px-10 pt-28 lg:pt-32 pb-24">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Jaipur", path: "/destinations/jaipur" },
          { name: "Stay near Bombay Hospital Jaipur", path: canonicalPath },
        ])}
      />
      <JsonLd data={faqSchema(faqs)} />

      <section className="pt-6 pb-10 md:pb-12 border-b border-line">
        <p className="flex items-center gap-3 text-sm font-medium text-sage mb-3">
          <span aria-hidden="true" className="h-px w-8 bg-burgundy" />
          Jaipur · Jagatpura
        </p>
        <h1 className="text-[2.6rem] md:text-[3.25rem] lg:text-[3.75rem] text-charcoal leading-[1.04] mb-6">
          Stay Near Bombay Hospital Jaipur
        </h1>
        <p className="text-lg text-charcoal-soft max-w-2xl mb-8">
          When someone you love is in hospital, the attendant needs rest too.
          Our serviced studios at Ashadeep Rainbow Studios in Jagatpura are
          near Bombay Hospital, with a kitchenette for simple food and a quiet
          room to recover between hospital hours.
        </p>
        <div className="flex">
          <CheckAvailabilityWidget variant="inline" defaultDestination="jaipur" />
        </div>
      </section>

      <TrustStrip
        waRef="W-PAGE-hospital-TRUST"
        waMessage="Hi, I need a stay near Bombay Hospital Jaipur. My dates and guests are:"
      />

      <section className="py-10 md:py-12 border-b border-line max-w-3xl">
        <h2 className="text-3xl md:text-[2.5rem] text-charcoal mb-5">
          Built for attendant routines
        </h2>
        <h3 className="text-lg font-semibold mb-2">Sleep, cook, repeat</h3>
        <p className="text-charcoal-soft leading-relaxed mb-5">
          Studio 1212 is a furnished option for up to two guests near Bombay
          Hospital, with a queen bed, work desk and kitchenette. Prepare light
          meals, keep medicines and reports organised, and sleep properly
          between visits.
        </p>
        <Link
          href="/properties/studio-1212"
          className="inline-flex items-center min-h-[48px] px-6 bg-burgundy text-ivory font-semibold rounded-sm"
        >
          See Studio 1212 and photos
        </Link>

        <h3 className="text-lg font-semibold mt-8 mb-2">Dates that may move</h3>
        <p className="text-charcoal-soft leading-relaxed mb-5">
          Treatment timelines change. Direct bookings carry free cancellation
          up to 1 day before check in. If discharge moves and you need more
          nights, tell us early on WhatsApp so we can check the same studio
          before it is booked by someone else.
        </p>

        <h3 className="text-lg font-semibold mt-8 mb-2">More family travelling?</h3>
        <p className="text-charcoal-soft leading-relaxed mb-5">
          One studio sleeps up to two guests. Send us your dates and guest
          count and we will check whether multiple studios are available for
          the same nights, so family stays close instead of scattering across
          hotels.
        </p>
        <p className="mt-4">
          <Link href="/serviced-apartments-jaipur" className="text-burgundy underline underline-offset-4">
            Compare all serviced apartments in Jagatpura, Jaipur
          </Link>
        </p>
        <p className="mt-3">
          <Link href="/stay-near-jecc-jaipur" className="text-burgundy underline underline-offset-4">
            Also travelling for JECC? See the exhibition stay page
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
            Check Availability Near Bombay Hospital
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
