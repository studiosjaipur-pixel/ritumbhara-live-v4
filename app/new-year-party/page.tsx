import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "New Year 2026–27 reservations closed | Ritumbhara",
  description: "Reservations for the 31 December 2026 poolside party are closed. Explore current Ritumbhara stays.",
  alternates: { canonical: "/new-year-party" },
};

export default function NewYearPartyPage() {
  return (
    <main className="max-w-7xl mx-auto px-6 lg:px-10 pt-32 pb-24">
      <h1 className="text-4xl text-charcoal mb-6">New Year reservations closed</h1>
      <p className="text-charcoal-soft max-w-2xl mb-8">The booking window for the 31 December 2026 poolside party has ended. Explore current stays and packages for your next visit.</p>
      <nav aria-label="Current stay options" className="flex flex-wrap gap-6">
        <Link href="/book" className="text-burgundy underline">Check stay dates</Link>
        <Link href="/packages" className="text-burgundy underline">View current packages</Link>
      </nav>
    </main>
  );
}
