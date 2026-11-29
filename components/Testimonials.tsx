import React from "react";
import Link from "next/link";
import { airbnbReviews, airbnbReviewStats, testimonials } from "@/config/testimonials.config";

// Real guest reviews: Airbnb first (word for word, first name and month), then the Google reviews,
// with the verified review count and a booking link right after them.
export default function Testimonials() {
  return (
    <section className="bg-sand/60 py-16 lg:py-24">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10 lg:mb-12">
          <div>
            <h2 className="text-4xl lg:text-5xl text-charcoal mb-3">What Our Guests Say</h2>
            <p className="text-charcoal-soft">
              <span className="font-semibold text-charcoal">{airbnbReviewStats.countLabel + " Airbnb reviews"}</span>
              {" since " + airbnbReviewStats.since + " · Airbnb Superhost"}
            </p>
          </div>
          <Link href="/book" data-book-cta="reviews" className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-sm bg-burgundy text-ivory font-semibold hover-fine:bg-burgundy/90 active:scale-[0.98] transition-[background-color,transform] duration-200 ease-snap">
            See stays &amp; live prices
          </Link>
        </div>
        <div className="flex md:grid md:grid-cols-3 gap-6 lg:gap-10 overflow-x-auto md:overflow-visible snap-x snap-mandatory md:snap-none -mx-6 px-6 md:mx-0 md:px-0 pb-4 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {airbnbReviews.map(function (r) {
            return (
              <figure key={r.id} className="border-t border-charcoal/20 pt-6 flex flex-col shrink-0 basis-[82%] sm:basis-[60%] md:basis-auto snap-center">
                <blockquote className="font-display text-[1.35rem] leading-snug text-charcoal mb-5 flex-1">{"“" + r.quote + "”"}</blockquote>
                <figcaption className="text-sm text-charcoal-soft font-medium">
                  {r.name + " · " + r.month}
                  <span className="ml-2 text-xs font-semibold text-burgundy">Airbnb review</span>
                </figcaption>
              </figure>
            );
          })}
          {testimonials.map(function (t) {
            return (
              <figure key={t.id} className="border-t border-charcoal/20 pt-6 flex flex-col shrink-0 basis-[82%] sm:basis-[60%] md:basis-auto snap-center">
                <blockquote className="font-display text-[1.35rem] leading-snug text-charcoal mb-5 flex-1">{"“" + t.quote + "”"}</blockquote>
                <figcaption className="text-sm text-charcoal-soft font-medium">
                  {t.guestLabel + " · " + t.location}
                  <span className="ml-2 text-xs font-semibold text-burgundy">Google review</span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
