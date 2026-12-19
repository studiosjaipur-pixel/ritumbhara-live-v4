import { onlinePaymentPolicy } from "@/config/payments.config";

const PAYU_ON = process.env.NEXT_PUBLIC_PAYU_ENABLED === "1" || process.env.NEXT_PUBLIC_PAYU_ENABLED === "true";

// Facts verified on Ritumbhara's Hotel-Spider booking engine
// (https://reservations.hotel-spider.com/03u69e20bdb541a7), read-only inspection, 2 Oct 2026.
// They apply only to rooms listed on that engine — see `bookingEngineListed` in properties.config.ts.
// Prices on the engine are averages for the searched dates and guests, so no price is stored here.

export const bookingEngine = {
  // The engine's general search page, used when a room-specific link cannot be verified.
  generalUrl: "https://reservations.hotel-spider.com/03u69e20bdb541a7",
  checkIn: "13:00 – 23:00",
  checkOut: "10:00",
  // Cancellation and payment follow the live checkout: our own PayU checkout when it is switched on.
  cancellation: PAYU_ON ? onlinePaymentPolicy.cancellation : "Free cancellation until 17:59 on the day of check-in; after that, 100% of the stay is charged.",
  payment: PAYU_ON ? onlinePaymentPolicy.payment : "Pay today (flexible cancellation rate)",
  currency: "INR",
  // The only address the engine shows for the listing. It has no street line, map or coordinates.
  // Corporate address shown in the footer, homepage and Contact page (owner-confirmed, Nov 2026).
  address: "Ashadeep Rainbow Studios, Karolan Ka Barh, Jeerota, Jaipur, Rajasthan 302022, India",
  // Google Business Profile "Studios By Ritumbhara Jaipur" (the listing with the real reviews).
  // Map links and embeds use this, so they open the listing and not a text search.
  mapsQuery: "Studios By Ritumbhara Jaipur, Ashadeep Rainbow, Karolan Ka Barh, Jeerota, Rajasthan 302022",
  mapsUrl: "https://www.google.com/maps?cid=2604500333129140831",
};

// Amenities the engine lists for every studio except Studio 502 Alwar (which shows none).
export const engineStudioBaseAmenities: string[] = [
  "Air conditioning",
  "Private bathroom",
  "Air conditioning individually controlled in room",
  "Ceiling fan",
  "Internet access",
  "TV",
  "Toaster",
  "Shower",
  "Kitchen supplies",
  "Kitchenette",
  "Bathroom amenities",
  "Sitting area",
  "Hairdryer",
  "Desk",
  "Oven",
  "Silverware/utensils",
  "Microwave",
  "Bidet",
  "Separate closet",
  "Plates and bowls",
];
