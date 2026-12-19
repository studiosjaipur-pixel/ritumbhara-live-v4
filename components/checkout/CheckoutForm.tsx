"use client";
import { measureBooking } from "@/components/AdMeasurement";
import { useMemo, useState } from "react";
import { ACCEPT, ID_TYPES, IdType, MAX_FILE_BYTES, uploadGuestFile } from "@/lib/guest-ids";

interface Props {
  stay: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  totalStr: string;
  total: number;
  policy: string;
  membersReady: boolean;
  memberPoints: number | null;
}

interface GuestForm {
  name: string;
  idType: IdType | "";
  idRef: string;
  front: File | null;
  back: File | null;
}

function newId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return "xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx".replace(/x/g, function () { return Math.floor(Math.random() * 16).toString(16); });
}

function ext(f: File): string {
  const m = /\.([a-z0-9]{2,5})$/i.exec(f.name);
  if (m) return m[1].toLowerCase();
  return f.type === "application/pdf" ? "pdf" : "jpg";
}

// Collects guest details and an ID for every guest, uploads the IDs privately, asks our server for a signed
// PayU form, then sends the guest to PayU.
export default function CheckoutForm(props: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [guests, setGuests] = useState<GuestForm[]>(function () {
    return Array.from({ length: props.adults }, function () { return { name: "", idType: "", idRef: "", front: null, back: null }; });
  });
  const [agree, setAgree] = useState(false);
  const maxRedeem = props.memberPoints === null ? 0 : Math.max(0, Math.min(props.memberPoints, Math.floor(props.total) - 1));
  const [redeem, setRedeem] = useState(0);
  const payable = Math.max(1, props.total - redeem);
  const [idConsent, setIdConsent] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const checkoutId = useMemo(newId, []);

  function setGuest(i: number, patch: Partial<GuestForm>) {
    setGuests(function (prev) { return prev.map(function (g, j) { return j === i ? { ...g, ...patch } : g; }); });
  }

  function pickFile(i: number, side: "front" | "back", f: File | null) {
    setError("");
    if (f && f.size > MAX_FILE_BYTES) {
      setError("Guest " + (i + 1) + ": that file is over 6 MB. Please take a smaller photo.");
      return;
    }
    setGuest(i, side === "front" ? { front: f } : { back: f });
  }

  function localCheck(): string {
    for (let i = 0; i < guests.length; i++) {
      const g = guests[i];
      const n = "Guest " + (i + 1);
      const gName = i === 0 && !g.name.trim() ? name : g.name;
      if (gName.trim().length < 2) return n + ": please enter the full name as on the ID.";
      if (!g.idType) return n + ": please choose the ID type.";
      if (g.idType === "aadhaar" && !/^\d{4}$/.test(g.idRef.trim())) return n + ": enter only the last 4 digits of the Aadhaar number.";
      if (g.idType !== "aadhaar" && g.idRef.replace(/[^A-Za-z0-9]/g, "").length < 4) return n + ": please enter the ID number.";
      if (!g.front) return n + ": please upload a photo of the ID (front).";
    }
    if (!agree) return "Please accept the Terms of Stay and cancellation policy.";
    if (!idConsent) return "Please confirm the ID details and consent to ID verification.";
    return "";
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const problem = localCheck();
    if (problem) { setError(problem); return; }
    try {
      setBusy("Uploading IDs securely…");
      const payload = [];
      for (let i = 0; i < guests.length; i++) {
        const g = guests[i];
        const base = "web/" + checkoutId + "/guest" + (i + 1);
        const front = await uploadGuestFile(base + "-front." + ext(g.front as File), g.front as File, (g.front as File).type || "image/jpeg");
        const back = g.back ? await uploadGuestFile(base + "-back." + ext(g.back), g.back, g.back.type || "image/jpeg") : "";
        payload.push({ name: i === 0 && !g.name.trim() ? name : g.name, idType: g.idType, idRef: g.idRef, front: front, back: back });
      }
      setBusy("Taking you to secure payment…");
      const res = await fetch("/api/payu/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stay: props.stay, checkIn: props.checkIn, checkOut: props.checkOut, adults: props.adults, name: name, email: email, phone: phone, agree: agree, idConsent: idConsent, checkoutId: checkoutId, guests: payload, redeemPoints: redeem }),
      });
      const j = await res.json();
      if (!res.ok || !j.action) throw new Error(j.error || "Something went wrong. Please try again.");
      const f = document.createElement("form");
      f.method = "POST";
      f.action = j.action;
      Object.keys(j.fields).forEach(function (k) {
        const inp = document.createElement("input");
        inp.type = "hidden";
        inp.name = k;
        inp.value = j.fields[k];
        f.appendChild(inp);
      });
      document.body.appendChild(f);
      measureBooking(props.stay, "lead_created", checkoutId);
      f.submit();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      setError(msg.indexOf("upload") === 0 ? "We couldn't upload an ID. Check your connection and try again, or use a JPG/PNG photo." : msg || "Something went wrong. Please try again.");
      setBusy("");
    }
  }

  const input = "w-full rounded-lg border border-charcoal/20 bg-white px-4 py-3 text-base text-charcoal focus:outline-none focus:ring-2 focus:ring-burgundy/40";
  const fileBtn = "block w-full text-sm text-charcoal-soft file:mr-3 file:rounded-full file:border-0 file:bg-sand file:px-4 file:py-2 file:text-sm file:font-semibold file:text-charcoal";
  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate data-checkout-form="native" data-book-property={props.stay}>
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

      {props.membersReady ? (
        <div className="rounded-xl border border-charcoal/10 bg-ivory/60 p-4">
          {props.memberPoints === null ? (
            <p className="text-sm text-charcoal-soft">Member points: earn 10% back on this booking with this email. <a href="/member" target="_blank" rel="noopener" className="underline font-semibold text-burgundy">Log in</a> with the same email before paying to use points you already have.</p>
          ) : maxRedeem > 0 ? (
            <div>
              <label htmlFor="co-redeem" className="block text-sm font-medium text-charcoal mb-1">Use member points (you have {props.memberPoints.toLocaleString("en-IN")} pts)</label>
              <input id="co-redeem" type="number" min={0} max={maxRedeem} step={1} className={input} value={redeem} onChange={function (e) { setRedeem(Math.max(0, Math.min(maxRedeem, Math.floor(Number(e.target.value) || 0)))); }} />
              <p className="text-xs text-charcoal-soft mt-1">1 point = ₹1 off. Points are held when payment starts and used only if payment succeeds. You still earn 10% back on the amount you pay.</p>
            </div>
          ) : (
            <p className="text-sm text-charcoal-soft">Member points: you will earn {Math.floor(props.total * 0.1).toLocaleString("en-IN")} points from this booking.</p>
          )}
        </div>
      ) : null}

      <fieldset className="pt-4 border-t border-charcoal/10">
        <legend className="text-lg text-charcoal font-display mb-1">Guest IDs</legend>
        <p className="text-sm text-charcoal-soft mb-4">
          A valid government photo ID is required for every guest staying ({props.adults}). Foreign nationals: passport with a valid visa page. Please bring the same IDs at check-in.
        </p>
        <div className="space-y-5">
          {guests.map(function (g, i) {
            const pre = "co-g" + i;
            return (
              <div key={i} className="rounded-xl border border-charcoal/10 bg-ivory/60 p-4 space-y-3">
                <p className="text-sm font-semibold text-charcoal">{"Guest " + (i + 1) + (i === 0 ? " (you)" : "")}</p>
                <div>
                  <label htmlFor={pre + "-name"} className="block text-sm font-medium text-charcoal mb-1">Full name as on ID</label>
                  <input id={pre + "-name"} className={input} value={i === 0 && !g.name ? name : g.name} onChange={function (e) { setGuest(i, { name: e.target.value }); }} />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor={pre + "-type"} className="block text-sm font-medium text-charcoal mb-1">ID type</label>
                    <select id={pre + "-type"} className={input} value={g.idType} onChange={function (e) { setGuest(i, { idType: e.target.value as IdType, idRef: "" }); }}>
                      <option value="">Choose…</option>
                      {ID_TYPES.map(function (t) { return <option key={t.value} value={t.value}>{t.label}</option>; })}
                    </select>
                  </div>
                  <div>
                    <label htmlFor={pre + "-ref"} className="block text-sm font-medium text-charcoal mb-1">{g.idType === "aadhaar" ? "Last 4 digits of Aadhaar" : "ID number"}</label>
                    <input
                      id={pre + "-ref"}
                      className={input}
                      inputMode={g.idType === "aadhaar" ? "numeric" : "text"}
                      maxLength={g.idType === "aadhaar" ? 4 : 20}
                      placeholder={g.idType === "aadhaar" ? "e.g. 4821" : ""}
                      value={g.idRef}
                      onChange={function (e) { setGuest(i, { idRef: g.idType === "aadhaar" ? e.target.value.replace(/\D/g, "") : e.target.value }); }}
                    />
                  </div>
                </div>
                {g.idType === "aadhaar" ? <p className="text-xs text-charcoal-soft">We never ask for your full Aadhaar number. You can upload a masked Aadhaar (first 8 digits hidden) from the UIDAI site.</p> : null}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor={pre + "-front"} className="block text-sm font-medium text-charcoal mb-1">ID photo · front</label>
                    <input id={pre + "-front"} type="file" accept={ACCEPT} className={fileBtn} onChange={function (e) { pickFile(i, "front", e.target.files ? e.target.files[0] : null); }} />
                  </div>
                  <div>
                    <label htmlFor={pre + "-back"} className="block text-sm font-medium text-charcoal mb-1">ID photo · back <span className="font-normal text-charcoal-soft">(if it has one)</span></label>
                    <input id={pre + "-back"} type="file" accept={ACCEPT} className={fileBtn} onChange={function (e) { pickFile(i, "back", e.target.files ? e.target.files[0] : null); }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </fieldset>

      <label className="flex items-start gap-3 text-sm text-charcoal pt-2">
        <input type="checkbox" className="mt-1 h-4 w-4 shrink-0" checked={agree} onChange={function (e) { setAgree(e.target.checked); }} />
        <span>
          I have read and agree to the{" "}
          <a href="/terms-of-stay" target="_blank" rel="noopener" className="underline font-semibold text-burgundy">Terms of Stay</a>
          {" "}(house rules, damage and liability) and the cancellation policy: {props.policy}
        </span>
      </label>
      <label className="flex items-start gap-3 text-sm text-charcoal">
        <input type="checkbox" className="mt-1 h-4 w-4 shrink-0" checked={idConsent} onChange={function (e) { setIdConsent(e.target.checked); }} />
        <span>
          The ID details are genuine and belong to the guests staying. I consent to Ritumbhara using them to verify guests and to meet legal reporting duties, as set out in the{" "}
          <a href="/privacy-policy" target="_blank" rel="noopener" className="underline">Privacy Policy</a>.
        </span>
      </label>
      {error ? <p role="alert" className="text-sm text-burgundy font-medium">{error}</p> : null}
      <button type="submit" disabled={!!busy} data-book-cta="payu-pay" className="w-full rounded-full bg-burgundy px-6 py-4 text-base font-semibold text-white hover:bg-burgundy/90 disabled:opacity-70 disabled:cursor-wait">
        {busy || "Pay ₹" + payable.toLocaleString("en-IN") + " securely"}
      </button>
      <p className="text-xs text-center text-charcoal-soft">🔒 Payments are processed by PayU. We never see your card details. IDs are stored privately and seen only by our team.</p>
    </form>
  );
}
