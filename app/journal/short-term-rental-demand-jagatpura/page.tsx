import type { Metadata } from "next";
import Link from "next/link";
import { socialMetadata } from "@/lib/seo";

const path = "/journal/short-term-rental-demand-jagatpura";
const title = "How I Tested Short-Term Rental Demand in Jagatpura, Jaipur";
const description = "Shivam Lohiya shares why he leased one studio near Mahal Road and how consistent bookings helped him decide to grow his short-term rental business.";
const thumbnail = "/journal/jagatpura-rental-demand.webp";
const reel = "https://www.instagram.com/reel/Dghdh-xR5b5/";
const embed = reel + "embed/";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path },
  ...socialMetadata(path, title + " | Ritumbhara", description, thumbnail),
};

const video = {
  "@context": "https://schema.org",
  "@type": "VideoObject",
  name: title,
  description,
  thumbnailUrl: "https://www.ritumbhara.com" + thumbnail,
  uploadDate: "2026-12-04",
  embedUrl: embed,
};

export default function JagatpuraRentalDemandPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 pb-24 pt-32 lg:pt-40">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(video) }} />
      <Link href="/journal" className="text-sm font-medium text-burgundy underline">Ritumbhara Journal</Link>
      <p className="mb-3 mt-6 text-sm font-medium text-sage">Venture with Shivam · Day 1 of 30</p>
      <h1 className="mb-4 text-4xl text-charcoal lg:text-5xl">{title}</h1>
      <p className="mb-8 max-w-2xl text-lg leading-relaxed text-charcoal-soft">{description}</p>

      <iframe
        src={embed}
        title={title}
        width={540}
        height={640}
        className="w-full max-w-[540px] rounded-xl border border-line"
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
      />
      <p className="mt-4 text-sm text-charcoal-soft">
        <a href={reel} className="text-burgundy underline">Watch the reel on Instagram</a>
      </p>

      <section className="mt-12 max-w-2xl space-y-4 leading-relaxed text-charcoal-soft" aria-labelledby="episode-notes">
        <h2 id="episode-notes" className="text-2xl text-charcoal">What Shivam tested</h2>
        <p>Before leasing his first short-term rental, Shivam looked for a part of Jaipur where guests already had reasons to visit and where relatively few short stays were available. In Jagatpura, he saw new offices coming up alongside existing schools, colleges and universities.</p>
        <p>He leased one studio near Mahal Road to see whether those reasons to visit would turn into bookings. Consistent bookings helped him decide to take on more apartments in the area.</p>
        <p>Follow <a href="https://www.instagram.com/venturewithshivam/" className="text-burgundy underline">@venturewithshivam</a> for the rest of the series on pricing, operations and scaling short-term rentals.</p>
      </section>
    </main>
  );
}
