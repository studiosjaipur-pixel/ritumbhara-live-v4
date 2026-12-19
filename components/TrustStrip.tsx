import Link from "next/link";
import { airbnbReviewStats } from "@/config/testimonials.config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

// Compact trust + direct-booking strip for booking-intent pages. Every claim here is
// already published elsewhere on the site: the Airbnb review count and Superhost
// status from testimonials.config, and the direct terms (no OTA fees, instant
// confirmation, free cancellation up to 1 day before check in) from /book.
export default function TrustStrip({ waRef, waMessage }: { waRef: string; waMessage: string }) {
  return (
    <section aria-label="Why book direct" className="border-y border-line py-6 my-10">
      <p className="text-charcoal leading-relaxed">
        <span className="font-semibold">{airbnbReviewStats.countLabel} Airbnb reviews</span>
        {" since " + airbnbReviewStats.since + " · Airbnb Superhost. "}
        Book direct here: no OTA fees, instant confirmation, free cancellation up to 1 day before check in.
      </p>
      <p className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
        <Link href="/book" data-book-cta="trust-strip" className="inline-flex items-center min-h-[44px] font-semibold text-burgundy underline underline-offset-4">
          See stays and live prices
        </Link>
        <a
          href={buildWhatsAppUrl(waMessage, waRef)}
          data-wa-ref={waRef}
          data-wa-cta="trust-strip"
          target="_blank"
          rel="noopener"
          className="inline-flex items-center min-h-[44px] font-semibold text-burgundy underline underline-offset-4"
        >
          Not sure? Ask us on WhatsApp
        </a>
      </p>
    </section>
  );
}
