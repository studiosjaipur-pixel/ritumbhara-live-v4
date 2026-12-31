import { Metadata } from "next";
import Link from "next/link";
import FaqAccordion from "@/components/FaqAccordion";
import JsonLd from "@/components/JsonLd";
import { socialMetadata } from "@/lib/seo";
import { breadcrumbSchema, faqSchema } from "@/lib/schema";
import { WHATSAPP_BASE_URL } from "@/lib/whatsapp";

const pageTitle = "New Year Party 31 December, Poolside at Ritumbhara Resort | Ritumbhara";
const pageDescription =
  "Celebrate New Year Eve by the pool at Ritumbhara Resort on 31 December, 8 pm to 12 am. Unlimited IMFL beverages, buffet dinner, DJ, decoration and bonfire. Message us to reserve your couple entry.";
const canonicalPath = "/new-year-party";

export const metadata: Metadata = {
  title: { absolute: pageTitle },
  description: pageDescription,
  alternates: { canonical: canonicalPath },
  ...socialMetadata(canonicalPath, pageTitle, pageDescription),
};

const faqs = [
  {
    question: "When is the New Year party?",
    answer:
      "31 December, from 8 pm to 12 am, poolside at Ritumbhara Resort.",
  },
  {
    question: "What is included?",
    answer:
      "Unlimited IMFL beverages, buffet dinner, DJ, decoration and a bonfire are included in the party.",
  },
  {
    question: "How do we reserve?",
    answer:
      "Message Ritumbhara on WhatsApp or Instagram with 31ST and your guest count, and the team will confirm availability and entry details. Entries are limited, so reserving early is best.",
  },
  {
    question: "Can we stay the night?",
    answer:
      "Yes, subject to availability. Book direct on this site and earn 10% back in member points for your next stay. Create your free member login at ritumbhara.com/member before you book.",
  },
];

const eventSchema = {
  "@context": "https://schema.org",
  "@type": "Event",
  name: "Ritumbhara Resort New Year Eve Poolside Party",
  startDate: "2026-12-31T20:00:00+05:30",
  endDate: "2027-01-01T00:00:00+05:30",
  eventStatus: "https://schema.org/EventScheduled",
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  location: {
    "@type": "Place",
    name: "Ritumbhara Resort",
    address: { "@type": "PostalAddress", addressRegion: "Rajasthan", addressCountry: "IN" },
  },
  organizer: { "@type": "Organization", name: "Ritumbhara", url: "https://www.ritumbhara.com" },
  description: pageDescription,
  offers: [
    {
      "@type": "Offer",
      name: "Couple entry",
      price: "8000",
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url: "https://www.ritumbhara.com/new-year-party",
    },
    {
      "@type": "Offer",
      name: "Outsiders couple entry",
      price: "5000",
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url: "https://www.ritumbhara.com/new-year-party",
    },
  ],
};

export default function NewYearPartyPage() {
  return (
    <main className="max-w-7xl mx-auto px-6 lg:px-10 pt-28 lg:pt-32 pb-24">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "New Year party", path: canonicalPath },
        ])}
      />
      <JsonLd data={faqSchema(faqs)} />
      <JsonLd data={eventSchema} />

      <section className="pt-6 pb-10 md:pb-12 border-b border-line">
        <p className="flex items-center gap-3 text-sm font-medium text-sage mb-3">
          <span aria-hidden="true" className="h-px w-8 bg-burgundy" />
          31 December · 8 pm to 12 am · Poolside
        </p>
        <h1 className="text-[2.6rem] md:text-[3.25rem] lg:text-[3.75rem] text-charcoal leading-[1.04] mb-6">
          New Year Eve by the Pool
        </h1>
        <p className="text-lg text-charcoal-soft max-w-2xl mb-8">
          Ring in the new year at Ritumbhara Resort with unlimited IMFL
          beverages, a buffet dinner, DJ, decoration and a bonfire under the
          winter sky. Couple entry is ₹8,000 including taxes, and outsiders
          are welcome at ₹5,000 per couple.
        </p>
        <div className="flex flex-wrap gap-4">
          <a
            href={WHATSAPP_BASE_URL + "?text=31ST%20New%20Year%20party%2C%20we%20are%20"}
            className="inline-flex items-center rounded-full bg-burgundy px-6 py-3 text-white font-medium"
          >
            Reserve on WhatsApp
          </a>
          <Link
            href="/book"
            className="inline-flex items-center rounded-full border border-line px-6 py-3 font-medium"
          >
            Book your stay direct
          </Link>
          <Link
            href="/member"
            className="inline-flex items-center rounded-full border border-line px-6 py-3 font-medium"
          >
            Join free, earn 10% back in points
          </Link>
        </div>
      </section>

      <section className="py-10 md:py-12 border-b border-line">
        <h2 className="text-3xl text-charcoal mb-6">What the night includes</h2>
        <ul className="grid gap-3 text-charcoal-soft md:grid-cols-2 max-w-3xl">
          <li>Poolside party from 8 pm to 12 am on 31 December</li>
          <li>Unlimited IMFL beverages</li>
          <li>Buffet dinner</li>
          <li>DJ and decoration</li>
          <li>Bonfire</li>
          <li>Couple entry ₹8,000 including taxes, outsiders ₹5,000 per couple</li>
        </ul>
        <p className="text-charcoal-soft max-w-2xl mt-6">
          Coming from Jaipur, Alwar or Sariska for the night? Stay with
          Ritumbhara, book direct with no OTA fees, and earn 10% back in
          member points for your next stay.
        </p>
        <nav aria-label="Stay options for New Year" className="mt-4 flex flex-wrap gap-x-6">
          <Link href="/properties/villa-65-sariska" className="inline-flex items-center min-h-[44px] text-sm font-semibold text-burgundy underline underline-offset-4">Villa 65 private pool villa near Sariska</Link>
          <Link href="/packages" className="inline-flex items-center min-h-[44px] text-sm font-semibold text-burgundy underline underline-offset-4">New Year stay packages</Link>
          <Link href="/journal/sariska-family-villa-weekend" className="inline-flex items-center min-h-[44px] text-sm font-semibold text-burgundy underline underline-offset-4">Planning a Sariska villa weekend</Link>
        </nav>
      </section>

      <section className="py-10 md:py-12">
        <h2 className="text-3xl text-charcoal mb-6">Frequently Asked Questions</h2>
        <FaqAccordion items={faqs} />
      </section>
    </main>
  );
}
