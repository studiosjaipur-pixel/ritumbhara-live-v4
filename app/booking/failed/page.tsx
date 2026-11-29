import { Metadata } from "next";
import Link from "next/link";
import { WHATSAPP_BASE_URL } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Payment not completed", robots: { index: false, follow: false } };

export default async function FailedPage(props: { searchParams: Promise<Record<string, string | undefined>> }) {
  const s = await props.searchParams;
  const retry = s.stay && s.in && s.out ? "/checkout?" + new URLSearchParams({ stay: s.stay, in: s.in, out: s.out, g: s.g || "2" }).toString() : "/book";
  const msg = s.r === "cancelled"
    ? "You cancelled the payment. Nothing was charged."
    : s.r === "verify"
      ? "We couldn’t confirm this payment automatically. If money left your account, message us with the reference below and we’ll sort it out."
      : "The payment didn’t go through and your stay isn’t booked yet. If money was deducted, banks usually return it within 5 to 7 working days.";
  return (
    <main className="min-h-[100svh] pt-32 lg:pt-36 pb-16 px-6 max-w-xl mx-auto w-full">
      <h1 className="text-[2.2rem] leading-tight text-charcoal mb-3">Payment not completed</h1>
      <p className="text-charcoal-soft mb-2">{msg}</p>
      {s.t ? <p className="text-sm text-charcoal-soft mb-6">{"Reference: " + s.t}</p> : <div className="mb-6" />}
      <div className="flex flex-col gap-3">
        <Link href={retry} className="rounded-full bg-burgundy px-6 py-3 text-center font-semibold text-white">Try again</Link>
        <a href={WHATSAPP_BASE_URL + (s.t ? "?text=" + encodeURIComponent("Hi, my payment " + s.t + " needs help.") : "")} className="rounded-full border border-charcoal/20 px-6 py-3 text-center font-semibold text-charcoal">Get help on WhatsApp</a>
      </div>
    </main>
  );
}
