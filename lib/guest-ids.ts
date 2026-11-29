// Guest ID documents collected at checkout. Files go to the private "guest-ids" bucket in the Hospitality OS
// Supabase project. The key below is the project's public (publishable) key: with it the website can only ADD
// files under web/<checkoutId>/, never read, list, change or delete them (storage policy
// "website can upload guest ids"). Staff open them from the Supabase dashboard / Hospitality OS.

export const GUEST_ID_STORE = "https://yyovlnnbmbgjgzgklgpm.supabase.co/storage/v1/object/guest-ids/";
const PUBLIC_KEY = "sb_publishable_jppUf2I7zm8_y1wdW6TM1Q_Y2LZ9iY5";

export const ID_TYPES = [
  { value: "aadhaar", label: "Aadhaar card" },
  { value: "passport", label: "Passport" },
  { value: "driving_licence", label: "Driving licence" },
  { value: "voter_id", label: "Voter ID" },
  { value: "other", label: "Other government photo ID" },
] as const;
export type IdType = (typeof ID_TYPES)[number]["value"];

export const MAX_FILE_BYTES = 6 * 1024 * 1024;
export const ACCEPT = "image/jpeg,image/png,image/webp,image/heic,image/heif,application/pdf";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
export function isCheckoutId(v: unknown): v is string {
  return typeof v === "string" && UUID.test(v);
}

export interface GuestIdEntry {
  name: string;
  idType: IdType;
  // Aadhaar: last 4 digits only (we never keep a full Aadhaar number). Other IDs: the document number.
  idRef: string;
  front: string; // storage path
  back?: string;
}

function headers(type: string): Record<string, string> {
  return { apikey: PUBLIC_KEY, Authorization: "Bearer " + PUBLIC_KEY, "Content-Type": type, "x-upsert": "false" };
}

// Uploads one file to web/<checkoutId>/<name>. Returns the storage path.
export async function uploadGuestFile(path: string, body: Blob | string, type: string): Promise<string> {
  const res = await fetch(GUEST_ID_STORE + path, { method: "POST", headers: headers(type), body: body });
  if (!res.ok) throw new Error("upload " + res.status);
  return path;
}

// Checks what the browser sent. Returns the cleaned list or an error for the guest.
export function cleanGuests(raw: unknown, checkoutId: string, count: number): { ok: true; guests: GuestIdEntry[] } | { ok: false; error: string } {
  if (!Array.isArray(raw) || raw.length !== count) return { ok: false, error: "Please add ID details for all " + count + " guests." };
  const prefix = "web/" + checkoutId + "/";
  const out: GuestIdEntry[] = [];
  for (let i = 0; i < raw.length; i++) {
    const g = raw[i] || {};
    const n = "Guest " + (i + 1);
    const name = String(g.name || "").replace(/[<>"&|\r\n\t]/g, "").trim().slice(0, 60);
    const idType = String(g.idType || "") as IdType;
    let idRef = String(g.idRef || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 20);
    if (name.length < 2) return { ok: false, error: n + ": please enter the full name as on the ID." };
    if (!ID_TYPES.some(function (t) { return t.value === idType; })) return { ok: false, error: n + ": please choose the ID type." };
    if (idType === "aadhaar") {
      if (!/^\d{4}$/.test(idRef)) return { ok: false, error: n + ": enter only the last 4 digits of the Aadhaar number." };
    } else if (idRef.length < 4) {
      return { ok: false, error: n + ": please enter the ID number." };
    }
    const front = String(g.front || "");
    const back = g.back ? String(g.back) : "";
    const okPath = function (p: string) { return p.startsWith(prefix) && /^[a-z0-9._-]+$/i.test(p.slice(prefix.length)); };
    if (!okPath(front)) return { ok: false, error: n + ": please upload a photo of the ID." };
    if (back && !okPath(back)) return { ok: false, error: n + ": please upload the ID again." };
    if (idType === "aadhaar") idRef = "XXXX-XXXX-" + idRef;
    out.push({ name: name, idType: idType, idRef: idRef, front: front, back: back || undefined });
  }
  return { ok: true, guests: out };
}
