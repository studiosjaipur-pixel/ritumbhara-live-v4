import { Metadata } from "next";
import Link from "next/link";
import { sign } from "@/lib/payu";
import { properties } from "@/config/properties.config";
import { bookingEngine } from "@/config/booking.config";
import { WHATSAPP_BASE_URL } from "@/lib/whatsapp";
import PurchaseTracker from "@/components/PurchaseTracker";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Booking confirmed", robots: { index: false, follow: false } };

export default async function ConfirmedPage(props: { searchParams: Promise<Record<string, string | undefined>> }) {
  const s = await props.searchParams;
  const v = function (k: string) { return s[k] || ""; };
  const valid = v("s") && sign(["ok", v("stay"), v("in"), v("out"), v("g"), v("a"), v("t"), v("c")].join("|")) === v("s");
  const property = properties.find(function (p) { return p.slug === v("stay"); });
  const name = property ? property.name : v("stay");

  if (!valid) {
    return (
      <main className="min-h-[100svh] pt-32 pb-16 px-6 max-w-xl mx-auto w-full">
        <h1 className="text-[2.2rem] text-charcoal mb-3">Booking link not recognised</h1>
        <p className="text-charcoal-soft mb-6">If you’ve paid, message us and we’ll confirm right away.</p>
        <a href={WHATSAPP_BASE_URL} className="inline-block rounded-full bg-burgundy px-6 py-3 font-semibold text-white">Message us on WhatsApp</a>
      </main>
    );
  }

  const code = v("c");
  const wa = WHATSAPP_BASE_URL + "?text=" + encodeURIComponent("Hi, I just paid for " + name + " (" + v("in") + " to " + v("out") + "). Payment ref " + v("t") + (code ? ", booking " + code : "") + ".");
  return (
    <main className="min-h-[100svh] pt-32 lg:pt-36 pb-16 px-6 max-w-xl mx-auto w-full">
      {code && property && v("t") ? <PurchaseTracker txnId={sign("analytics|" + v("t"))} value={Number(v("a"))} stay={property.slug} /> : null}
      <p className="text-4xl mb-3" aria-hidden="true">✓</p>
      <h1 className="text-[2.2rem] leading-tight text-charcoal mb-2">{code ? "You’re booked!" : "Payment received"}</h1>
      <p className="text-charcoal-soft mb-6">
        {code
          ? "Your stay is confirmed and the dates are blocked for you. Check-in details will reach you on WhatsApp before arrival."
          : "Thank you, your payment went through. Our team is confirming your stay now and will message you on WhatsApp shortly."}
      </p>
      <dl className="rounded-2xl border border-charcoal/10 bg-white p-6 text-sm space-y-2 mb-6">
        <div className="flex justify-between"><dt className="text-charcoal-soft">Stay</dt><dd className="text-charcoal">{name}</dd></div>
        <div className="flex justify-between"><dt className="text-charcoal-soft">Dates</dt><dd className="text-charcoal">{v("in") + " → " + v("out")}</dd></div>
        <div className="flex justify-between"><dt className="text-charcoal-soft">Guests</dt><dd className="text-charcoal">{v("g")}</dd></div>
        <div className="flex justify-between"><dt className="text-charcoal-soft">Paid</dt><dd className="text-charcoal">{"₹" + Math.round(Number(v("a"))).toLocaleString("en-IN")}</dd></div>
        {code ? <div className="flex justify-between"><dt className="text-charcoal-soft">Booking code</dt><dd className="text-charcoal font-semibold">{code}</dd></div> : null}
        <div className="flex justify-between"><dt className="text-charcoal-soft">Payment ref</dt><dd className="text-charcoal">{v("t")}</dd></div>
        <div className="flex justify-between"><dt className="text-charcoal-soft">Check-in / out</dt><dd className="text-charcoal">{bookingEngine.checkIn.split(" ")[0] + " / " + bookingEngine.checkOut}</dd></div>
      </dl>
      <div className="flex flex-col gap-3">
        <a href={wa} className="rounded-full bg-burgundy px-6 py-3 text-center font-semibold text-white">Message us on WhatsApp</a>
        <Link href="/" className="rounded-full border border-charcoal/20 px-6 py-3 text-center font-semibold text-charcoal">Back to home</Link>
      </div>
      <p className="text-xs text-charcoal-soft mt-6">Save or screenshot this page for your records.</p>
    </main>
  );
}
