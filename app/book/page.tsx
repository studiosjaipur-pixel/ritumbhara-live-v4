import { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";
import { HostexSearchResults, HostexSearchWidget } from "@/components/HostexWidget";

const title = "Book a Stay";
const description = "Search dates and guests across Ritumbhara stays in Jaipur, Alwar and Sariska, see live prices and book direct.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/book" },
  ...socialMetadata("/book", title + " | Ritumbhara", description),
};

// Hostex search results page. The search widget's result-url points here.
export default function BookPage() {
  return (
    <main className="min-h-[100svh] pt-32 lg:pt-36 pb-16 lg:pb-20 px-6 lg:px-10 max-w-7xl mx-auto w-full">
      <h1 className="text-[2.4rem] lg:text-[3rem] leading-tight text-charcoal mb-2">Book a Stay</h1>
      <p className="text-charcoal-soft mb-8 max-w-2xl">Choose your dates and guests to see which stays are free and their live prices. Book direct, with no OTA fees.</p>
      <div className="mb-10">
        <HostexSearchWidget />
      </div>
      <HostexSearchResults />
    </main>
  );
}
