// Verified location details shown on property pages.
// Only information already published on this site, or confirmed by the owner, belongs here.
// Do not add street addresses, coordinates or distances that have not been verified.
//
// Sources:
// - Jaipur: the /serviced-apartments-jaipur guide. Owner confirmed (Oct 2026) that the
//   Karolan Ka Barh location applies to all Jaipur studios, except Studio 925 (below).
//   Owner confirmed (Nov 2026) these stays are at the Google Business Profile "Studios By Ritumbhara Jaipur"
//   (Ashadeep Rainbow Studios, Karolan Ka Barh, Jeerota, Rajasthan 302022); the map pin uses that listing.
// - Studio 925: owner confirmed (Oct 2026) it is at Urban Suites by BluSalzz Jaipur, Mahal Road, Jagatpura, Jaipur.
//   Only those words are used: no street number, PIN code, landmark, distances or map pin.
// - Villa 65 Sariska: the /stays-in-sariska guide (Sariska has a single property). Owner confirmed (Nov 2026) the
//   Google Business Profile "Villas By Ritumbhara Sariska" (Villa No. 65, MS Valley, behind jüSTa Alwar Bagh Resort,
//   Sariska, Dhanwala, Rajasthan 301001); the address and map pin use that listing.
// - Alwar: owner confirmed (Nov 2026) that ALL Alwar stays are at Wonder Megacity, 200 Ft Road, Alwar, and gave
//   the Google Business Profile "Studios by Ritumbhara Alwar" (200 Ft Rd, near Wonder Residency, Ranjeet Nagar,
//   Daudpur, Tulera, Rajasthan 301001) as their location. The map pin uses that listing.

export interface LocationDetails {
  area: string;
  // Street-level part of the area, for schema.org streetAddress. Only owner-confirmed wording.
  streetAddress?: string;
  // City for schema.org addressLocality.
  locality?: string;
  summary: string;
  gettingThere: string[];
  nearby: string[];
  // Google Maps search for the named area only (not an exact address). Omit when there is no named area.
  mapsQuery?: string;
  // What the map shows, in words, and a note when that is a nearby landmark rather than the stay itself.
  mapsLabel?: string;
  mapsNote?: string;
}

// Applies to every property in the destination.
export const destinationLocations: Record<string, LocationDetails> = {
  jaipur: {
    area: "Karolan Ka Barh, Jeerota village, Jaipur",
    streetAddress: "Ashadeep Rainbow Studios, Karolan Ka Barh, Jeerota village",
    locality: "Jaipur",
    summary: "About 19 km from central Jaipur",
    gettingThere: [
      "Jaipur International Airport (JAI, Sanganer): around 15 km, about a 26-minute drive",
      "Getor Jagatpura Railway Station: about 7–8 km (approx. 7–10 minutes)",
      "Gandhinagar Jaipur Station: about 10–12 km (approx. 14–15 minutes)",
    ],
    nearby: [
      "Chokhi Dhani: about 6 minutes by car",
      "Jaipur Exhibition & Convention Center: about 7 minutes",
      "World Trade Park: about 12 minutes",
      "Hawa Mahal and City Palace: about 20 minutes each by car",
    ],
    mapsQuery: "Studios By Ritumbhara Jaipur, Ashadeep Rainbow Studios, Karolan Ka Barh, Jeerota, Rajasthan 302022",
    mapsLabel: "Studios By Ritumbhara Jaipur",
  },
  // Owner-confirmed (Nov 2026): every Alwar stay is here. Address as on the Google Business Profile.
  alwar: {
    area: "Wonder Megacity, 200 Ft Road, Alwar",
    streetAddress: "Wonder Megacity, 200 Ft Rd, near Wonder Residency, Ranjeet Nagar, Daudpur, Tulera",
    locality: "Alwar",
    summary: "Near Wonder Residency, Ranjeet Nagar, Tulera (PIN 301001)",
    gettingThere: [],
    nearby: [],
    mapsQuery: "Studios by Ritumbhara Alwar, 200 Ft Rd, Tulera, Rajasthan 301001",
    mapsLabel: "Studios by Ritumbhara Alwar",
  },
};

// Applies to a single property, and takes priority over destinationLocations.
export const propertyLocations: Record<string, LocationDetails> = {
  // Not in Karolan Ka Barh. Area from the Hostex listing (Nov 2026); no street, map or distances.
  "apartment-103": {
    area: "Jaipur",
    locality: "Jaipur",
    summary: "Message us on WhatsApp for directions",
    gettingThere: [],
    nearby: [],
  },
  "amarbagh-farmstay": {
    area: "Raniyawas, near Jaipur",
    locality: "Jaipur",
    summary: "Message us on WhatsApp for directions",
    gettingThere: [],
    nearby: [],
  },
  // Owner-confirmed (Oct 2026). Not in Karolan Ka Barh like the other Jaipur studios. No map or distances (unverified).
  "studio-925": {
    area: "Urban Suites by BluSalzz Jaipur, Mahal Road, Jagatpura, Jaipur",
    streetAddress: "Urban Suites by BluSalzz Jaipur, Mahal Road, Jagatpura",
    locality: "Jaipur",
    summary: "Jagatpura, Jaipur",
    gettingThere: [],
    nearby: [],
  },
  "villa-65-sariska": {
    area: "MS Valley, Dhanwala, near Sariska Tiger Reserve",
    streetAddress: "Villa No. 65, MS Valley, behind jüSTa Alwar Bagh Resort, Dhanwala",
    locality: "Sariska",
    summary: "12 km (about 30 minutes) by road from Alwar city",
    gettingThere: [
      "Alwar Railway Station: 15 km",
      "From Delhi: approximately 160 km, around 3 to 3.5 hours",
      "From Jaipur: approximately 150 km, around 2.5 to 3 hours",
    ],
    nearby: [
      "Sariska Tiger Reserve, with Neelkanth Mahadev Temple, Pandupol Hanuman Temple and Kankwari Fort",
      "Petrol station: about 8 km",
      "Grocery & local market: about 10 km",
      "ATM & pharmacy: about 10–12 km (in Alwar city)",
    ],
    mapsQuery: "Villas By Ritumbhara Sariska, Villa No. 65, MS Valley, Dhanwala, Rajasthan 301001",
    mapsLabel: "Villas By Ritumbhara Sariska",
  },
};

export function getLocationDetails(propertySlug: string, destinationSlug: string): LocationDetails | undefined {
  return propertyLocations[propertySlug] || destinationLocations[destinationSlug];
}

// Destinations whose property placement is NOT verified. Property pages and cards for these make no city/area claim.
// Alwar was here until the owner confirmed its location (Nov 2026).
export const unverifiedPlacementDestinations: string[] = [];

export function isPlacementVerified(destinationSlug: string): boolean {
  return unverifiedPlacementDestinations.indexOf(destinationSlug) === -1;
}

// Individual properties whose placement the owner has confirmed even though their destination is unverified.
export const verifiedPlacementProperties: string[] = ["apartment-813", "studio-807-alwar"];

export function isPropertyPlacementVerified(propertySlug: string, destinationSlug: string): boolean {
  return isPlacementVerified(destinationSlug) || verifiedPlacementProperties.indexOf(propertySlug) !== -1;
}
