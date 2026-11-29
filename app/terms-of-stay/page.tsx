import type { Metadata } from "next";
import Link from "next/link";
import { socialMetadata } from "@/lib/seo";
import { bookingEngine } from "@/config/booking.config";
import { onlinePaymentPolicy } from "@/config/payments.config";

// Standard short-term rental terms that every guest accepts at checkout (checkbox in CheckoutForm).
// If anything changes, update LAST_UPDATED; bookings keep the version that was live when they were made.
const LAST_UPDATED = "29 November 2026";
const title = "Terms of Stay";
const description = "House rules, guest responsibilities, damage, liability and cancellation terms for stays booked with Ritumbhara.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/terms-of-stay" },
  ...socialMetadata("/terms-of-stay", title + " | Ritumbhara", description),
};

const sections: { heading: string; items: string[] }[] = [
  {
    heading: "1. About these terms",
    items: [
      "These terms apply to every stay booked with Ritumbhara, a brand of LilacMosaic Technologies Private Limited (\"Ritumbhara\", \"we\", \"us\"), whether booked on this website, on WhatsApp or by phone. The person who makes the booking (\"lead guest\") accepts them for everyone in the booking.",
      "A booking is a licence to occupy the unit for the booked dates only. It does not create a tenancy, lease or any right of residence.",
    ],
  },
  {
    heading: "2. Guests and identification",
    items: [
      "The lead guest must be at least 18 years old and stay at the property for the whole booking.",
      "Every guest must give a valid government photo ID (Aadhaar, passport, driving licence, voter ID or similar) when booking and show the original at check-in. Foreign nationals must show a passport and valid visa; we are required to report their stay to the authorities (Form C).",
      "Only guests named in the booking may stay. The number of guests may not exceed the unit's listed maximum. Visitors who are not registered may not stay overnight.",
      "We may refuse check-in, without refund, if IDs are missing, do not match the guests, appear false, or if the booking breaks these terms.",
    ],
  },
  {
    heading: "3. Check-in and check-out",
    items: [
      "Check-in is from " + bookingEngine.checkIn.split(" ")[0] + " and check-out is by " + bookingEngine.checkOut + ", unless we confirm otherwise in writing. Early check-in and late check-out depend on availability and may be charged.",
      "Guests must hand back keys, cards and access codes at check-out. Lost keys or cards are charged at replacement cost.",
    ],
  },
  {
    heading: "4. House rules",
    items: [
      "No smoking or vaping inside the unit. No parties, events or loud gatherings. Quiet hours are 10 PM to 7 AM.",
      "No illegal activity, illegal drugs, weapons, fireworks or other hazardous items on the property.",
      "Pets only with our written approval before arrival.",
      "Follow the building or society's rules, including those for parking, lifts, pools, gyms and common areas, and the instructions of building security and management.",
      "Do not move furniture or appliances between rooms or out of the unit, and do not tamper with locks, wiring, safety equipment or the Wi-Fi equipment.",
      "Commercial photo or video shoots need our written approval.",
    ],
  },
  {
    heading: "5. Damage, cleaning and charges",
    items: [
      "The lead guest is responsible for the conduct of everyone in the booking and their visitors, and for any loss of or damage to the unit, its contents and the building beyond normal wear and tear.",
      "We may charge the lead guest for repairs or replacement, missing items, extra cleaning (for example after smoking, stains or pets), and any fine or charge the building or authorities impose because of the guests' conduct. We will share photos or bills for any charge.",
      "We may ask for a refundable security deposit for some stays. If we do, we tell you before arrival and refund it, less any charges above, after check-out.",
    ],
  },
  {
    heading: "6. Safety and liability",
    items: [
      "Guests use the unit, balconies, rooftops, pools, gyms, kitchens, appliances and other facilities at their own risk and must use them with reasonable care. Children must be supervised by an adult at all times.",
      "Guests are responsible for their own belongings, cash and valuables. Please use the locks provided and do not leave valuables unattended.",
      "To the fullest extent the law allows, Ritumbhara, LilacMosaic Technologies Private Limited and the property owners are not liable for any injury, illness, loss, theft or damage suffered by guests or their visitors, or to their property, during the stay, except where it is caused by our own negligence or wilful misconduct. Nothing in these terms limits liability that cannot be limited by law.",
      "Where we are liable, our total liability for a booking is limited to the amount paid for that booking.",
      "We are not responsible for short interruptions to electricity, water, internet, lifts or other utilities and services run by the building or third parties, or for noise or construction nearby, but we will do our best to help resolve them.",
      "The lead guest agrees to cover Ritumbhara for any claim, fine, loss or cost caused by a breach of these terms or by the guests' unlawful conduct.",
    ],
  },
  {
    heading: "7. Breaking the rules",
    items: [
      "If guests seriously or repeatedly break these terms, cause a disturbance, or put people or property at risk, we may end the stay and ask everyone to leave the property. In that case no refund is due for the unused nights.",
      "Staff may enter the unit with reasonable notice for maintenance, and without notice in an emergency or where we reasonably believe these terms are being broken.",
    ],
  },
  {
    heading: "8. Payment and cancellation",
    items: [
      onlinePaymentPolicy.payment,
      onlinePaymentPolicy.cancellation,
      "No-shows and early departures are not refunded. If we have to cancel your booking, we refund you in full or, if you prefer, move you to a similar stay.",
    ],
  },
  {
    heading: "9. Events outside our control",
    items: [
      "We are not liable for failing to provide the stay because of events outside our reasonable control, such as natural disasters, extreme weather, government orders, strikes, epidemics or utility failures. In that case we refund the nights we could not provide.",
    ],
  },
  {
    heading: "10. Privacy",
    items: [
      "We use guest details and IDs only to manage the booking, verify guests, keep the property safe and meet legal duties, as described in our Privacy Policy.",
    ],
  },
  {
    heading: "11. Law and disputes",
    items: [
      "These terms are governed by the laws of India. Courts at Jaipur, Rajasthan have jurisdiction over any dispute. Please contact us first so we can try to resolve any issue directly.",
    ],
  },
];

const linkClass = "font-semibold text-burgundy underline decoration-burgundy/30 underline-offset-4";

export default function TermsOfStayPage() {
  return (
    <main className="max-w-7xl mx-auto px-6 lg:px-10 pt-32 lg:pt-36 pb-20">
      <div className="max-w-3xl">
        <header className="pb-8 mb-10 border-b border-line">
          <h1 className="text-[2.6rem] lg:text-[3.5rem] text-charcoal mb-3">{title}</h1>
          <p className="text-sm font-semibold text-sage mb-4">Last updated: {LAST_UPDATED}</p>
          <p className="text-lg text-charcoal leading-relaxed">Please read these terms before you book. By booking a stay with Ritumbhara, you accept them for yourself and everyone staying with you.</p>
        </header>
        <div className="space-y-10">
          {sections.map(function (s) {
            return (
              <section key={s.heading}>
                <h2 className="text-[1.6rem] leading-tight text-charcoal mb-3">{s.heading}</h2>
                <ul className="list-disc pl-5 space-y-2 text-[15px] text-charcoal-soft leading-relaxed">
                  {s.items.map(function (t, i) { return <li key={i}>{t}</li>; })}
                </ul>
              </section>
            );
          })}
        </div>
        <p className="mt-12 pt-6 border-t border-line text-sm text-charcoal-soft">
          See also our <Link href="/privacy-policy" className={linkClass}>Privacy Policy</Link> or <Link href="/contact" className={linkClass}>contact us</Link>.
        </p>
      </div>
    </main>
  );
}
