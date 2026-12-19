import { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";
import { publicProperties as properties } from "@/config/properties.config";
import { getHostexCardExtras } from "@/lib/hostex-server";
import BookResults from "@/components/BookResults";
import Testimonials from "@/components/Testimonials";
import TrustStrip from "@/components/TrustStrip";

const title = "Book a Stay";
const description = "Search dates and guests across Ritumbhara stays in Jaipur, Alwar and Sariska, see live prices and book direct.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/book" },
  ...socialMetadata("/book", title + " | Ritumbhara", description),
};

// Search results for every bookable stay. Each card opens its stay page, and stays that are free for the
// chosen dates get a direct "Book now" button. The site's search forms link here with ?check_in=&check_out=&adults=.
export default async function BookPage() {
  const extras = await getHostexCardExtras(properties);
  return (
    <main className="min-h-[100svh] pt-32 lg:pt-36 pb-16 lg:pb-20 px-6 lg:px-10 max-w-7xl mx-auto w-full">
      <h1 className="text-[2.4rem] lg:text-[3rem] leading-tight text-charcoal mb-2">Book a Stay</h1>
      <p className="text-charcoal-soft mb-3 max-w-2xl">Every stay shows its from price per night. Choose your dates and guests to see which stays are free and the total price.</p>
      <p className="text-sm font-medium text-sage mb-8">Book direct: no OTA fees, instant confirmation, free cancellation up to 1 day before check in.</p>
      <BookResults photos={extras.photos} basePrices={extras.basePrices} />
      <TrustStrip waRef="W-PAGE-book-TRUST" waMessage="Hi, I am on the Ritumbhara booking page and need help choosing a stay. My dates and guests are:" />
      <Testimonials />
    </main>
  );
}
