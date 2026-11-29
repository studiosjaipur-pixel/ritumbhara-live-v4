"use client";
import { useState } from "react";

interface Props {
  stay: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  totalStr: string;
  policy: string;
}

// Collects guest details, asks our server for a signed PayU form, then sends the guest to PayU.
export default function CheckoutForm(props: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/payu/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stay: props.stay, checkIn: props.checkIn, checkOut: props.checkOut, adults: props.adults, name: name, email: email, phone: phone, agree: agree }),
      });
      const j = await res.json();
      if (!res.ok || !j.action) throw new Error(j.error || "Something went wrong. Please try again.");
      const f = document.createElement("form");
      f.method = "POST";
      f.action = j.action;
      Object.keys(j.fields).forEach(function (k) {
        const i = document.createElement("input");
        i.type = "hidden";
        i.name = k;
        i.value = j.fields[k];
        f.appendChild(i);
      });
      document.body.appendChild(f);
      f.submit();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setBusy(false);
    }
  }

  const input = "w-full rounded-lg border border-charcoal/20 bg-white px-4 py-3 text-base text-charcoal focus:outline-none focus:ring-2 focus:ring-burgundy/40";
  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div>
        <label htmlFor="co-name" className="block text-sm font-medium text-charcoal mb-1">Full name</label>
        <input id="co-name" className={input} autoComplete="name" required value={name} onChange={function (e) { setName(e.target.value); }} />
      </div>
      <div>
        <label htmlFor="co-email" className="block text-sm font-medium text-charcoal mb-1">Email</label>
        <input id="co-email" type="email" className={input} autoComplete="email" inputMode="email" required value={email} onChange={function (e) { setEmail(e.target.value); }} />
        <p className="text-xs text-charcoal-soft mt-1">Your booking confirmation goes here.</p>
      </div>
      <div>
        <label htmlFor="co-phone" className="block text-sm font-medium text-charcoal mb-1">Mobile (WhatsApp)</label>
        <input id="co-phone" type="tel" className={input} autoComplete="tel" inputMode="numeric" placeholder="10-digit number" required value={phone} onChange={function (e) { setPhone(e.target.value); }} />
        <p className="text-xs text-charcoal-soft mt-1">We share check-in details here.</p>
      </div>
      <label className="flex items-start gap-3 text-sm text-charcoal">
        <input type="checkbox" className="mt-1 h-4 w-4" checked={agree} onChange={function (e) { setAgree(e.target.checked); }} />
        <span>{"I agree to the house rules and policy: " + props.policy}</span>
      </label>
      {error ? <p role="alert" className="text-sm text-burgundy font-medium">{error}</p> : null}
      <button type="submit" disabled={busy} data-book-cta="payu-pay" className="w-full rounded-full bg-burgundy px-6 py-4 text-base font-semibold text-white hover:bg-burgundy/90 disabled:opacity-70 disabled:cursor-wait">
        {busy ? "Taking you to secure payment…" : "Pay ₹" + props.totalStr + " securely"}
      </button>
      <p className="text-xs text-center text-charcoal-soft">🔒 Payments are processed by PayU. We never see your card details.</p>
    </form>
  );
}
