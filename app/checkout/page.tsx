import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import CheckoutForm from "@/components/checkout/CheckoutForm";
import { quoteForCheckout, payuEnabled } from "@/lib/checkout";
import { getHostexCardData } from "@/lib/hostex-server";
import { bookingEngine } from "@/config/booking.config";
import { onlinePaymentPolicy } from "@/config/payments.config";
import { WHATSAPP_BASE_URL } from "@/lib/whatsapp";
import { currentMember, membersReady, pointsSummary } from "@/lib/members";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };

function fmt(d: string): string {
  return new Date(d + "T00:00:00Z").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export default async function CheckoutPage(props: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await props.searchParams;
  const stay = sp.stay || "";
  const checkIn = sp.in || "";
  const checkOut = sp.out || "";
  const adults = Number(sp.g || "2");
  const r = payuEnabled() ? await quoteForCheckout(stay, checkIn, checkOut, adults) : { ok: false as const, reason: "Online payment isn't switched on yet." };

  if (!r.ok) {
    const retryHref = "retryable" in r && r.retryable
      ? "/checkout?" + new URLSearchParams({ stay, in: checkIn, out: checkOut, g: String(adults) }).toString()
      : null;
    return (
      <main className="min-h-[100svh] pt-32 lg:pt-36 pb-16 px-6 max-w-xl mx-auto w-full">
        <h1 className="text-[2.2rem] leading-tight text-charcoal mb-3">Let’s fix your booking</h1>
        <p className="text-charcoal-soft mb-6">{r.reason}</p>
        <div className="flex flex-col gap-3">
          {retryHref ? (
            <a href={retryHref} className="rounded-full bg-burgundy px-6 py-3 text-center font-semibold text-white">Retry live price</a>
          ) : null}
          <Link href={stay ? "/properties/" + stay : "/book"} className={retryHref ? "rounded-full border border-charcoal/20 px-6 py-3 text-center font-semibold text-charcoal" : "rounded-full bg-burgundy px-6 py-3 text-center font-semibold text-white"}>Choose dates again</Link>
          <a href={WHATSAPP_BASE_URL} className="rounded-full border border-charcoal/20 px-6 py-3 text-center font-semibold text-charcoal">Book on WhatsApp</a>
        </div>
      </main>
    );
  }

  const q = r.quote;
  const card = await getHostexCardData(q.listingId).catch(function () { return null; });
  const member = membersReady() ? await currentMember() : null;
  const memberPoints = member ? await pointsSummary(member.id).catch(function () { return null; }) : null;
  const photo = (card && card.photos && card.photos[0]) || q.property.heroImage;
  return (
    <main className="min-h-[100svh] pt-32 lg:pt-36 pb-16 px-6 lg:px-10 max-w-5xl mx-auto w-full">
      <h1 className="text-[2.2rem] lg:text-[2.8rem] leading-tight text-charcoal mb-2">Confirm and pay</h1>
      <p className="text-charcoal-soft mb-8">Book direct: no OTA fees, instant confirmation.</p>
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <section className="order-2 lg:order-1 rounded-2xl border border-charcoal/10 bg-white p-6">
          <h2 className="text-xl text-charcoal mb-4">Your details</h2>
          <CheckoutForm stay={q.property.slug} checkIn={q.checkIn} checkOut={q.checkOut} adults={q.adults} totalStr={q.totalStr} total={q.total} policy={onlinePaymentPolicy.cancellation} membersReady={membersReady()} memberPoints={memberPoints ? memberPoints.available : null} />
        </section>
        <aside className="order-1 lg:order-2 rounded-2xl border border-charcoal/10 bg-white overflow-hidden h-fit">
          <div className="relative aspect-[16/10]">
            <Image src={photo} alt={q.property.name} fill sizes="380px" className="object-cover" />
          </div>
          <div className="p-6 space-y-3 text-sm">
            <p className="text-lg text-charcoal font-display">{q.property.name}</p>
            <div className="flex justify-between"><span className="text-charcoal-soft">Check-in</span><span className="text-charcoal">{fmt(q.checkIn)} · {bookingEngine.checkIn.split(" ")[0]}</span></div>
            <div className="flex justify-between"><span className="text-charcoal-soft">Check-out</span><span className="text-charcoal">{fmt(q.checkOut)} · {bookingEngine.checkOut}</span></div>
            <div className="flex justify-between"><span className="text-charcoal-soft">Guests</span><span className="text-charcoal">{q.adults}</span></div>
            <div className="flex justify-between"><span className="text-charcoal-soft">Nights</span><span className="text-charcoal">{q.nights}</span></div>
            <div className="flex justify-between border-t border-charcoal/10 pt-3 text-base"><span className="text-charcoal font-semibold">Total (INR)</span><span className="text-charcoal font-semibold">{"₹" + q.totalStr}</span></div>
            <p className="text-xs text-charcoal-soft">{onlinePaymentPolicy.payment}</p>
            <p className="text-xs text-charcoal-soft">{onlinePaymentPolicy.cancellation}</p>
            <Link href={"/properties/" + q.property.slug} className="inline-block text-xs underline text-charcoal-soft">Change dates</Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
