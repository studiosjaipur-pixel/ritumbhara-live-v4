// Minimal Upstash Redis REST client (Week 5 stretch, Phase 3). SERVER-ONLY. No npm dependency: plain fetch.
// Upstash REST API: POST <url> with a JSON array ["SET","key","value",...] -> {"result": ...} or {"error": "..."};
// POST <url>/pipeline with [[...],[...]] -> [{"result": ...}, ...].
// Errors never include the URL, the token, keys or values: only a short reason code.

if (typeof window !== "undefined") {
  throw new Error("lib/whatsapp-bot/upstash is server-only and must not be imported in browser code.");
}

export type RedisArg = string | number;

export interface RedisClient {
  command(args: RedisArg[]): Promise<unknown>;
  pipeline(commands: RedisArg[][]): Promise<unknown[]>;
}

export class RedisUnavailableError extends Error {
  reason: string;
  constructor(reason: string) {
    super("Redis unavailable: " + reason);
    this.name = "RedisUnavailableError";
    this.reason = reason;
    Object.setPrototypeOf(this, RedisUnavailableError.prototype); // keeps instanceof working when compiled to ES5
  }
}

export interface UpstashClientOptions {
  url: string;
  token: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

const DEFAULT_TIMEOUT_MS = 2500;

// Env values are often pasted in the wrong shape: the redis:// connection
// string instead of the REST URL, a bare host, surrounding quotes, or http.
// Normalise all of those to the https REST origin. Returns "" when the value
// cannot be a REST endpoint at all, so callers can fail closed.
export function normalizeUpstashRestUrl(raw: string): string {
  const v = String(raw || "").trim().replace(/^["']+|["']+$/g, "").trim();
  if (!v) return "";
  try {
    const u = new URL(v);
    if (u.protocol === "redis:" || u.protocol === "rediss:") {
      return u.hostname ? "https://" + u.hostname : "";
    }
    if (u.protocol === "https:" || u.protocol === "http:") {
      return u.hostname ? "https://" + u.host : "";
    }
    return "";
  } catch {
    return /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(v) ? "https://" + v : "";
  }
}

function fetchFailureReason(err: unknown): string {
  if (err instanceof Error && err.name === "AbortError") return "timeout";
  const cause = (err as { cause?: { code?: unknown } } | null)?.cause;
  const code = cause && typeof cause.code === "string" ? cause.code : "";
  // Short codes only (ENOTFOUND, ECONNRESET, ...): never the URL or token.
  return code && /^[A-Z_]+$/.test(code) ? "network_" + code : "network";
}

// Tokens are also pasted in the wrong shape: surrounding quotes, a leading
// "Bearer ", or stray whitespace/newlines from the console copy button.
export function normalizeUpstashToken(raw: string): string {
  return String(raw || "").trim().replace(/^["']+|["']+$/g, "").trim().replace(/^Bearer\s+/i, "").trim();
}

export function createUpstashClient(options: UpstashClientOptions): RedisClient {
  const base = normalizeUpstashRestUrl(options.url);
  const token = normalizeUpstashToken(options.token);
  const timeoutMs = options.timeoutMs || DEFAULT_TIMEOUT_MS;
  const doFetch = options.fetchImpl || fetch;

  async function post(path: string, body: unknown): Promise<unknown> {
    const controller = new AbortController();
    const timer = setTimeout(function () { controller.abort(); }, timeoutMs);
    if (!base) throw new RedisUnavailableError("bad_url");
    let res: Response;
    try {
      res = await doFetch(base + path, {
        method: "POST",
        headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal,
        cache: "no-store",
      });
    } catch (err) {
      throw new RedisUnavailableError(fetchFailureReason(err));
    } finally {
      clearTimeout(timer);
    }
    if (!res.ok) {
      // Sanitised Upstash error hint only (e.g. readonly vs unauthorized):
      // short lowercase words, never the URL, token, keys or values.
      let hint = "";
      try {
        const errBody = (await res.json()) as { error?: unknown };
        const msg = typeof errBody?.error === "string" ? errBody.error.toLowerCase() : "";
        if (msg.includes("readonly") || msg.includes("read-only") || msg.includes("read only")) hint = "_readonly";
        else if (msg.includes("unauthorized") || msg.includes("invalid token") || msg.includes("authentication")) hint = "_unauthorized";
        else if (msg.includes("not found")) hint = "_notfound";
      } catch { /* keep plain http status */ }
      throw new RedisUnavailableError("http_" + res.status + hint);
    }
    try {
      return await res.json();
    } catch {
      throw new RedisUnavailableError("bad_response");
    }
  }

  function unwrap(reply: unknown): unknown {
    if (!reply || typeof reply !== "object") throw new RedisUnavailableError("bad_response");
    const r = reply as { result?: unknown; error?: unknown };
    if (r.error !== undefined) throw new RedisUnavailableError("command_error");
    return r.result === undefined ? null : r.result;
  }

  return {
    command: async function (args) {
      return unwrap(await post("", args.map(String)));
    },
    pipeline: async function (commands) {
      const reply = await post("/pipeline", commands.map(function (c) { return c.map(String); }));
      if (!Array.isArray(reply) || reply.length !== commands.length) throw new RedisUnavailableError("bad_response");
      return reply.map(unwrap);
    },
  };
}
