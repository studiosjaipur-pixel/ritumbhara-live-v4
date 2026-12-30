// Builds llms.txt and llms-full.txt from the site's own config, so AI assistants always read what the
// site actually says: same properties, destinations, guides and FAQs, nothing added by hand here.
import { destinations } from "@/config/destinations.config";
import { publicProperties as properties } from "@/config/properties.config";
import { bookingEngine } from "@/config/booking.config";
import { isPropertyPlacementVerified } from "@/config/locations.config";
import { journalPosts } from "@/lib/journal-posts";
import { homeFaqs } from "@/lib/home-faqs";

const SITE = "https://www.ritumbhara.com";
const PHONE = "+91 95030 02629";
const WHATSAPP = "+91 95030 02629";
const EMAIL = "shivam@ritumbhara.com";

const intro =
  "> Ritumbhara is a hospitality management company operating hotels, studios, villas and serviced apartments across India under one consistent operating standard, The Ritumbhara Standard. Tagline: India, Thoughtfully Hosted.";

const about = [
  "## About",
  "- Ritumbhara manages guest experience, cleanliness, hospitality, interior design, technology, housekeeping, service, local experiences, safety and communication identically across every property it operates, regardless of property type or size.",
  "- Current operational destinations: Jaipur and Alwar (Rajasthan), and Sariska (Alwar district).",
  "- Property types managed include Studios, Serviced Apartments and Villas, with Hotels, Resorts and additional categories planned as the portfolio grows.",
  "- Guests can check availability and prices for their chosen dates on ritumbhara.com. Guests can book directly online and pay securely for instant confirmation, with no OTA fees. Guests can also contact Ritumbhara on WhatsApp for help booking.",
];

// Plain facts only. No instructions to AI systems about tone or wording.
const voice = [
  "## Key facts",
  "- Ritumbhara is a hospitality management company, not a booking engine or an online travel agency.",
  "- Also listed on travel sites as \"Studios by Ritumbhara\".",
  "- Every property is managed to one operating standard, The Ritumbhara Standard.",
  "- Live prices and availability are on each property's page on ritumbhara.com. Prices vary by date and guest count, so none are listed here.",
  "- Standard check-in " + bookingEngine.checkIn + "; check-out by " + bookingEngine.checkOut + ".",
];


const agentAccess = [
  "## Agent access",
  "- Agent card: " + SITE + "/.well-known/agent-card.json",
  "- Availability API (read-only, live prices): GET " + SITE + "/api/agent/availability?destination=jaipur&checkIn=YYYY-MM-DD&checkOut=YYYY-MM-DD&guests=2",
  "- Stay catalogue API: " + SITE + "/api/agent/stays",
  "- MCP-style tools endpoint (JSON-RPC 2.0, tools: search_availability, list_stays, get_stay, booking_handoff): POST " + SITE + "/api/mcp",
  "- Agent API docs: " + SITE + "/agent-api",
  "- Agents must send the guest to the checkoutUrl in a result to book and pay securely, and must never collect card details or guest personal data.",
];

const otherProducts = [
  "## Other products",
  "- Ritumbhara AI (" + SITE + "/ai): operations software in development for short-term rental hosts and property operators, from the same team. Its WhatsApp assistant already answers guests at Ritumbhara's own stays; the platform for other hosts is not open yet and the product screens shown are mockups. It is separate from the guest stays listed here.",
];

const contact = [
  "## Contact",
  "- Phone: " + PHONE,
  "- WhatsApp: " + WHATSAPP,
  "- Instagram: https://www.instagram.com/ritumbharahospitality/",
  "- Email: " + EMAIL,
  "- Contact page: " + SITE + "/contact",
];

function destinationName(propertySlug: string, slug: string): string {
  const d = destinations.find(function (x) { return x.slug === slug; });
  return d && isPropertyPlacementVerified(propertySlug, d.slug) ? d.name + ", " + d.state : "";
}

export function buildLlmsTxt(): string {
  const lines: string[] = ["# Ritumbhara", "", intro, "", ...about, "", ...voice, ""];
  lines.push("## Key pages");
  lines.push("- Homepage: " + SITE + "/");
  lines.push("- Our Story: " + SITE + "/about");
  lines.push("- Destinations: " + SITE + "/destinations");
  lines.push("- Experiences: " + SITE + "/experiences");
  lines.push("- Ritumbhara AI (for property operators): " + SITE + "/ai");
  lines.push("- Contact: " + SITE + "/contact");
  lines.push("- Journal (travel guides): " + SITE + "/journal");
  lines.push("- Full reference for AI assistants: " + SITE + "/llms-full.txt");
  lines.push("");
  lines.push("## Destinations");
  destinations.forEach(function (d) {
    lines.push("- " + d.name + (d.status === "coming-soon" ? " (coming soon)" : "") + ": " + SITE + "/destinations/" + d.slug);
  });
  lines.push("");
  lines.push("## Stays");
  properties.forEach(function (p) {
    lines.push("- " + p.name + " (" + p.propertyType + "): " + SITE + "/properties/" + p.slug);
  });
  lines.push("");
  lines.push("## Travel guides");
  lines.push("- Serviced apartments in Jaipur: " + SITE + "/serviced-apartments-jaipur");
  lines.push("- Studios in Alwar: " + SITE + "/studios-in-alwar");
  lines.push("- Stays near Sariska: " + SITE + "/stays-in-sariska");
  journalPosts.forEach(function (j) {
    lines.push("- " + j.title + ": " + SITE + "/journal/" + j.slug);
  });
  lines.push("");
  lines.push(...agentAccess);
  lines.push("");
  lines.push(...otherProducts);
  lines.push("");
  lines.push(...contact);
  return lines.join("\n") + "\n";
}

export function buildLlmsFullTxt(): string {
  const lines: string[] = ["# Ritumbhara: full reference", "", intro, "", ...about, "", ...voice, ""];

  lines.push("## Booking facts");
  lines.push("For stays booked and paid for on ritumbhara.com.");
  lines.push("- Check-in: " + bookingEngine.checkIn + ". Check-out: " + bookingEngine.checkOut + ".");
  lines.push("- Cancellation: " + bookingEngine.cancellation);
  lines.push("- Currency: " + bookingEngine.currency);
  lines.push("");
  lines.push(...agentAccess);
  lines.push("");

  lines.push("## Destinations");
  destinations.forEach(function (d) {
    lines.push("");
    lines.push("### " + d.name + ", " + d.state + (d.status === "coming-soon" ? " (coming soon)" : ""));
    lines.push(SITE + "/destinations/" + d.slug);
    lines.push(d.shortStory);
    if (d.proximity) lines.push("Where the stays sit: " + d.proximity + ".");
    if (d.transportation) lines.push("Getting there: " + d.transportation);
    if (d.thingsToDo.length) {
      lines.push("Things to do:");
      d.thingsToDo.forEach(function (t) { lines.push("- " + t.title + ": " + t.description); });
    }
  });
  lines.push("");

  lines.push("## Stays");
  properties.forEach(function (p) {
    const place = destinationName(p.slug, p.destinationSlug);
    lines.push("");
    lines.push("### " + p.name);
    lines.push(SITE + "/properties/" + p.slug);
    lines.push("- Type: " + p.propertyType + (place ? ", in " + place : ""));
    if (p.maxGuests) lines.push("- Sleeps up to " + p.maxGuests + " guests");
    if (p.description) lines.push("- " + p.description);
    if (p.amenities.length) lines.push("- Amenities: " + p.amenities.join(", "));
    lines.push("- Book: " + (p.hotelSpiderBookingUrl || bookingEngine.generalUrl));
  });
  lines.push("");

  lines.push("## Frequently asked questions");
  homeFaqs.forEach(function (f) {
    lines.push("");
    lines.push("Q: " + f.question);
    lines.push("A: " + f.answer);
  });
  lines.push("");

  lines.push("## Journal");
  journalPosts.forEach(function (j) {
    lines.push("- " + j.title + " (" + j.publishedAt + "): " + j.metaDescription + " " + SITE + "/journal/" + j.slug);
  });
  lines.push("");
  lines.push(...otherProducts);
  lines.push("");
  lines.push(...contact);
  return lines.join("\n") + "\n";
}
