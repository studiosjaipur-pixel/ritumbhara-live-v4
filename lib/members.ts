// Ritumbhara member points. SERVER ONLY.
//
// Identity is the guest booking email, verified by an email OTP. Points are
// earned against that same email, so proving control of the inbox is what
// claims them. A mobile number alone never claims or spends points.
// Points live in the existing Upstash Redis (server env only). Nothing here
// trusts the browser for a balance, a discount, or an earn amount.
//
// Env gate (all required, otherwise members are off and checkout is unchanged):
//   MEMBERS_ENABLED=true
//   MEMBER_SESSION_SECRET=<at least 32 random characters>
//   RESEND_API_KEY=<Resend API key>
//   MEMBER_EMAIL_FROM=Ritumbhara <members@ritumbhara.com> (verified domain)
//   UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN (already used by the WhatsApp bot)
//
// Rules: earn floor(10% of amount actually paid) points after verified PayU
// success. 1 point = Rs 1 off a future direct booking. Points are reserved
// atomically when payment starts, debited only on verified success, and
// released on verified failure or after the reservation expires.

if (typeof window !== "undefined") {
  throw new Error("lib/members is server-only and must not be imported in browser code.");
}

import { createHmac, randomBytes, randomInt, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { createUpstashClient, normalizeUpstashRestUrl, RedisClient } from "@/lib/whatsapp-bot/upstash";
import { memberEmailConfigMissing, sendMemberOtpEmail } from "@/lib/member-email";
import { memberIdForEmail, normaliseEmail } from "@/lib/member-identity";

export { memberIdForEmail, normaliseEmail };

export const MEMBER_COOKIE = "rb_member";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30;
const OTP_TTL_SECONDS = 600;
const RESERVATION_TTL_MS = 2 * 60 * 60 * 1000;

export interface Member {
  id: string; // sha256 of normalised email, never the raw address as a key suffix in logs
  emailMasked: string;
  name: string;
  createdAt: string;
}

function env(name: string): string {
  return (process.env[name] || "").trim();
}

// Names only, never values: safe for logs and the switch-on checklist.
export function membersConfigMissing(): string[] {
  const missing: string[] = [];
  if (env("MEMBERS_ENABLED") !== "true") missing.push("MEMBERS_ENABLED=true");
  if (env("MEMBER_SESSION_SECRET").length < 32) missing.push("MEMBER_SESSION_SECRET (32+ random characters)");
  if (!normalizeUpstashRestUrl(env("UPSTASH_REDIS_REST_URL"))) missing.push("UPSTASH_REDIS_REST_URL (https REST URL)");
  if (!env("UPSTASH_REDIS_REST_TOKEN")) missing.push("UPSTASH_REDIS_REST_TOKEN");
  for (const item of memberEmailConfigMissing()) missing.push(item);
  return missing;
}

export function membersReady(): boolean {
  return membersConfigMissing().length === 0;
}

function redis(): RedisClient {
  return createUpstashClient({
    url: env("UPSTASH_REDIS_REST_URL"),
    token: env("UPSTASH_REDIS_REST_TOKEN"),
    timeoutMs: 4000,
  });
}

function maskEmail(email: string): string {
  const at = email.indexOf("@");
  if (at < 1) return "";
  return email.slice(0, 1) + "***" + email.slice(at);
}

function hashSecret(value: string): string {
  return createHmac("sha256", env("MEMBER_SESSION_SECRET")).update(value).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const aa = Buffer.from(a);
  const bb = Buffer.from(b);
  return aa.length === bb.length && timingSafeEqual(aa, bb);
}

async function rateLimit(key: string, limit: number, windowSeconds: number): Promise<boolean> {
  const r = redis();
  const n = Number(await r.command(["INCR", key]));
  if (n === 1) await r.command(["EXPIRE", key, windowSeconds]);
  return n <= limit;
}

export async function requestOtp(rawEmail: string, ip: string): Promise<{ ok: boolean; error?: string }> {
  if (!membersReady()) return { ok: false, error: "Member login is not switched on yet." };
  const email = normaliseEmail(rawEmail);
  if (!email) return { ok: false, error: "Please enter a valid email address." };
  const id = memberIdForEmail(email);
  if (!(await rateLimit("member:otp:email:" + id, 3, 3600))) return { ok: false, error: "Too many codes requested. Please try again in an hour." };
  if (!(await rateLimit("member:otp:ip:" + hashSecret(ip).slice(0, 24), 10, 3600))) return { ok: false, error: "Too many codes requested. Please try again in an hour." };
  const code = String(randomInt(100000, 1000000));
  const r = redis();
  await r.command(["SET", "member:otp:" + id, JSON.stringify({ hash: hashSecret(email + ":" + code), attempts: 0 }), "EX", OTP_TTL_SECONDS]);
  const sent = await sendMemberOtpEmail({
    to: email,
    code: code,
    idempotencyKey: "member-otp-" + hashSecret(email + ":" + code).slice(0, 40),
  });
  if (!sent.ok) {
    console.error("[member] email OTP send failed", { status: sent.status || null, reason: sent.reason });
    await r.command(["DEL", "member:otp:" + id]).catch(function () { return null; });
    return { ok: false, error: "We could not send the email code. Please check the address and try again." };
  }
  return { ok: true };
}

export async function verifyOtp(rawEmail: string, code: string, name: string): Promise<{ ok: boolean; error?: string; member?: Member; session?: string }> {
  if (!membersReady()) return { ok: false, error: "Member login is not switched on yet." };
  const email = normaliseEmail(rawEmail);
  if (!email || !/^\d{6}$/.test(String(code || "").trim())) return { ok: false, error: "Please enter the 6 digit code." };
  const id = memberIdForEmail(email);
  const r = redis();
  const raw = await r.command(["GET", "member:otp:" + id]);
  if (!raw) return { ok: false, error: "That code has expired. Please request a new one." };
  let rec: { hash: string; attempts: number };
  try { rec = JSON.parse(String(raw)); } catch { return { ok: false, error: "That code has expired. Please request a new one." }; }
  if (rec.attempts >= 5) {
    await r.command(["DEL", "member:otp:" + id]);
    return { ok: false, error: "Too many tries. Please request a new code." };
  }
  if (!safeEqual(rec.hash, hashSecret(email + ":" + String(code).trim()))) {
    rec.attempts += 1;
    await r.command(["SET", "member:otp:" + id, JSON.stringify(rec), "KEEPTTL"]);
    return { ok: false, error: "That code does not match. Please try again." };
  }
  await r.command(["DEL", "member:otp:" + id]);

  const existingRaw = await r.command(["GET", "member:profile:" + id]);
  let member: Member;
  if (existingRaw) {
    member = JSON.parse(String(existingRaw)) as Member;
    const cleanName = String(name || "").replace(/[<>\"&|]/g, "").trim().slice(0, 60);
    if (cleanName && !member.name) {
      member.name = cleanName;
      await r.command(["SET", "member:profile:" + id, JSON.stringify(member)]);
    }
  } else {
    member = {
      id: id,
      emailMasked: maskEmail(email),
      name: String(name || "").replace(/[<>\"&|]/g, "").trim().slice(0, 60),
      createdAt: new Date().toISOString(),
    };
    await r.command(["SET", "member:profile:" + id, JSON.stringify(member)]);
  }
  await claimPendingPoints(id);
  const session = randomBytes(32).toString("base64url");
  await r.command(["SET", "member:session:" + hashSecret(session), id, "EX", SESSION_TTL_SECONDS]);
  return { ok: true, member: member, session: session };
}

export async function currentMember(): Promise<Member | null> {
  if (!membersReady()) return null;
  try {
    const jar = await cookies();
    const session = jar.get(MEMBER_COOKIE)?.value || "";
    if (!session) return null;
    const r = redis();
    const id = await r.command(["GET", "member:session:" + hashSecret(session)]);
    if (!id) return null;
    const raw = await r.command(["GET", "member:profile:" + String(id)]);
    return raw ? (JSON.parse(String(raw)) as Member) : null;
  } catch {
    return null;
  }
}

export async function logoutMember(): Promise<void> {
  if (!membersReady()) return;
  const jar = await cookies();
  const session = jar.get(MEMBER_COOKIE)?.value || "";
  if (session) await redis().command(["DEL", "member:session:" + hashSecret(session)]).catch(function () { return null; });
}

export function sessionCookie(session: string) {
  return {
    name: MEMBER_COOKIE,
    value: session,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

// Prunes expired reservations and returns available points. Runs in Lua so two
// checkouts can never spend the same points.
const AVAILABLE_LUA = `
local now = tonumber(ARGV[1])
local reserved = 0
local fields = redis.call('HGETALL', KEYS[2])
for i = 1, #fields, 2 do
  local rec = cjson.decode(fields[i+1])
  if rec.expiresAt <= now then
    redis.call('HDEL', KEYS[2], fields[i])
  else
    reserved = reserved + tonumber(rec.points)
  end
end
local balance = tonumber(redis.call('GET', KEYS[1]) or '0')
return {balance, reserved, math.max(0, balance - reserved)}
`;

export async function pointsSummary(memberId: string): Promise<{ balance: number; reserved: number; available: number }> {
  const out = (await redis().command([
    "EVAL", AVAILABLE_LUA, 2,
    "member:points:" + memberId,
    "member:reservations:" + memberId,
    Date.now(),
  ])) as number[];
  return { balance: Number(out[0] || 0), reserved: Number(out[1] || 0), available: Number(out[2] || 0) };
}

export async function pointsHistory(memberId: string): Promise<Array<Record<string, unknown>>> {
  const rows = (await redis().command(["LRANGE", "member:history:" + memberId, 0, 19])) as string[];
  return (rows || []).map(function (row) {
    try { return JSON.parse(row); } catch { return {}; }
  });
}

const RESERVE_LUA = `
local now = tonumber(ARGV[1])
local want = tonumber(ARGV[2])
local txn = ARGV[3]
local existing = redis.call('HGET', KEYS[2], txn)
if existing then
  local rec = cjson.decode(existing)
  if rec.expiresAt > now then return {1, tonumber(rec.points)} end
  redis.call('HDEL', KEYS[2], txn)
end
local reserved = 0
local fields = redis.call('HGETALL', KEYS[2])
for i = 1, #fields, 2 do
  local rec = cjson.decode(fields[i+1])
  if rec.expiresAt <= now then redis.call('HDEL', KEYS[2], fields[i])
  else reserved = reserved + tonumber(rec.points) end
end
local balance = tonumber(redis.call('GET', KEYS[1]) or '0')
if want <= 0 or balance - reserved < want then return {0, math.max(0, balance - reserved)} end
redis.call('HSET', KEYS[2], txn, cjson.encode({points = want, expiresAt = now + ${RESERVATION_TTL_MS}}))
return {1, want}
`;

export async function reservePoints(memberId: string, txnid: string, points: number): Promise<boolean> {
  if (!membersReady() || points <= 0) return false;
  const out = (await redis().command([
    "EVAL", RESERVE_LUA, 2,
    "member:points:" + memberId,
    "member:reservations:" + memberId,
    Date.now(), Math.floor(points), txnid,
  ])) as number[];
  return Number(out[0]) === 1;
}

const RELEASE_LUA = `
local existing = redis.call('HGET', KEYS[1], ARGV[1])
if existing then redis.call('HDEL', KEYS[1], ARGV[1]) return 1 end
return 0
`;

export async function releasePoints(memberId: string, txnid: string): Promise<void> {
  if (!memberId || !txnid) return;
  await redis().command(["EVAL", RELEASE_LUA, 1, "member:reservations:" + memberId, txnid]).catch(function () { return null; });
}

// Idempotent by txnid: a repeated PayU return can never earn or debit twice.
const FINALISE_LUA = `
if redis.call('EXISTS', KEYS[3]) == 1 then return {0, tonumber(redis.call('GET', KEYS[1]) or '0')} end
local redeem = tonumber(ARGV[1])
local earn = tonumber(ARGV[2])
if redeem > 0 then
  local existing = redis.call('HGET', KEYS[2], ARGV[3])
  if not existing then return {-1, tonumber(redis.call('GET', KEYS[1]) or '0')} end
  local rec = cjson.decode(existing)
  if tonumber(rec.points) ~= redeem then return {-1, tonumber(redis.call('GET', KEYS[1]) or '0')} end
  redis.call('HDEL', KEYS[2], ARGV[3])
  redis.call('DECRBY', KEYS[1], redeem)
end
if earn > 0 then redis.call('INCRBY', KEYS[1], earn) end
redis.call('SET', KEYS[3], ARGV[4])
redis.call('LPUSH', KEYS[4], ARGV[4])
redis.call('LTRIM', KEYS[4], 0, 99)
return {1, tonumber(redis.call('GET', KEYS[1]) or '0')}
`;

export async function finaliseBookingPoints(args: {
  memberId: string;
  txnid: string;
  paidAmount: number;
  redeemedPoints: number;
  stay: string;
}): Promise<{ ok: boolean; earned: number; balance?: number }> {
  const earned = Math.floor(Math.max(0, args.paidAmount) * 0.1);
  if (!membersReady() || !args.memberId) return { ok: false, earned: earned };
  const record = JSON.stringify({
    txnid: args.txnid,
    stay: args.stay,
    paidAmount: Math.round(args.paidAmount),
    redeemed: args.redeemedPoints,
    earned: earned,
    at: new Date().toISOString(),
  });
  const out = (await redis().command([
    "EVAL", FINALISE_LUA, 4,
    "member:points:" + args.memberId,
    "member:reservations:" + args.memberId,
    "member:txn:" + args.txnid,
    "member:history:" + args.memberId,
    args.redeemedPoints, earned, args.txnid, record,
  ])) as number[];
  return { ok: Number(out[0]) >= 0, earned: earned, balance: Number(out[1] || 0) };
}

// Guests who book before joining still earn: points wait against their
// booking email hash and are claimed only after that inbox passes OTP.
const PENDING_LUA = `
if redis.call('EXISTS', KEYS[2]) == 1 then return 0 end
local earn = tonumber(ARGV[1])
if earn > 0 then redis.call('INCRBY', KEYS[1], earn) end
redis.call('SET', KEYS[2], ARGV[2])
return earn
`;

export async function earnPendingPointsForMember(memberId: string, txnid: string, paidAmount: number, stay: string): Promise<number> {
  const earned = Math.floor(Math.max(0, paidAmount) * 0.1);
  if (!membersReady() || earned <= 0 || !/^[a-f0-9]{32}$/.test(memberId)) return 0;
  const id = memberId;
  const record = JSON.stringify({ txnid: txnid, stay: stay, paidAmount: Math.round(paidAmount), redeemed: 0, earned: earned, at: new Date().toISOString() });
  const out = await redis().command([
    "EVAL", PENDING_LUA, 2,
    "member:pending:" + id,
    "member:txn:" + txnid,
    earned, record,
  ]);
  return Number(out || 0);
}

const CLAIM_LUA = `
local pending = tonumber(redis.call('GET', KEYS[1]) or '0')
if pending > 0 then
  redis.call('INCRBY', KEYS[2], pending)
  redis.call('DEL', KEYS[1])
  redis.call('LPUSH', KEYS[3], cjson.encode({type = 'claimed', earned = pending, at = ARGV[1]}))
  redis.call('LTRIM', KEYS[3], 0, 99)
end
return pending
`;

async function claimPendingPoints(memberId: string): Promise<number> {
  const out = await redis().command([
    "EVAL", CLAIM_LUA, 3,
    "member:pending:" + memberId,
    "member:points:" + memberId,
    "member:history:" + memberId,
    new Date().toISOString(),
  ]);
  return Number(out || 0);
}


// Legacy PayU returns (started before email identity) carry no signed member
// id. Their pending points key off the booking email on the verified return.
export async function earnPendingPoints(rawEmail: string, txnid: string, paidAmount: number, stay: string): Promise<number> {
  const email = normaliseEmail(rawEmail);
  if (!email) return 0;
  return earnPendingPointsForMember(memberIdForEmail(email), txnid, paidAmount, stay);
}
