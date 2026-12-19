import { Metadata } from "next";
import MemberPortal from "@/components/member/MemberPortal";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Member Points",
  description: "Log in to Ritumbhara member points. Earn 10% back in points on every paid direct booking and use 1 point as ₹1 off your next stay.",
  robots: { index: false, follow: false },
};

export default function MemberPage() {
  return (
    <main className="min-h-[100svh] pt-28 sm:pt-32 lg:pt-36 pb-28 sm:pb-16 px-4 sm:px-6 max-w-2xl mx-auto w-full">
      <h1 className="text-[2rem] sm:text-[2.2rem] lg:text-[2.8rem] break-words leading-tight text-charcoal mb-3">Ritumbhara member points</h1>
      <p className="text-charcoal-soft mb-8">Book direct, earn 10% back in points, and use them on your next stay in Jaipur, Alwar or Sariska. A ₹1,000 booking earns 100 points, and 100 points mean ₹100 off.</p>
      <MemberPortal />
    </main>
  );
}
