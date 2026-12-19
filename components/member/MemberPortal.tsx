"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface MemberState {
  ready: boolean;
  member: { name: string; emailMasked: string } | null;
  points?: { balance: number; reserved: number; available: number };
  history?: Array<{ earned?: number; redeemed?: number; paidAmount?: number; stay?: string; at?: string; type?: string }>;
}

export default function MemberPortal() {
  const [state, setState] = useState<MemberState | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(function () {
    fetch("/api/member", { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(setState)
      .catch(function () { setState({ ready: false, member: null }); });
  }, []);

  async function post(body: Record<string, string>) {
    const res = await fetch("/api/member", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const j = await res.json();
    if (!res.ok) throw new Error(j.error || "Something went wrong. Please try again.");
    return j;
  }

  async function requestCode(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(""); setNotice("");
    try {
      await post({ action: "request-otp", email: email });
      setSent(true);
      setNotice("We sent a 6 digit code to your email.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the code.");
    } finally { setBusy(false); }
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const j = await post({ action: "verify-otp", email: email, code: code, name: name });
      setState({ ready: true, member: j.member, points: j.points, history: j.history });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not log in.");
    } finally { setBusy(false); }
  }

  async function logout() {
    await post({ action: "logout" }).catch(function () { return null; });
    setState({ ready: true, member: null });
    setSent(false); setCode("");
  }

  const input = "w-full rounded-lg border border-charcoal/20 bg-white px-4 py-3 text-base text-charcoal focus:outline-none focus:ring-2 focus:ring-burgundy/40";

  if (!state) return <p className="text-charcoal-soft">Loading your member account…</p>;

  if (!state.ready) {
    return (
      <div className="rounded-2xl border border-charcoal/10 bg-white p-5 sm:p-6 space-y-3">
        <h2 className="text-2xl text-charcoal font-display">Member points are launching soon</h2>
        <p className="text-charcoal-soft">Soon every direct booking will earn points worth 10% of what you pay. 100 points will mean ₹100 off your next stay.</p>
        <Link href="/book" className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-burgundy px-5 py-3 text-center font-semibold text-white sm:w-auto sm:px-6">Book a stay</Link>
      </div>
    );
  }

  if (state.member) {
    const available = state.points ? state.points.available : 0;
    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-charcoal/10 bg-white p-5 sm:p-6">
          <p className="text-sm text-charcoal-soft">{"Welcome" + (state.member.name ? ", " + state.member.name : "") + " · " + state.member.emailMasked}</p>
          <p className="mt-3 break-words text-4xl text-charcoal font-display sm:text-5xl">{available.toLocaleString("en-IN")} pts</p>
          <p className="mt-2 text-charcoal-soft">{available > 0 ? "That is ₹" + available.toLocaleString("en-IN") + " off your next direct booking. You earn 10% back in points on every paid direct booking." : "Your dashboard is ready. No booking yet, so your balance starts at 0. Book direct and earn 10% back in points on what you pay."}</p>
          {state.points && state.points.reserved > 0 ? <p className="mt-2 text-sm text-charcoal-soft">{state.points.reserved + " points are reserved for a payment in progress."}</p> : null}
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href="/book" className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-burgundy px-5 py-3 text-center font-semibold text-white sm:px-6">Book and use points</Link>
            <button type="button" onClick={logout} className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-charcoal/20 px-5 py-3 text-center font-semibold text-charcoal sm:px-6">Log out</button>
          </div>
        </div>
        {state.history && state.history.length ? (
          <div className="rounded-2xl border border-charcoal/10 bg-white p-5 sm:p-6">
            <h2 className="text-xl text-charcoal font-display mb-4">Points history</h2>
            <ul className="divide-y divide-charcoal/10 text-sm">
              {state.history.map(function (h, i) {
                return (
                  <li key={i} className="py-3 flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4">
                    <span className="text-charcoal-soft">{h.type === "claimed" ? "Points claimed from an earlier booking" : "Direct booking" + (h.paidAmount ? " · ₹" + Number(h.paidAmount).toLocaleString("en-IN") + " paid" : "")}</span>
                    <span className="text-charcoal font-medium whitespace-nowrap">
                      {h.redeemed ? "-" + h.redeemed + " pts · " : ""}{h.earned ? "+" + h.earned + " pts" : ""}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : (
          <div className="rounded-2xl border border-charcoal/10 bg-white p-5 sm:p-6">
            <h2 className="text-xl text-charcoal font-display mb-2">Points history</h2>
            <p className="text-charcoal-soft">Nothing here yet. Your first direct booking will appear here with the points you earn.</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-charcoal/10 bg-white p-5 sm:p-6">
      <h2 className="text-2xl text-charcoal font-display mb-2">Log in with email</h2>
      <p className="text-charcoal-soft mb-5">No booking needed to join. Log in and your dashboard starts at 0 points. Use the same email address you book with, and earn 10% back in points on every paid direct booking. 1 point = ₹1 off your next stay.</p>
      {!sent ? (
        <form onSubmit={requestCode} className="space-y-4">
          <div>
            <label htmlFor="member-name" className="block text-sm font-medium text-charcoal mb-1">Your name</label>
            <input id="member-name" className={input} autoComplete="name" value={name} onChange={function (e) { setName(e.target.value); }} />
          </div>
          <div>
            <label htmlFor="member-email" className="block text-sm font-medium text-charcoal mb-1">Email address</label>
            <input id="member-email" type="email" className={input} autoComplete="email" inputMode="email" placeholder="you@example.com" required value={email} onChange={function (e) { setEmail(e.target.value); }} />
          </div>
          {error ? <p role="alert" className="text-sm text-burgundy font-medium">{error}</p> : null}
          <button type="submit" disabled={busy} className="min-h-[52px] w-full rounded-full bg-burgundy px-5 py-4 text-center font-semibold text-white disabled:opacity-70 sm:px-6">{busy ? "Sending code…" : "Send email code"}</button>
        </form>
      ) : (
        <form onSubmit={verify} className="space-y-4">
          {notice ? <p className="text-sm text-charcoal-soft">{notice}</p> : null}
          <div>
            <label htmlFor="member-code" className="block text-sm font-medium text-charcoal mb-1">6 digit code</label>
            <input id="member-code" className={input} autoComplete="one-time-code" inputMode="numeric" maxLength={6} required value={code} onChange={function (e) { setCode(e.target.value.replace(/\D/g, "")); }} />
          </div>
          {error ? <p role="alert" className="text-sm text-burgundy font-medium">{error}</p> : null}
          <button type="submit" disabled={busy} className="min-h-[52px] w-full rounded-full bg-burgundy px-5 py-4 text-center font-semibold text-white disabled:opacity-70 sm:px-6">{busy ? "Checking…" : "Log in and see my points"}</button>
          <button type="button" onClick={function () { setSent(false); setCode(""); setError(""); }} className="text-sm underline text-charcoal-soft">Use a different email</button>
        </form>
      )}
    </div>
  );
}
