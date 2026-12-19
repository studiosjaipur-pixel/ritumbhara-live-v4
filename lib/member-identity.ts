// Member wallet identity: the booking email, normalised. Pure helpers so the
// earn, claim and redeem paths all derive the same id from the same address.

import { createHash } from "crypto";

export function normaliseEmail(raw: string): string {
  const email = String(raw || "").trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(email)) return "";
  return email;
}

export function memberIdForEmail(email: string): string {
  return createHash("sha256").update("ritumbhara-member-email:" + email).digest("hex").slice(0, 32);
}
