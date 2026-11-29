export interface Testimonial {
      id: string;
      quote: string;
      guestLabel: string;
      location: string;
}

// Real, consented guest testimonials sourced from Ritumbhara's Google Business Profile reviews.
export const testimonials: Testimonial[] = [
    {
            id: "jaipur-1",
            quote: "Best place at really affordable prices and the staff is helpful and studio is really tidy.",
            guestLabel: "Kunal G.",
            location: "Jaipur",
    },
    {
            id: "alwar-1",
            quote: "Great to spend your weekends with family and friends.",
            guestLabel: "Akshay K.",
            location: "Alwar",
    },
    {
            id: "sariska-1",
            quote: "A wonderful experience, and I'd definitely recommend this place for a peaceful mountain getaway!",
            guestLabel: "Rekha G.",
            location: "Sariska",
    },
    ];

// Public Airbnb reviews of Ritumbhara stays, copied word for word from the host's Airbnb review page
// (first name and month only, as Airbnb shows them). Checked Nov 2026: 424 reviews since Nov 2020.
export const airbnbReviewStats = { count: 424, countLabel: "420+", since: "2020" };

export interface AirbnbReview {
      id: string;
      name: string;
      month: string;
      quote: string;
}

export const airbnbReviews: AirbnbReview[] = [
    { id: "sweta-2026-11", name: "Sweta", month: "November 2026", quote: "Had a wonderful stay! The place was clean, comfortable, and exactly as described. The ambience was lovely, and everything was well-maintained. The host was welcoming, responsive, and made sure we had a smooth and hassle-free experience." },
    { id: "ria-2026-11", name: "Ria", month: "November 2026", quote: "The local people are helpful and the place is neat n clean. Lift was a bonus. Quiet n good building with no loud neighbours. Security lock was the best feature for women travelling solo." },
    { id: "shreyansh-2026-11", name: "Shreyansh", month: "November 2026", quote: "The stay was great and matched the description perfectly. The space was thoughtfully designed, with an open layout, beautiful views, and plenty of natural light. The host was very responsive and quick to address any queries." },
    { id: "braj-2026-11", name: "Braj", month: "November 2026", quote: "Very good place and value for money, host is very responsive and helpful, it is the most reasonable and value for money place." },
    { id: "shubham-2026-11", name: "Shubham", month: "November 2026", quote: "I liked the smooth check in and checkout, no need to call anyone, and if needed, the solution was a text away." },
    { id: "prakhar-2026-11", name: "Prakhar", month: "November 2026", quote: "This was our 2nd stay at this property. We had a wonderful experience." },
];
