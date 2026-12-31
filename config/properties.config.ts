export interface Property {
  name: string;
  slug: string;
  destinationSlug: "jaipur" | "alwar" | "sariska";
  propertyType: "Studio" | "Serviced Apartment" | "Villa" | "Farmstay";
  heroImage: string;
  // Additional verified photos of this property (e.g. from its Hotel Spider listing), shown in a
  // gallery on the property page. Leave unset until real photos are available — never reuse another
  // property's images.
  gallery?: { src: string; alt: string }[];
  amenities: string[];
  // True when this room is listed on the Hotel-Spider booking engine (matched by room ID, name and photo
  // folder). Engine-wide facts in booking.config.ts (check-in/out, cancellation, payment) apply only then.
  bookingEngineListed?: boolean;
  // Maximum guests as shown on the booking engine.
  maxGuests?: number;
  description: string;
  // Search title and meta description (the site adds " | Ritumbhara"). Facts only: from this config,
  // locations.config.ts or the owner. Falls back to name/description when unset.
  seoTitle?: string;
  seoDescription?: string;
  // Bedrooms, for schema numberOfRooms. Set only when known.
  bedrooms?: number;
  // Owner-confirmed Google Business Profile for this stay, used as schema sameAs.
  googleBusinessProfile?: string;
  // Room-specific Hotel-Spider link. Omitted when the room is not listed on the engine (Oct 2026 check);
  // the page then offers a WhatsApp enquiry and the engine's general page instead of a broken room link.
  hotelSpiderBookingUrl?: string;
  // Hostex direct-booking listing ID (Booking Site "ritumbhara.com"). When set, the property page shows the
  // Hostex booking widget instead of the Hotel-Spider link.
  hostexListingId?: string;
  contact: { phone: string; email: string };
  featured: boolean;
}

import { engineStudioBaseAmenities } from "./booking.config";

const HS_BASE = "https://reservations.hotel-spider.com/03u69e20bdb541a7/guestroom/";

export const properties: Property[] = [
  {
    name: "Studio 925",
    slug: "studio-925",
    hostexListingId: "124487",
    seoTitle: "Studio 925 | Work-ready loft in Jagatpura, Jaipur",
    seoDescription: "Stay at Urban Suites on Mahal Road in Jagatpura, Jaipur. This studio for two has a balcony, Wi-Fi and pool access.",
    bedrooms: 1,
    destinationSlug: "jaipur",
    propertyType: "Studio",
    heroImage: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69e76a5fdc6b9/03u69e8535df276f.jpg",
    // Verified on the Hotel-Spider carousel (room 03u69e76a5fdc6b9, 11 photos; photo 1 is the hero).
    gallery: [
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69e76a5fdc6b9/03u69e85359dec7a.jpg", alt: "Studio 925 \u2014 photo 2 of 11" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69e76a5fdc6b9/03u69e8536ce9ba6.jpg", alt: "Studio 925 \u2014 photo 3 of 11" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69e76a5fdc6b9/03u69e8534fe1c6c.jpg", alt: "Studio 925 \u2014 photo 4 of 11" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69e76a5fdc6b9/03u69e85352c5e16.jpg", alt: "Studio 925 \u2014 photo 5 of 11" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69e76a5fdc6b9/03u69e8535576e69.jpg", alt: "Studio 925 \u2014 photo 6 of 11" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69e76a5fdc6b9/03u69e853610ae0c.jpg", alt: "Studio 925 \u2014 photo 7 of 11" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69e76a5fdc6b9/03u69e853643a468.jpg", alt: "Studio 925 \u2014 photo 8 of 11" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69e76a5fdc6b9/03u69e85368caf90.jpg", alt: "Studio 925 \u2014 photo 9 of 11" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69e76a5fdc6b9/03u69e853715fb45.jpg", alt: "Studio 925 \u2014 photo 10 of 11" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69e76a5fdc6b9/03u69e85373ab0c3.jpg", alt: "Studio 925 \u2014 photo 11 of 11" },
    ],
    amenities: [...engineStudioBaseAmenities, "King bed", "Shower only", "Closets in room"],
    bookingEngineListed: true,
    maxGuests: 2,
    description: "A work-ready studio for two at Urban Suites on Mahal Road in Jagatpura, Jaipur, with a balcony, Wi-Fi and pool access.",
    hotelSpiderBookingUrl: HS_BASE + "03u69e76a5fdc6b9",
    contact: { phone: "+91 9503002629", email: "shivam@ritumbhara.com" },
    featured: true,
  },
  {
    name: "Studio 711",
    slug: "studio-711",
    hostexListingId: "124482",
    seoTitle: "Studio 711 | Jaipur studio with Juliet balcony",
    seoDescription: "A studio for two in Jeerota, Jaipur, with a Juliet balcony and workspace for short or extended stays.",
    bedrooms: 1,
    destinationSlug: "jaipur",
    propertyType: "Studio",
    heroImage: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69e76aad7f1e5/03u69e8594b05bd2.jpg",
    // Verified on the Hotel-Spider carousel (room 03u69e76aad7f1e5, 7 photos; photo 1 is the hero).
    gallery: [
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69e76aad7f1e5/03u69e85938ebd25.jpg", alt: "Studio 711 \u2014 photo 2 of 7" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69e76aad7f1e5/03u69e8593b7ac88.jpg", alt: "Studio 711 \u2014 photo 3 of 7" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69e76aad7f1e5/03u69e8593f45114.jpg", alt: "Studio 711 \u2014 photo 4 of 7" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69e76aad7f1e5/03u69e859444b222.jpg", alt: "Studio 711 \u2014 photo 5 of 7" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69e76aad7f1e5/03u69e859485395b.jpg", alt: "Studio 711 \u2014 photo 6 of 7" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69e76aad7f1e5/03u69e85950ad18b.jpg", alt: "Studio 711 \u2014 photo 7 of 7" },
    ],
    amenities: [...engineStudioBaseAmenities, "Queen bed", "Shower only", "Seating area with sofa/chair", "Refrigerator"],
    bookingEngineListed: true,
    maxGuests: 2,
    description: "A studio for two in Jeerota, Jaipur, with a Juliet balcony and workspace for short or extended stays.",
    hotelSpiderBookingUrl: HS_BASE + "03u69e76aad7f1e5",
    contact: { phone: "+91 9503002629", email: "shivam@ritumbhara.com" },
    featured: false,
  },
  {
    name: "Studio 909",
    slug: "studio-909",
    hostexListingId: "124488",
    seoTitle: "Studio 909 | Skyline studio with balcony in Jaipur",
    seoDescription: "Stay in Jeerota, Jaipur, in a studio for two with skyline views, a Juliet balcony, kitchen and Wi-Fi.",
    bedrooms: 1,
    destinationSlug: "jaipur",
    propertyType: "Studio",
    heroImage: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69e76b0ca1fb0/03u69e855a8f3a9b.jpg",
    // Hostex public listing 124488, checked 27 Dec 2026: max guests 2; kitchen, queen bed, AC, Wi-Fi, workspace, balcony and Smart TV listed in description.
    amenities: ["Kitchen", "Queen bed", "Air conditioning", "Wi-Fi", "Dedicated workspace", "Juliet balcony", "Smart TV"],
    maxGuests: 2,
    description: "A skyline-view studio for up to two guests in Jeerota, Jaipur, with a Juliet balcony, queen bed, kitchen, dedicated workspace and Wi-Fi.",
    // Room ID 03u69e76b0ca1fb0 is not listed on the Hotel-Spider engine (verified Oct 2026), so no room link.
    contact: { phone: "+91 9503002629", email: "shivam@ritumbhara.com" },
    featured: false,
  },
  {
    name: "Studio 1210",
    slug: "studio-1210",
    hostexListingId: "124490",
    seoTitle: "Studio 1210 | Jaipur studio with balcony and desk",
    seoDescription: "A sunny studio for two in Jeerota, Jaipur, with a Juliet balcony, workspace and Wi-Fi. Browse photos and check availability.",
    bedrooms: 1,
    destinationSlug: "jaipur",
    propertyType: "Studio",
    heroImage: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69eb353651b26/03u69f0546a11173.jpg",
    // Verified on the Hotel-Spider carousel (room 03u69eb353651b26, 3 photos; photo 1 is the hero).
    gallery: [
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69eb353651b26/03u69f0547471c27.jpg", alt: "Studio 1210 \u2014 photo 2 of 3" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69eb353651b26/03u69f0547d4ec7f.jpg", alt: "Studio 1210 \u2014 photo 3 of 3" },
    ],
    amenities: [...engineStudioBaseAmenities, "Queen bed", "Shower only", "Seating area with sofa/chair", "Refrigerator"],
    bookingEngineListed: true,
    maxGuests: 2,
    description: "A sunny studio for two in Jeerota, Jaipur, with a Juliet balcony, workspace and Wi-Fi.",
    hotelSpiderBookingUrl: HS_BASE + "03u69eb353651b26",
    contact: { phone: "+91 9503002629", email: "shivam@ritumbhara.com" },
    featured: true,
  },
  {
    name: "Studio 1212",
    slug: "studio-1212",
    hostexListingId: "124483",
    seoTitle: "Studio 1212 | Work studio near Bombay Hospital, Jaipur",
    seoDescription: "A studio for two in Jeerota, Jaipur, near Bombay Hospital, with a work desk, queen bed and kitchenette.",
    bedrooms: 1,
    destinationSlug: "jaipur",
    propertyType: "Studio",
    heroImage: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69eb3760dfbec/03u69f0554772bec.jpg",
    amenities: [...engineStudioBaseAmenities, "Queen bed", "Shower only", "Seating area with sofa/chair", "Refrigerator"],
    bookingEngineListed: true,
    maxGuests: 2,
    description: "A studio for two in Jeerota, Jaipur, near Bombay Hospital, with a work desk, queen bed and kitchenette.",
    hotelSpiderBookingUrl: HS_BASE + "03u69eb3760dfbec",
    contact: { phone: "+91 9503002629", email: "shivam@ritumbhara.com" },
    featured: false,
  },
  {
    name: "Apartment 813",
    slug: "apartment-813",
    hostexListingId: "124476",
    googleBusinessProfile: "https://share.google/wYfcGPeVmdeTrY6Ns",
    seoTitle: "Apartment 813 | Alwar 3BHK penthouse with terrace",
    seoDescription: "Three-bedroom serviced penthouse at Wonder Megacity in Alwar for up to six guests, with a terrace and playroom.",
    bedrooms: 3,
    destinationSlug: "alwar",
    propertyType: "Serviced Apartment",
    heroImage: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u6a51d29f9cdb9/03u6a521621d163f.JPG",
    // Verified on the Hotel-Spider carousel (room 03u6a51d29f9cdb9, 13 photos; photo 1 is the hero).
    gallery: [
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u6a51d29f9cdb9/03u6a52162f75e60.JPG", alt: "Apartment 813 \u2014 photo 2 of 13" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u6a51d29f9cdb9/03u6a521648b7bb9.JPG", alt: "Apartment 813 \u2014 photo 3 of 13" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u6a51d29f9cdb9/03u6a52165356ddb.JPG", alt: "Apartment 813 \u2014 photo 4 of 13" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u6a51d29f9cdb9/03u6a52166d0fde9.JPG", alt: "Apartment 813 \u2014 photo 5 of 13" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u6a51d29f9cdb9/03u6a5216779449c.JPG", alt: "Apartment 813 \u2014 photo 6 of 13" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u6a51d29f9cdb9/03u6a52169201c83.JPG", alt: "Apartment 813 \u2014 photo 7 of 13" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u6a51d29f9cdb9/03u6a5216a01c6cf.JPG", alt: "Apartment 813 \u2014 photo 8 of 13" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u6a51d29f9cdb9/03u6a5216b9b597b.JPG", alt: "Apartment 813 \u2014 photo 9 of 13" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u6a51d29f9cdb9/03u6a5216c3f40d3.JPG", alt: "Apartment 813 \u2014 photo 10 of 13" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u6a51d29f9cdb9/03u6a5216cfa487b.JPG", alt: "Apartment 813 \u2014 photo 11 of 13" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u6a51d29f9cdb9/03u6a5216d84c780.JPG", alt: "Apartment 813 \u2014 photo 12 of 13" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u6a51d29f9cdb9/03u6a916da21434c.jpeg", alt: "Apartment 813 \u2014 photo 13 of 13" },
    ],
    amenities: ["Queen bed", "Air conditioning", "Bathroom amenities", "Private bathroom", "Plates and bowls", "Air conditioning individually controlled in room", "Terrace", "Balcony", "Ceiling fan", "Microwave", "Shower", "TV", "Shower only", "Closets in room", "Safe", "Widescreen TV", "Internet access", "Kitchenette", "Sitting area"],
    bookingEngineListed: true,
    maxGuests: 6,
    description: "A three-bedroom serviced penthouse at Wonder Megacity in Alwar, with a terrace and playroom for groups of up to six.",
    hotelSpiderBookingUrl: HS_BASE + "03u6a51d29f9cdb9",
    contact: { phone: "+91 9503002629", email: "shivam@ritumbhara.com" },
    featured: true,
  },
  {
    name: "Studio 502 Alwar",
    slug: "studio-502-alwar",
    hostexListingId: "124477",
    seoTitle: "Studio 502 | City-view studio with private balcony",
    seoDescription: "A compact studio for two with city views, a private balcony and Wi-Fi. See photos and check availability with Ritumbhara.",
    bedrooms: 1,
    destinationSlug: "alwar",
    propertyType: "Studio",
    heroImage: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u6a350e6c634a6/03u6a35158cdef6d.JPG",
    amenities: [],
    bookingEngineListed: true,
    maxGuests: 2,
    description: "A compact studio for two with city views, a private balcony and Wi-Fi.",
    hotelSpiderBookingUrl: HS_BASE + "03u6a350e6c634a6",
    contact: { phone: "+91 9503002629", email: "shivam@ritumbhara.com" },
    featured: false,
  },
  {
    name: "Studio 807 Alwar",
    slug: "studio-807-alwar",
    hostexListingId: "124478",
    googleBusinessProfile: "https://share.google/wYfcGPeVmdeTrY6Ns",
    seoTitle: "Studio 807 | Mountain-view studio in Alwar",
    seoDescription: "Top-floor studio for two at Wonder Megacity, Alwar, with mountain views and Wi-Fi. Browse photos and check availability.",
    bedrooms: 1,
    destinationSlug: "alwar",
    propertyType: "Studio",
    heroImage: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u6a5dcaa9e1652/03u6a5dcc7b711cb.JPG",
    amenities: ["Mountain view", "Wi-Fi"],
    description: "A top-floor studio for two at Wonder Megacity, Alwar, with mountain views and Wi-Fi.",
    // Room ID 03u6a5dcaa9e1652 is not listed on the Hotel-Spider engine (verified Oct 2026), so no room link.
    contact: { phone: "+91 9503002629", email: "shivam@ritumbhara.com" },
    featured: false,
  },
  {
    name: "Studio 808 Alwar",
    slug: "studio-808-alwar",
    hostexListingId: "124481",
    seoTitle: "Studio 808 | Corner studio with mountain views",
    seoDescription: "A top-floor corner studio for two with panoramic mountain views and a kitchenette. Browse photos and check availability.",
    bedrooms: 1,
    destinationSlug: "alwar",
    propertyType: "Studio",
    heroImage: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u6a5dcad54c09f/03u6a5dcba05615b.JPG",
    gallery: [
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u6a5dcad54c09f/03u6a5dcba7d64ad.JPG", alt: "Studio 808 Alwar \u2014 photo 2 of 4" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u6a5dcad54c09f/03u6a5dcb981048b.JPG", alt: "Studio 808 Alwar \u2014 photo 3 of 4" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u6a5dcad54c09f/03u6a5dcb8fbbe06.JPG", alt: "Studio 808 Alwar \u2014 photo 4 of 4" },
    ],
    amenities: [...engineStudioBaseAmenities, "Queen bed", "Shower only", "Tables and chairs", "Refrigerator"],
    bookingEngineListed: true,
    maxGuests: 2,
    description: "A top-floor corner studio for two with panoramic mountain views and a kitchenette.",
    hotelSpiderBookingUrl: HS_BASE + "03u6a5dcad54c09f",
    contact: { phone: "+91 9503002629", email: "shivam@ritumbhara.com" },
    featured: false,
  },
  {
    name: "Studio 603 Alwar",
    slug: "studio-603-alwar",
    hostexListingId: "124475",
    seoTitle: "Studio 603 | Boho studio with Juliet balcony",
    seoDescription: "A boho studio for two with a Juliet balcony and Wi-Fi. View photos, amenities and dates with Ritumbhara.",
    bedrooms: 1,
    destinationSlug: "alwar",
    propertyType: "Studio",
    heroImage: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69e76a80a033e/03u69ef5ca58b1e0.JPG",
    // Verified on the Hotel-Spider carousel (room 03u69e76a80a033e, 9 photos; photo 1 is the hero).
    gallery: [
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69e76a80a033e/03u69ef5caa7722a.JPG", alt: "Studio 603 Alwar \u2014 photo 2 of 9" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69e76a80a033e/03u69ef5caec3369.JPG", alt: "Studio 603 Alwar \u2014 photo 3 of 9" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69e76a80a033e/03u69ef5cb39fd1a.JPG", alt: "Studio 603 Alwar \u2014 photo 4 of 9" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69e76a80a033e/03u69ef5cb6d6798.JPG", alt: "Studio 603 Alwar \u2014 photo 5 of 9" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69e76a80a033e/03u69ef5cbb1ca57.JPG", alt: "Studio 603 Alwar \u2014 photo 6 of 9" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69e76a80a033e/03u69ef5cc2830a5.JPG", alt: "Studio 603 Alwar \u2014 photo 7 of 9" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69e76a80a033e/03u69ef5ccd9b34b.JPG", alt: "Studio 603 Alwar \u2014 photo 8 of 9" },
      { src: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u69e76a80a033e/03u69ef5cd5c68ff.JPG", alt: "Studio 603 Alwar \u2014 photo 9 of 9" },
    ],
    amenities: [...engineStudioBaseAmenities, "King bed", "Balcony", "Tables and chairs", "Refrigerator", "Shower only"],
    bookingEngineListed: true,
    maxGuests: 2,
    description: "A chic, couple-friendly studio with fast wifi and a Juliet balcony.",
    hotelSpiderBookingUrl: HS_BASE + "03u69e76a80a033e",
    contact: { phone: "+91 9503002629", email: "shivam@ritumbhara.com" },
    featured: true,
  },
  {
    name: "Villa 65 Sariska",
    slug: "villa-65-sariska",
    hostexListingId: "124480",
    googleBusinessProfile: "https://share.google/pN8yut0oQxkMQVqa6",
    seoTitle: "Villa 65 | 3-bedroom private pool villa near Sariska",
    seoDescription: "Book a three-bedroom villa for up to six in Dhanwala, near Sariska Tiger Reserve, with a private pool and garden.",
    destinationSlug: "sariska",
    propertyType: "Villa",
    heroImage: "https://multimedia.hotel-spider.com/03u69e20bdb541a7/03u6a2269dc57865/03u6a226bf5c08ad.jpg",
    amenities: ["Private pool", "Garden"], // shown in the public listing
    maxGuests: 6, // owner-confirmed (Nov 2026)
    bedrooms: 3, // 3BHK, per the listing title
    description: "Villa 65 is an entire three-bedroom villa with a private pool and garden for up to six guests. It is in MS Valley, Dhanwala, near Sariska Tiger Reserve in Alwar district. Choose your dates to check availability and see the price.",
    // Room ID 03u6a2269dc57865 is not listed on the Hotel-Spider engine (verified Oct 2026), so no room link.
    contact: { phone: "+91 9503002629", email: "shivam@ritumbhara.com" },
    featured: true,
  },
    {
    name: "Studio 212",
    slug: "studio-212",
    hostexListingId: "124474",
    seoTitle: "Studio 212 | Jagatpura studio near Bombay Hospital",
    seoDescription: "A studio for two at Ashadeep Rainbow in Jagatpura, Jaipur, with a Juliet balcony and rooftop seating near Bombay Hospital.",
    bedrooms: 1,
    destinationSlug: "jaipur",
    propertyType: "Studio",
    heroImage: "https://bs-image.myhostex.com/listing_images/d1cd1d3a-ea70-48be-8270-f0717518643f.png/w1440",
    amenities: ["City skyline view", "Kitchen", "Wifi – 43 Mbps", "Dedicated workspace", "Free parking on premises", "Private patio or balcony", "AC – split-type ductless system", "Ceiling fan", "Heating", "HDTV with Netflix", "Books and reading material", "Hairdryer", "Shampoo", "Body soap", "Shower gel", "Hot water", "Bidet", "Cleaning products", "Free washer – In building", "Free dryer – In building", "Iron", "Clothes drying rack", "Hangers", "Clothes storage: wardrobe", "Bed linen", "Extra pillows and blankets", "Fridge", "Mini fridge", "Freezer", "Microwave", "Oven", "Cooking basics", "Crockery and cutlery", "Dining table", "Private entrance", "Shared back garden – Fully fenced", "Outdoor dining area", "Outdoor playground", "Free on-street parking", "Lift", "Shared gym in building", "Window guards", "Paid cot – available upon request", "Smoke alarm", "Carbon monoxide alarm", "Fire extinguisher", "First aid kit", "Exterior security cameras on property", "Self check-in", "Building staff", "Daily housekeeping", "Breakfast", "Luggage drop-off allowed", "Long-term stays allowed", "Pets allowed", "Launderette nearby"], // from the Airbnb listing (Nov 2026)
    maxGuests: 2, // per the Hostex listing (Nov 2026)
    description: "A romantic retreat for two. Sip morning chai on your Juliet balcony, unwind on the rooftop and settle into a well-appointed studio in Ashadeep Rainbow, near Bombay Hospital and JECRC, Jaipur. Queen bed with fresh linens, fast wifi, a smart TV with streaming, a kitchenette, AC and daily housekeeping. Gated, with free parking and 24/7 security.",
    contact: { phone: "+91 9503002629", email: "shivam@ritumbhara.com" },
    featured: false,
  },
  {
    name: "Studio 1211",
    slug: "studio-1211",
    hostexListingId: "124479",
    seoTitle: "Studio 1211 | Boho studio with balcony in Jagatpura",
    seoDescription: "A boho studio for two in Jagatpura, Jaipur, with a Juliet balcony, high ceilings and a workspace near Bombay Hospital.",
    bedrooms: 1,
    destinationSlug: "jaipur",
    propertyType: "Studio",
    heroImage: "https://bs-image.myhostex.com/listing_images/4f6ab406-8f20-54c7-c5c4-86b11c873d97.jpeg/w1440",
    amenities: ["City skyline view", "Kitchen", "Fast wifi – 106 Mbps", "Dedicated workspace", "Free parking on premises", "Patio or balcony", "AC – split-type ductless system", "Ceiling fan", "Heating", "HDTV with Netflix", "Books and reading material", "Hairdryer", "Shampoo", "Conditioner", "Body soap", "Shower gel", "Hot water", "Bidet", "Cleaning products", "Washing machine", "Tumble dryer", "Iron", "Clothes drying rack", "Hangers", "Clothes storage", "Bed linen", "Extra pillows and blankets", "Room-darkening blinds", "Fridge", "Freezer", "Microwave", "Cooker", "Oven", "Cooking basics", "Crockery and cutlery", "Dining table", "Private entrance", "Outdoor furniture", "Outdoor dining area", "Free on-street parking", "Lift", "Window guards", "Paid cot – available upon request", "Smoke alarm", "Fire extinguisher", "First aid kit", "Exterior security cameras on property", "Self check-in", "Building staff", "Daily housekeeping", "Breakfast", "Luggage drop-off allowed", "Long-term stays allowed", "Pets allowed", "Launderette nearby"], // from the Airbnb listing (Nov 2026)
    maxGuests: 2, // per the Hostex listing (Nov 2026)
    description: "Chic, quiet and boho. A professionally designed studio where high ceilings, warm textures and natural light make it feel like home, 5 minutes from Bombay Hospital and Mahal Road, Jagatpura. Private Juliet balcony, 100 Mbps wifi with a dedicated workspace, a queen bed with premium linens, a smart TV and a kitchenette. Self check-in in a gated society, with daily housekeeping and free parking.",
    contact: { phone: "+91 9503002629", email: "shivam@ritumbhara.com" },
    featured: false,
  },
  {
    name: "Studio 1213",
    slug: "studio-1213",
    hostexListingId: "124486",
    seoTitle: "Studio 1213 | Balcony studio near Bombay Hospital",
    seoDescription: "A studio for two at Ashadeep Rainbow in Jaipur, with a Juliet balcony, queen bed and Wi-Fi near Bombay Hospital.",
    bedrooms: 1,
    destinationSlug: "jaipur",
    propertyType: "Studio",
    heroImage: "https://bs-image.myhostex.com/listing_images/212af4f4-d09b-0ffd-2a7f-f19df38f9977.jpeg/w1440",
    amenities: ["City skyline view", "Kitchen", "Wifi", "Dedicated workspace", "Free parking on premises", "Patio or balcony", "AC – split-type ductless system", "Ceiling fan", "HDTV with Netflix", "Exercise equipment: free weights", "Books and reading material", "Bath", "Hairdryer", "Shampoo", "Conditioner", "Body soap", "Shower gel", "Hot water", "Bidet", "Essentials", "Cleaning products", "Washing machine", "Tumble dryer", "Iron", "Clothes drying rack", "Hangers", "Clothes storage", "Bed linen", "Extra pillows and blankets", "Room-darkening blinds", "Fridge", "Mini fridge", "Freezer", "Microwave", "Cooker", "Oven", "Cooking basics", "Crockery and cutlery", "Dining table", "Private entrance", "Back garden", "Outdoor furniture", "Outdoor dining area", "Free on-street parking", "Lift", "Window guards", "Cot", "Smoke alarm", "Fire extinguisher", "First aid kit", "Exterior security cameras on property", "Self check-in", "Building staff", "Daily housekeeping", "Breakfast", "Luggage drop-off allowed", "Long-term stays allowed", "Pets allowed", "Launderette nearby"], // from the Airbnb listing (Nov 2026)
    maxGuests: 2, // per the Hostex listing (Nov 2026)
    description: "A cosy, couple-friendly studio in Ashadeep Rainbow, near Bombay Hospital, JECRC and Jaipur Airport. Suits couples, professionals, medical visitors and digital nomads. Private Juliet balcony, fast wifi, a smart TV with streaming, a queen bed, AC and a fully equipped kitchen. Gated complex with free parking, self check-in and daily housekeeping. Pet friendly.",
    contact: { phone: "+91 9503002629", email: "shivam@ritumbhara.com" },
    featured: false,
  },
  {
    name: "Studio 615",
    slug: "studio-615",
    hostexListingId: "124491",
    seoTitle: "Studio 615 | Jaipur work studio with Juliet balcony",
    seoDescription: "A Jaipur studio for two with a dedicated work desk, Wi-Fi, queen bed and Juliet balcony. View photos and check availability.",
    bedrooms: 1,
    destinationSlug: "jaipur",
    propertyType: "Studio",
    heroImage: "https://bs-image.myhostex.com/listing_images/15100da5-f3cc-be03-3e02-704bb0e9d6f8.png/w1440",
    amenities: ["City skyline view", "Kitchen", "Wifi – 31 Mbps", "Dedicated workspace", "Free parking on premises", "Patio or balcony", "AC – split-type ductless system", "Ceiling fan", "HDTV with Netflix", "Exercise equipment", "Books and reading material", "Hairdryer", "Shampoo", "Conditioner", "Body soap", "Shower gel", "Hot water", "Bidet", "Essentials", "Cleaning products", "Washing machine", "Tumble dryer", "Iron", "Clothes drying rack", "Hangers", "Clothes storage", "Bed linen", "Extra pillows and blankets", "Room-darkening blinds", "Fridge", "Mini fridge", "Freezer", "Microwave", "Oven", "Cooking basics", "Crockery and cutlery", "Dining table", "Private entrance", "Back garden", "Outdoor furniture", "Outdoor dining area", "Free on-street parking", "Lift", "Window guards", "Paid cot – available upon request", "Fire extinguisher", "First aid kit", "Exterior security cameras on property", "Self check-in", "Building staff", "Daily housekeeping", "Breakfast", "Luggage drop-off allowed", "Long-term stays allowed", "Pets allowed", "Launderette nearby"], // from the Airbnb listing (Nov 2026)
    maxGuests: 2, // per the Hostex listing (Nov 2026)
    description: "A calm, well-connected work-from-Jaipur base for remote workers, business travellers and couples, 20 minutes from Jaipur Airport and JECRC University. Private Juliet balcony, fast wifi with a dedicated work desk, a queen bed with fresh linens, a smart TV and a kitchenette. Self check-in in a gated society, with daily housekeeping and free parking. Pet friendly.",
    contact: { phone: "+91 9503002629", email: "shivam@ritumbhara.com" },
    featured: false,
  },
  {
    name: "Studio 616",
    slug: "studio-616",
    hostexListingId: "124485",
    seoTitle: "Studio 616 | Jaipur studio with balcony and rooftop",
    seoDescription: "A studio for two at Ashadeep Rainbow in Jaipur with a Juliet balcony, rooftop access and a queen bed.",
    bedrooms: 1,
    destinationSlug: "jaipur",
    propertyType: "Studio",
    heroImage: "https://bs-image.myhostex.com/listing_images/e064bf2a-18a6-7bd8-7503-2847cf7ab6ef.jpeg/w1440",
    amenities: ["City skyline view", "Kitchen", "Wifi", "Dedicated workspace", "Free parking on premises", "Private patio or balcony", "Air conditioning", "Ceiling fan", "TV", "Exercise equipment", "Hairdryer", "Shampoo", "Conditioner", "Body soap", "Shower gel", "Hot water", "Bidet", "Essentials", "Cleaning products", "Washing machine", "Free dryer – In building", "Iron", "Hangers", "Clothes storage: wardrobe", "Bed linen", "Extra pillows and blankets", "Fridge", "Microwave", "Oven", "Cooking basics", "Crockery and cutlery", "Dining table", "Outdoor furniture", "Outdoor dining area", "Outdoor playground", "Free on-street parking", "Lift", "Shared gym in building", "Window guards", "Smoke alarm", "Fire extinguisher", "First aid kit", "Exterior security cameras on property", "Self check-in", "Building staff", "Daily housekeeping", "Paid laundry service", "Luggage drop-off allowed", "Long-term stays allowed", "Pets allowed", "Launderette nearby"], // from the Airbnb listing (Nov 2026)
    maxGuests: 2, // per the Hostex listing (Nov 2026)
    description: "A romantic retreat for two inside a staffed, gated residence in Ashadeep Rainbow, near Bombay Hospital and JECRC, Jaipur. Sip morning chai on your Juliet balcony and unwind on the rooftop. Queen bed with fresh linens, fast wifi, a smart TV with streaming, a kitchenette, AC and daily housekeeping. Staffed reception, outdoor gym, gated free parking and 24/7 security.",
    contact: { phone: "+91 9503002629", email: "shivam@ritumbhara.com" },
    featured: false,
  },
  {
    name: "Apartment 103",
    slug: "apartment-103",
    hostexListingId: "124489",
    seoTitle: "Apartment 103 | Vaishali Nagar 2BHK with study",
    seoDescription: "A two-bedroom flat for up to five in Vaishali Nagar, Jaipur, with a separate study and Wi-Fi for remote work.",
    bedrooms: 2, // owner-confirmed (Nov 2026), plus a study room
    destinationSlug: "jaipur",
    propertyType: "Serviced Apartment",
    heroImage: "https://bs-image.myhostex.com/listing_images/aa781e18-7def-cd7e-7a49-86b312b1fac9.jpeg/w1440",
    amenities: ["City skyline view", "Garden view", "Kitchen", "Wifi", "Dedicated workspace", "Free parking on premises", "Patio or balcony", "Air conditioning", "Ceiling fan", "Heating", "TV", "Sound system", "Books and reading material", "Hairdryer", "Shampoo", "Body soap", "Shower gel", "Hot water", "Bidet", "Essentials", "Cleaning products", "Washing machine", "Iron", "Clothes drying rack", "Hangers", "Clothes storage", "Bed linen", "Extra pillows and blankets", "Fridge", "Microwave", "Cooker", "Cooking basics", "Crockery and cutlery", "Private entrance", "Outdoor furniture", "Outdoor dining area", "Free on-street parking", "Lift", "Single-level home", "Window guards", "Fire extinguisher", "First aid kit", "Exterior security cameras on property", "Self check-in", "Smart lock", "Caretaker", "Daily housekeeping", "Paid laundry service", "Long-term stays allowed", "Pets allowed", "Launderette nearby"], // from the Airbnb listing (Nov 2026)
    maxGuests: 5, // per the Hostex listing (Nov 2026)
    description: "A stylish 2-bedroom flat in central Jaipur, calm and easy to settle into. Suits travellers, digital nomads and families. A bright, cosy living area to rest after a day in the Pink City, and a quiet study room with fast wifi for remote work.",
    contact: { phone: "+91 9503002629", email: "shivam@ritumbhara.com" },
    featured: false,
  },
  {
    name: "AmarBagh Farmstay",
    slug: "amarbagh-farmstay",
    hostexListingId: "124484",
    seoTitle: "AmarBagh | Private pool farmstay near Jaipur",
    seoDescription: "A two-bedroom farmstay near Jaipur for up to ten guests, with a private pool, fruit garden and Aravalli hill views.",
    bedrooms: 2, // owner-confirmed (Nov 2026)
    destinationSlug: "jaipur",
    propertyType: "Farmstay",
    heroImage: "https://bs-image.myhostex.com/listing_images/91228a0d-96a1-3379-6cc5-8484dc192d2d.jpeg/w1440",
    amenities: ["Pool", "Mountain view", "Kitchen", "Wifi", "Dedicated workspace", "Free parking on premises", "Air conditioning", "Heating", "TV", "Hairdryer", "Shampoo", "Hot water", "Essentials", "Iron", "Hangers", "Fridge", "Cooking basics", "Private entrance", "Outdoor furniture", "Exterior security cameras on property", "Self check-in", "Building staff", "Pets allowed", "Smoking allowed"], // from the Airbnb listing (Nov 2026)
    maxGuests: 10, // per the Hostex listing (Nov 2026)
    description: "A private 1-acre farmstay near Jaipur with a 5,000 sq ft farmhouse, your own pool and Aravalli hill views. Walk through the fruit garden among gooseberry and peach trees. Two bedrooms with king beds plus floor mattresses, two bathrooms and two balconies. Fully private, with free parking, wifi and TV. Pets allowed.",
    contact: { phone: "+91 9503002629", email: "shivam@ritumbhara.com" },
    featured: false,
  },
];

// Shivam confirmed the active Jaipur portfolio is exclusively at Ashadeep Rainbow Studios.
// config/locations.config.ts places these studios there; the three excluded legacy properties
// each have a separate location. Keep the complete catalogue for past bookings and support.
const ASHADEEP_JAIPUR_STUDIOS = new Set([
  "studio-212", "studio-615", "studio-616", "studio-711", "studio-909",
  "studio-1210", "studio-1211", "studio-1212", "studio-1213",
]);

export function isPublicProperty(property: Property): boolean {
  return property.destinationSlug !== "jaipur" || (property.propertyType === "Studio" && ASHADEEP_JAIPUR_STUDIOS.has(property.slug));
}

export const publicProperties = properties.filter(isPublicProperty);
