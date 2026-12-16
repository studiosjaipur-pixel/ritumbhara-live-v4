import type { Metadata } from "next";
import { socialMetadata } from "@/lib/seo";
import StayAudit from "./StayAudit";
import "./audit.css";

const title = "Free Stay Audit for Hotels and Short-Term Rentals";
const description = "Review occupancy, nightly rates, direct bookings and guest experience with Ritumbhara. Get a personalised report and discuss your next steps with Shivam Lohiya.";
export const metadata: Metadata = {
  title, description, alternates: { canonical: "/stay-audit" },
  ...socialMetadata("/stay-audit", title + " | Ritumbhara", description),
};
export default function Page() {
  return <StayAudit />;
}
