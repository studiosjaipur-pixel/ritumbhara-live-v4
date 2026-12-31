import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { socialMetadata } from "@/lib/seo";
import { breadcrumbSchema, pageSchema } from "@/lib/schema";
import { WHATSAPP_BASE_URL } from "@/lib/whatsapp";

const packagesTitle = "New Year Villa Packages near Sariska & Workation Stays";
const packagesDescription =
  "New Year stay packages at Villa 65, a private pool villa near Sariska, plus weekday workation stays in Jaipur and Alwar. Book direct, no OTA fees, earn 10% back in member points.";

export const metadata: Metadata = {
  title: packagesTitle,
  description: packagesDescription,
  alternates: { canonical: "/packages" },
  ...socialMetadata("/packages", packagesTitle + " | Ritumbhara", packagesDescription),
};

const WA = WHATSAPP_BASE_URL + "?text=";

type Pkg = {
  id: string;
  tag: string;
  title: string;
  stay: string;
  dates: string;
  guests: string;
  price: string;
  priceNote: string;
  includes: string[];
  href: string;
  waText: string;
};

const villaPackages: Pkg[] = [
  {
    id: "nye-long-weekend",
    tag: "Most popular",
    title: "NYE Long Weekend",
    stay: "Villa 65 · Sariska",
    dates: "31 Dec – 2 Jan (2 nights)",
    guests: "Up to 6 guests",
    price: "₹1,00,000",
    priceNote: "for the whole villa, 2 nights",
    includes: [
      "Private pool villa, 3 bedrooms, 3 baths",
      "Bonfire and BBQ dinner on 31 Dec",
      "Breakfast on 1 and 2 Jan",
      "Help booking a Sariska jungle safari",
    ],
    href: "/properties/villa-65-sariska",
    waText: "Hi, I'd like to book the NYE Long Weekend package at Villa 65 (31 Dec - 2 Jan).",
  },
  {
    id: "nye-night",
    tag: "New Year's Eve",
    title: "NYE Night",
    stay: "Villa 65 · Sariska",
    dates: "31 Dec – 1 Jan (1 night)",
    guests: "Up to 6 guests",
    price: "₹74,999",
    priceNote: "for the whole villa, 1 night",
    includes: [
      "Private pool villa, 3 bedrooms, 3 baths",
      "Bonfire and BBQ dinner on 31 Dec",
      "Breakfast on 1 Jan",
    ],
    href: "/properties/villa-65-sariska",
    waText: "Hi, I'd like to book the NYE Night package at Villa 65 (31 Dec - 1 Jan).",
  },
];

const workation: Pkg = {
  id: "workweek",
  tag: "Weekdays",
  title: "Workweek Studio",
  stay: "Any studio · Jaipur or Alwar",
  dates: "Mon check-in, Fri check-out (4 nights)",
  guests: "Up to 2 guests",
  price: "₹5,199",
  priceNote: "for 4 nights (about ₹1,300 a night)",
  includes: [
    "100Mbps WiFi and a work desk",
    "Self check-in and housekeeping",
    "Balcony studios in quiet buildings with a lift",
  ],
  href: "/destinations#all-stays",
  waText: "Hi, I'd like to book the Workweek Studio package. My dates are: ",
};

function PackageCard({ p }: { p: Pkg }) {
  return (
    <article
      id={p.id}
      className="flex flex-col h-full border border-line rounded-sm bg-ivory p-6 lg:p-8 scroll-mt-28"
    >
      <p className="text-xs uppercase tracking-[0.18em] font-semibold text-burgundy mb-3">
        {p.tag}
      </p>
      <h3 className="text-[1.6rem] leading-tight text-charcoal mb-1">{p.title}</h3>
      <p className="text-sm text-charcoal-soft mb-5">{p.stay}</p>

      <dl className="text-[15px] text-charcoal border-t border-line">
        <div className="flex justify-between gap-4 border-b border-line py-3">
          <dt className="text-charcoal-soft">Dates</dt>
          <dd className="text-right">{p.dates}</dd>
        </div>
        <div className="flex justify-between gap-4 border-b border-line py-3">
          <dt className="text-charcoal-soft">Guests</dt>
          <dd className="text-right">{p.guests}</dd>
        </div>
      </dl>

      <ul className="space-y-1.5 mt-5 mb-6 text-[15px] text-charcoal">
        {p.includes.map((item) => (
          <li key={item} className="flex gap-2.5">
            <span className="mt-[0.6em] w-1.5 h-1.5 shrink-0 rounded-full bg-sage" />
            {item}
          </li>
        ))}
      </ul>

      <div className="mt-auto">
        <p className="text-3xl text-charcoal">{p.price}</p>
        <p className="text-sm text-charcoal-soft mb-5">{p.priceNote}</p>
        <div className="flex flex-wrap gap-3">
          <a
            href={WA + encodeURIComponent(p.waText)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-sm bg-burgundy text-ivory text-sm font-semibold hover-fine:bg-burgundy-deep transition-colors"
          >
            Reserve on WhatsApp
          </a>
          <Link
            href={p.href}
            className="inline-flex items-center min-h-[44px] text-sm font-semibold text-burgundy underline decoration-burgundy/30 underline-offset-4 transition-colors"
          >
            See the stay
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function PackagesPage() {
  return (
    <main className="pt-32 lg:pt-36 pb-24 px-6 lg:px-10 max-w-7xl mx-auto">
      <JsonLd data={pageSchema("WebPage", packagesTitle, "/packages", packagesDescription)} />
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Packages", path: "/packages" }])} />
      <p className="text-xs uppercase tracking-[0.18em] font-semibold text-burgundy mb-3">
        Winter 2026 · Book direct
      </p>
      <h1 className="text-[2.6rem] lg:text-[3.5rem] text-charcoal mb-4">Packages</h1>
      <p className="text-charcoal-soft max-w-2xl mb-12 pb-6 border-b border-line leading-relaxed">
        New Year at our private pool villa near Sariska, and weekday
        workations in Jaipur and Alwar. One fixed price, no OTA fees. Book
        direct and earn 10% back in member points for your next stay.
      </p>
      <nav aria-label="Related New Year and member pages" className="-mt-6 mb-12 flex flex-wrap gap-x-6">
        <Link href="/new-year-party" className="inline-flex items-center min-h-[44px] text-sm font-semibold text-burgundy underline underline-offset-4">Only want the 31 December poolside party?</Link>
        <Link href="/member" className="inline-flex items-center min-h-[44px] text-sm font-semibold text-burgundy underline underline-offset-4">Join free, earn 10% back in points</Link>
        <Link href="/journal/sariska-family-villa-weekend" className="inline-flex items-center min-h-[44px] text-sm font-semibold text-burgundy underline underline-offset-4">Planning a Sariska villa weekend</Link>
      </nav>

      <div>
        <section className="mb-16">
          <h2 className="text-3xl lg:text-[2.5rem] text-charcoal mb-3">
            Villa 65, Sariska
          </h2>
          <p className="text-lg text-charcoal-soft max-w-2xl leading-relaxed mb-10">
            A 3-bedroom private pool villa with a garden near Sariska Tiger Reserve, about
            3.5 hours from Delhi. Sleeps 6. Dates are limited, so reserve early.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-8">
            {villaPackages.map((p) => (
              <PackageCard key={p.id} p={p} />
            ))}
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-3xl lg:text-[2.5rem] text-charcoal mb-3">
            Work from Rajasthan
          </h2>
          <p className="text-lg text-charcoal-soft max-w-2xl leading-relaxed mb-10">
            Weekday stays in our Superhost studios. Check in Sunday to Tuesday. Not
            available 20 Dec to 5 Jan.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-8">
            <PackageCard p={workation} />
          </div>
        </section>

        <section className="border-t border-line pt-10 mb-16">
          <h2 className="text-[1.6rem] text-charcoal mb-3">
            For companies and wedding planners
          </h2>
          <div id="jaipur-wedding-studio-block" className="mb-5 max-w-2xl scroll-mt-24 text-[15px] leading-relaxed text-charcoal-soft">
            <h3 className="mb-2 font-semibold text-charcoal">Can I book studios for wedding guests in Jaipur?</h3>
            <p>
              Yes. Ritumbhara takes group enquiries for serviced studios at Ashadeep
              Rainbow Studios in Jagatpura, Jaipur. The number of studios and the
              group rate depend on your dates. Share your check-in and check-out
              dates, the number of studios you need each night, and the wedding
              venue when you ask for a quote.
            </p>
            <p className="mt-2">
              <Link href="/properties/studio-1212" className="text-burgundy underline underline-offset-4">
                See Studio 1212 photos and amenities
              </Link>
              . Studio 1212 is an example of a studio for two with a kitchenette.
            </p>
          </div>
          <p className="text-[15px] text-charcoal-soft max-w-2xl leading-relaxed mb-5">
            Long stays for visiting teams are available in Alwar. Monthly GST invoicing is available.
          </p>
          <div id="partner-stay-guide" className="max-w-2xl mb-6 scroll-mt-24 text-[15px] leading-relaxed text-charcoal-soft">
            <h3 className="font-semibold text-charcoal mb-2">Accommodation guide for travel agents and corporate planners</h3>
            <ul className="space-y-3 mb-4">
              <li><Link href="/properties/studio-1212" className="text-burgundy underline underline-offset-4">Jaipur: Studio 1212</Link> — up to two guests, kitchenette and work desk at Ashadeep Rainbow Studios.</li>
              <li><Link href="/studios-in-alwar" className="text-burgundy underline underline-offset-4">Alwar: studios and serviced apartments</Link> — compare individual property amenities and guest capacity before requesting a quote.</li>
              <li><Link href="/properties/villa-65-sariska" className="text-burgundy underline underline-offset-4">Sariska: Villa 65</Link> — three bedrooms, private pool and a strict maximum of six guests.</li>
            </ul>
            <p>For a partner quote, share the destination, travel dates, guest count, room requirements and any invoicing or meal requirements. Confirm the exact property, availability, total price, inclusions and cancellation terms before committing to your clients.</p>
          </div>
          <a
            href={WA + encodeURIComponent("Hi Ritumbhara, could you quote for a group stay?\nDestination: \nCheck-in and check-out: \nRooms per night and total guests: \nVenue or office (if relevant): \nGST invoice or meals needed: ")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center min-h-[44px] text-sm font-semibold text-burgundy underline decoration-burgundy/30 underline-offset-4"
          >
            Ask for group rates
          </a>
        </section>

        <section className="text-[15px] text-charcoal-soft max-w-2xl leading-relaxed">
          <h2 className="text-xl text-charcoal mb-3">Package terms</h2>
          <ul className="space-y-1.5">
            <li>Prices include the stay and the listed inclusions. Taxes as applicable.</li>
            <li>Full payment confirms the booking. Package dates are not discounted.</li>
            <li>Villa 65 has a strict maximum occupancy of 6 guests in total. Additional guests are not permitted.</li>
            <li>Quiet hours after 1 am. No outside DJ setups.</li>
            <li>
              Free cancellation up to 1 day before check-in, as in our{" "}
              <Link href="/#policies" className="text-burgundy underline underline-offset-4">
                booking policies
              </Link>
              .
            </li>
          </ul>
        </section>
      </div>
    </main>
  );
}
