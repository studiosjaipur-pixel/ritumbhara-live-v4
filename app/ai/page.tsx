import React from "react";
import Link from "next/link";
import { socialMetadata } from "@/lib/seo";
import { breadcrumbSchema, faqSchema, pageSchema } from "@/lib/schema";
import type { Faq } from "@/lib/schema";
import JsonLd from "@/components/JsonLd";
import AiFeatureTabs from "@/components/AiFeatureTabs";
import Reveal from "@/components/Reveal";
import HeroChat from "@/components/HeroChat";
import DemoVideo from "@/components/DemoVideo";
import AiStickyBar from "@/components/AiStickyBar";
import AiEarlyAccessForm from "@/components/AiEarlyAccessForm";

const title = "Ritumbhara AI: Operations Platform for Short-Term Rental Hosts";
const description = "Our WhatsApp assistant already answers guests at our own stays. We are building the full platform for Indian short-term rental hosts. Join the early access list.";

export const metadata = {
  title,
  description,
  alternates: { canonical: "/ai" },
  ...socialMetadata("/ai", title + " | Ritumbhara", description),
};

const stats = [
  { value: "Guest AI", label: "designed for guest messaging and team escalation" },
  { value: "3", label: "destinations where we host: Jaipur, Sariska, Alwar" },
  { value: "Hindi + English", label: "languages the staff agent is designed to understand, Hinglish included" },
  { value: "₹499", label: "per unit per month to start" },
];

const audiences = [
  { icon: "💬", name: "Guest messaging", text: "WhatsApp replies in seconds, day and night." },
  { icon: "📥", name: "One inbox", text: "Airbnb, Booking.com and Agoda chats together." },
  { icon: "🧹", name: "Housekeeping", text: "Tasks, photo proof and clean-room status." },
  { icon: "🎫", name: "Tickets", text: "Every issue tracked against a clear deadline." },
  { icon: "📊", name: "Live dashboard", text: "Occupancy, tasks and response times at a glance." },
  { icon: "🏠", name: "Owner view", text: "Simple updates for the people who own the units." },
];

const steps = [
  {
    eyebrow: "Guests",
    heading: "Answer every guest, on the channel they use",
    body: "Our WhatsApp assistant already answers guests at our own stays. For other hosts, the concierge is designed to reply on WhatsApp and the booking apps about check-in, Wi-Fi, directions and house rules, and to pass anything it cannot settle to your team with the full chat attached.",
    chat: [
      ["guest", "What time is check-in? Can we come early?"],
      ["ai", "Check-in is from 1 pm. I'll ask the team about an early arrival and confirm shortly."],
    ],
  },
  {
    eyebrow: "Staff",
    heading: "Give your team an agent that speaks their language",
    body: "Caretakers and housekeepers will be able to send updates in Hindi or Hinglish. The agent is designed to turn them into tasks and tickets, so nothing lives only in a WhatsApp group.",
    chat: [
      ["staff", "Room 3 mein AC kharab hai"],
      ["ai", "Ticket created: AC repair, Room 3. Assigned to maintenance, due today 6 pm."],
    ],
  },
  {
    eyebrow: "You",
    heading: "See every property without being on site",
    body: "One dashboard is planned to show what is clean, what is broken and what is overdue. Housekeeping photos will show the work was done, so you spend less time chasing.",
    chat: [
      ["ai", "Today: 4 check-ins, 3 rooms ready, 1 ticket overdue (geyser, Unit 7)."],
    ],
  },
];

const whoFor = [
  { name: "Self-managing hosts", text: "You handle a few units yourself and want your nights and weekends back." },
  { name: "Growing operators", text: "You are scaling past 10 units and messages, tasks and staff are getting hard to track. This is who we are building it for." },
  { name: "Managed by Ritumbhara", text: "Prefer to hand over operations? Our FOCO model keeps the asset yours while our team runs it." },
];

const tabs = [
  { id: "channels", label: "Channels", headline: "Every booking channel in one place", points: ["Airbnb, Booking.com and Agoda connect through your property management system", "Guest messages from all channels land in one inbox", "Your team reads and replies from a single screen", "WhatsApp handled alongside the booking apps"] },
  { id: "guests", label: "Guest experience", headline: "Fast, consistent answers for every guest", points: ["AI concierge answers common questions at any hour", "Replies follow your house rules and property details", "Hard questions are handed to your team with context", "Guests get the same standard at every property"] },
  { id: "operations", label: "Operations", headline: "Work gets assigned, done and checked", points: ["Staff updates in Hindi or Hinglish become tasks", "Tickets carry owners and deadlines (SLAs)", "Housekeeping photo proof on completion", "Overdue items surface before guests notice"] },
  { id: "visibility", label: "Visibility", headline: "Know what is happening at every unit", points: ["Live dashboard for tasks, tickets and response times", "Room readiness before each check-in", "A clear record of who did what and when", "Easier owner reporting"] },
];

const agents = [
  { name: "Guest concierge", text: "Replies to guests on WhatsApp with property-specific answers." },
  { name: "Unified OTA inbox", text: "Brings Airbnb, Booking.com and Agoda messages into one thread view." },
  { name: "Staff agent", text: "Understands Hindi and Hinglish and files tasks from plain messages." },
  { name: "SLA ticketing", text: "Tracks every issue with an owner and a deadline." },
  { name: "Housekeeping proof", text: "Collects photos at job completion so you can verify the work." },
  { name: "Live dashboard", text: "Shows tasks, tickets and readiness across all your units." },
];

const pillars = [
  { name: "Guided onboarding", text: "We help connect your listings, load your house rules and set up your team before you go live." },
  { name: "Support on WhatsApp", text: "Reach our team in the app you already use all day." },
  { name: "Playbooks from our own stays", text: "Checklists, message templates and SLAs we use ourselves, shared with you." },
];

const channels = ["Airbnb", "Booking.com", "Agoda", "MakeMyTrip", "Expedia", "WhatsApp", "Instagram", "Email", "IntelliStay"];

const plans = [
  { name: "Software", price: "₹499", unit: "per unit / month", points: ["Guest concierge and unified inbox", "Hindi and Hinglish staff agent", "SLA tickets and housekeeping proof", "Live dashboard", "AI add-ons priced separately"], cta: "Get early access", featured: false },
  { name: "Managed by Ritumbhara", price: "Revenue share", unit: "up to 30% of booking revenue", points: ["You keep the asset, we run it (FOCO model)", "Our team, our standard", "Pricing, guest care and housekeeping handled", "Available in Jaipur, Sariska and Alwar"], cta: "Talk to us", featured: true },
];

const results = [
  { value: "12 months", label: "Airbnb Superhost status across our stays" },
  { value: "Live on WhatsApp", label: "our AI assistant answers guests at our own stays; the full platform for other hosts is in development" },
  { value: "Managed stays", label: "asset-owner partnerships are separate from software subscriptions" },
];

const faqs: Faq[] = [
  { question: "What is Ritumbhara AI?", answer: "An operations platform we are building for short-term rental hosts in India. It is designed to handle guest messages, staff tasks, tickets and housekeeping checks in one system." },
  { question: "Is the AI concierge live today?", answer: "Yes, at our own stays. Our WhatsApp assistant already answers our guests. The platform for other hosts is still in development, so the chats, screens and product tour on this page are mockups that show how it is designed to work. The guest request video was filmed on a test copy with simulated messages. Join the early access list and we will contact you as it opens to other hosts." },
  { question: "How much does it cost?", answer: "SaaS plans start at ₹499 per unit per month. AI add-ons are priced separately. Contact us for a quote for your portfolio." },
  { question: "Does it work with my existing setup?", answer: "It is designed to run on top of the IntelliStay property management system, which connects to Airbnb, Booking.com and Agoda. Tell us what you use today and we will confirm the fit." },
  { question: "Is it only for large portfolios?", answer: "It is being built for hosts scaling beyond 10 units, though smaller hosts are welcome to ask." },
  { question: "Can Ritumbhara manage my property instead?", answer: "Yes. Under our FOCO model you keep the asset and we operate it." },
];

const btn = "inline-flex items-center justify-center min-h-[52px] px-7 bg-burgundy text-ivory font-semibold rounded-full shadow-[0_10px_30px_-10px_rgba(151,24,60,0.6)] hover-fine:bg-burgundy-deep hover-fine:-translate-y-0.5 active:scale-[0.97] transition-[background-color,transform,box-shadow] duration-200";
const btnGhost = "inline-flex items-center justify-center min-h-[52px] px-7 border border-burgundy/40 text-burgundy font-semibold rounded-full hover-fine:bg-burgundy hover-fine:text-ivory active:scale-[0.97] transition-[background-color,color,transform] duration-200";
const eyebrow = "inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] uppercase text-burgundy bg-burgundy/10 rounded-full px-3 py-1.5 mb-4";

export default function AiPage() {
  return (
    <main>
      <div className="h-20" aria-hidden />
      <AiStickyBar logo={<img src="/brand/ritumbhara-logo-red.png" alt="Ritumbhara" width={720} height={131} className="hidden sm:block h-5 w-auto" />} />
      <JsonLd data={pageSchema("WebPage", title, "/ai", description)} />
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Ritumbhara AI", path: "/ai" }])} />
      <JsonLd data={faqSchema(faqs)} />

      <section className="ai-mesh pt-14 lg:pt-20 pb-16 lg:pb-28">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 grid lg:grid-cols-[1.1fr_0.9fr] gap-12 items-center">
          <div>
            <p className={eyebrow}><span aria-hidden className="w-1.5 h-1.5 rounded-full bg-burgundy" />Ritumbhara AI · Live at our own stays · Early access for hosts</p>
            <h1 className="text-[2.5rem] sm:text-[3.2rem] lg:text-[4.2rem] text-charcoal mb-6">
              Run more rentals with <span className="ai-grad">less chasing</span>
            </h1>
            <p className="text-lg text-charcoal-soft leading-relaxed max-w-xl mb-8">
              Our WhatsApp assistant already answers guests at our own stays. Now we are building the full AI operations platform for Indian short-term rental hosts, to bring guest chats, staff tasks and housekeeping checks into one place.
            </p>
            <div className="flex flex-wrap gap-4 mb-8">
              <Link href="/contact" className={btn}>Get early access</Link>
              <a href="#how-it-works" className={btnGhost}>See how it works</a>
            </div>
            <p className="text-sm text-charcoal-muted">Designed to work with Airbnb, Booking.com, Agoda and WhatsApp. The screens and chats on this page are mockups.</p>
            <p className="text-sm text-charcoal-muted mt-2">A separate product from the Ritumbhara team. Looking for a place to stay? <Link href="/destinations" className="underline underline-offset-2">Browse our stays</Link>.</p>
          </div>
          <HeroChat />
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 lg:px-10 pt-4 pb-16 lg:pb-20">
        <Reveal>
          <p className={eyebrow}>Product mockup</p>
          <h2 className="text-[2rem] lg:text-[2.7rem] text-charcoal mb-3">See how Ritumbhara OS is designed to work</h2>
          <p className="text-[16px] text-charcoal-soft max-w-2xl mb-8">A mockup tour, from the unified inbox and the AI agent to bookings, operations, leads, memberships, inventory, analytics and SEO. The guest names, messages and figures shown are samples.</p>
          <DemoVideo
            src="/ritumbhara-os-demo.mp4"
            poster="/ritumbhara-os-demo-poster.jpg"
            label="Play the Ritumbhara OS mockup video"
            alt="Ritumbhara OS mockup: unified inbox, AI agent, bookings, operations, leads, memberships, analytics and more"
          />
        </Reveal>
        <Reveal>
          <h2 className="text-[1.8rem] lg:text-[2.2rem] text-charcoal mt-14 lg:mt-20 mb-3">One guest request, from start to finish</h2>
          <p className="text-[16px] text-charcoal-soft max-w-2xl mb-8">A guest reports an AC problem. A ticket is created and assigned, staff send a photo when the work is done, and the guest confirms it is fixed. Filmed on a test copy of Ritumbhara OS with made-up data, simulated WhatsApp messages and a scripted AI reply.</p>
          <DemoVideo
            src="/ritumbhara-os-guest-request.mp4"
            poster="/ritumbhara-os-guest-request-poster.jpg"
            label="Play the guest request demo video"
            alt="Ritumbhara OS test copy: a closed maintenance ticket with the staff photo, beside the guest's phone where the guest has replied yes"
          />
        </Reveal>
      </section>

      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-20">
        <p className={eyebrow}>What do you need help with?</p>
        <h2 className="text-[2rem] lg:text-[2.7rem] text-charcoal mb-3">Pick the part of hosting that eats your time</h2>
        <p className="text-[16px] text-charcoal-soft max-w-2xl mb-8">This is what we are building for each one.</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {audiences.map((a, i) => (
            <Reveal key={a.name} delay={i * 70}>
            <div className="border border-line rounded-3xl p-6 bg-ivory h-full hover-fine:-translate-y-1 hover-fine:shadow-[0_12px_30px_-16px_rgba(38,34,31,0.35)] hover-fine:border-burgundy/40 transition-[transform,box-shadow,border-color] duration-300">
              <div aria-hidden className="text-2xl mb-3">{a.icon}</div>
              <h3 className="text-[1.25rem] text-charcoal mb-1">{a.name}</h3>
              <p className="text-[15px] text-charcoal-soft">{a.text}</p>
            </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="px-4 lg:px-10"><div className="bg-charcoal text-ivory py-14 lg:py-16 rounded-3xl max-w-7xl mx-auto">
        <div className="px-6 lg:px-12">
          <h2 className="text-[1.8rem] lg:text-[2.2rem] mb-10">Designed by hosts who run their own properties</h2>
          <dl className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((s, i) => (
              <Reveal key={s.label} delay={i * 90}>
              <div>
                <dt className="text-[2.3rem] font-bold leading-none text-gold mb-2">{s.value}</dt>
                <dd className="text-sm text-ivory/70 leading-relaxed">{s.label}</dd>
              </div>
              </Reveal>
            ))}
          </dl>
        </div>
      </div></section>

      <section id="how-it-works" className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-24 space-y-16 lg:space-y-24">
        {steps.map((s, i) => (
          <Reveal key={s.heading}><div className={"grid lg:grid-cols-2 gap-10 lg:gap-16 items-center " + (i % 2 ? "lg:[&>div:first-child]:order-2" : "")}>
            <div aria-hidden className="bg-sand/70 rounded-2xl p-6 space-y-3">
              {s.chat.map((m, j) => (
                <div key={j} className={"max-w-[85%] rounded-2xl px-4 py-3 text-sm " + (m[0] === "ai" ? "ml-auto bg-burgundy text-ivory" : "bg-ivory text-charcoal")}>{m[1]}</div>
              ))}
              <p className="text-xs text-charcoal-muted pt-1">Mockup with sample messages</p>
            </div>
            <div>
              <p className={eyebrow}>{s.eyebrow}</p>
              <h2 className="text-[1.9rem] lg:text-[2.4rem] leading-tight text-charcoal mb-4">{s.heading}</h2>
              <p className="text-[16px] text-charcoal-soft leading-relaxed mb-5">{s.body}</p>
              <Link href="/contact" className="text-sm font-semibold text-burgundy underline decoration-burgundy/30 underline-offset-4 hover-fine:decoration-burgundy">Talk to us →</Link>
            </div>
          </div></Reveal>
        ))}
      </section>

      <section className="bg-sand/60 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <p className={eyebrow}>Who it is for</p>
          <h2 className="text-[2rem] lg:text-[2.7rem] text-charcoal mb-8">From a few units to a growing portfolio</h2>
          <div className="grid md:grid-cols-3 gap-5">
            {whoFor.map((w, i) => (
              <Reveal key={w.name} delay={i * 100}>
              <div className="bg-ivory rounded-3xl p-7 border border-line h-full hover-fine:-translate-y-1 hover-fine:shadow-[0_12px_30px_-16px_rgba(38,34,31,0.35)] transition-[transform,box-shadow] duration-300">
                <h3 className="text-[1.35rem] text-charcoal mb-2">{w.name}</h3>
                <p className="text-[15px] text-charcoal-soft leading-relaxed">{w.text}</p>
              </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-24 scroll-mt-32">
        <p className={eyebrow}>Everything in one platform</p>
        <h2 className="text-[2rem] lg:text-[2.7rem] text-charcoal mb-8">Explore what it is designed to cover</h2>
        <AiFeatureTabs tabs={tabs} />
      </section>

      <section id="agents" className="max-w-7xl mx-auto px-6 lg:px-10 pb-16 lg:pb-24 scroll-mt-32">
        <p className={eyebrow}>The agents</p>
        <h2 className="text-[2rem] lg:text-[2.7rem] text-charcoal mb-3">Six agents, designed as one system</h2>
        <p className="text-[16px] text-charcoal-soft max-w-2xl mb-8">The guest concierge already answers guests on WhatsApp at our own stays. The other agents, and access for other hosts, are in development. This is what each one is designed to do.</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-6 gap-4 lg:gap-5">
          {agents.map((a, i) => {
            const span = ["lg:col-span-4", "lg:col-span-2", "lg:col-span-2", "lg:col-span-2", "lg:col-span-2", "lg:col-span-6"][i];
            const dark = i === 0;
            return (
              <Reveal key={a.name} delay={i * 70} className={span + (i === 5 ? " sm:col-span-2" : "")}>
                <div className={"h-full rounded-3xl p-7 lg:p-8 border transition-[transform,box-shadow] duration-300 hover-fine:-translate-y-1 hover-fine:shadow-[0_18px_40px_-20px_rgba(38,34,31,0.45)] " + (dark ? "bg-charcoal text-ivory border-charcoal" : "bg-ivory border-line")}>
                  <span aria-hidden className={"inline-flex w-10 h-10 rounded-full items-center justify-center text-sm font-bold mb-5 " + (dark ? "bg-gold text-charcoal" : "bg-burgundy/10 text-burgundy")}>{i + 1}</span>
                  <h3 className={(dark ? "text-[1.6rem] lg:text-[2rem]" : "text-[1.25rem]") + " mb-2"}>{a.name}</h3>
                  <p className={"leading-relaxed " + (dark ? "text-ivory/75 text-[16px] max-w-md" : "text-[15px] text-charcoal-soft")}>{a.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 lg:px-10 pb-16 lg:pb-24">
        <Reveal>
          <p className={eyebrow}>Where it comes from</p>
          <h2 className="text-[2rem] lg:text-[2.7rem] text-charcoal mb-3">Shaped by running our own stays</h2>
          <p className="text-[16px] text-charcoal-soft max-w-2xl mb-8">We host guests at our own properties in Jaipur, Sariska and Alwar. Ritumbhara AI is designed around the problems we deal with there.</p>
        </Reveal>
        <div className="grid sm:grid-cols-3 gap-4 lg:gap-5">
          {results.map((r, i) => (
            <Reveal key={r.label} delay={i * 90}>
              <div className="h-full rounded-3xl bg-sand/70 p-7 lg:p-8">
                <p className="ai-grad text-[2.4rem] lg:text-[3rem] font-bold leading-none mb-3">{r.value}</p>
                <p className="text-[15px] text-charcoal-soft">{r.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-sand/60 py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <Reveal>
            <p className={eyebrow}>Support</p>
            <h2 className="text-[2rem] lg:text-[2.7rem] text-charcoal mb-8">Help from people who host too</h2>
          </Reveal>
          <div className="grid md:grid-cols-3 gap-5">
            {pillars.map((p, i) => (
              <Reveal key={p.name} delay={i * 100}>
                <div className="h-full rounded-3xl bg-ivory border border-line p-7">
                  <h3 className="text-[1.25rem] text-charcoal mb-2">{p.name}</h3>
                  <p className="text-[15px] text-charcoal-soft leading-relaxed">{p.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-20 overflow-hidden">
        <Reveal>
          <p className={eyebrow}>Planned connections</p>
          <h2 className="text-[2rem] lg:text-[2.7rem] text-charcoal mb-3">Your channels, one inbox</h2>
          <p className="text-[16px] text-charcoal-soft max-w-3xl mb-8">Designed to run on top of the IntelliStay property management system, which links your booking-site listings, and to reach guests and staff on WhatsApp.</p>
        </Reveal>
        <div className="ai-marquee-wrap relative" aria-label="Planned channels">
          <div className="flex w-max ai-marquee gap-3">
            {[...channels, ...channels].map((c, i) => (
              <span key={c + i} aria-hidden={i >= channels.length} className="px-6 py-3 rounded-full border border-line bg-ivory text-[14px] font-semibold text-charcoal whitespace-nowrap">{c}</span>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="max-w-7xl mx-auto px-6 lg:px-10 pb-16 lg:pb-24 scroll-mt-32">
        <Reveal>
          <p className={eyebrow}>Pricing</p>
          <h2 className="text-[2rem] lg:text-[2.7rem] text-charcoal mb-3">Simple, per unit</h2>
          <p className="text-[16px] text-charcoal-soft max-w-2xl mb-8">The software for other hosts is in development. Join the early access list and we will contact you as it opens.</p>
        </Reveal>
        <div className="grid md:grid-cols-2 gap-5 lg:gap-6">
          {plans.map((pl, i) => (
            <Reveal key={pl.name} delay={i * 100}>
              <div className={"h-full rounded-3xl p-8 lg:p-10 border " + (pl.featured ? "bg-charcoal text-ivory border-charcoal" : "bg-ivory border-line")}>
                <h3 className="text-[1.3rem] mb-5">{pl.name}</h3>
                <p className={"text-[2.4rem] lg:text-[3rem] font-bold leading-none mb-1 " + (pl.featured ? "text-gold" : "ai-grad")}>{pl.price}</p>
                <p className={"text-sm mb-6 " + (pl.featured ? "text-ivory/70" : "text-charcoal-muted")}>{pl.unit}</p>
                <ul className="space-y-3 mb-8">
                  {pl.points.map((pt) => (
                    <li key={pt} className="flex gap-3 text-[15px]"><span aria-hidden className={pl.featured ? "text-gold" : "text-burgundy"}>✓</span><span className={pl.featured ? "text-ivory/85" : "text-charcoal-soft"}>{pt}</span></li>
                  ))}
                </ul>
                <Link href={pl.featured ? "/contact" : "#early-access"} className={pl.featured ? "inline-flex items-center justify-center min-h-[52px] px-7 rounded-full bg-ivory text-charcoal font-semibold hover-fine:bg-sand active:scale-[0.97] transition-[background-color,transform] duration-200" : btn}>{pl.cta}</Link>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="faq" className="max-w-4xl mx-auto px-6 lg:px-10 pb-16 lg:pb-24 scroll-mt-32">
        <Reveal>
          <p className={eyebrow}>FAQ</p>
          <h2 className="text-[2rem] lg:text-[2.7rem] text-charcoal mb-8">Questions about Ritumbhara AI</h2>
        </Reveal>
        <div className="divide-y divide-line border-y border-line">
          {faqs.map((f) => (
            <details key={f.question} className="group py-5">
              <summary className="flex items-center justify-between gap-6 cursor-pointer min-h-[44px]">
                <h3 className="text-[1.05rem] lg:text-[1.15rem] text-charcoal">{f.question}</h3>
                <span aria-hidden className="ai-chev text-2xl text-burgundy transition-transform duration-300">+</span>
              </summary>
              <p className="text-[15px] text-charcoal-soft leading-relaxed mt-3 max-w-3xl">{f.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-16 lg:py-20">
        <div id="early-access" className="bg-burgundy text-ivory rounded-3xl px-6 py-12 sm:px-14 scroll-mt-32">
          <div className="w-full">
            <h2 className="text-[1.9rem] lg:text-[2.4rem] leading-tight mb-2">Ready to spend less time on the phone?</h2>
            <p className="text-ivory/80 mb-6">Tell us about your units and we will contact you as early access opens.</p>
            <AiEarlyAccessForm />
          </div>
        </div>
      </section>
    </main>
  );
}
