/** Pure logic for the UUID, timestamp, regex and JWT tools. */

// ───────────── UUID ─────────────
export const MAX_UUIDS = 500;
export type UuidVersion = "v4" | "v7";
const hex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
const dashed = (h: string) =>
  `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
const secureBytes = (length: number) => crypto.getRandomValues(new Uint8Array(length));
/** Random (version 4) UUID from 16 random bytes. */
export function uuidV4(random: Uint8Array = secureBytes(16)): string {
  const bytes = random.slice(0, 16);
  bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x40;
  bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80;
  return dashed(hex(bytes));
}
/** Time-ordered (version 7) UUID: 48 bits of milliseconds, then random bits. */
export function uuidV7(now: number, random: Uint8Array = secureBytes(10)): string {
  const bytes = new Uint8Array(16);
  let time = Math.floor(now);
  for (let i = 5; i >= 0; i--) {
    bytes[i] = time % 256;
    time = Math.floor(time / 256);
  }
  bytes.set(random.slice(0, 10), 6);
  bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x70;
  bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80;
  return dashed(hex(bytes));
}
export interface UuidFormat {
  uppercase?: boolean;
  hyphens?: boolean;
  braces?: boolean;
}
export function formatUuid(uuid: string, format: UuidFormat = {}): string {
  let out = format.hyphens === false ? uuid.replace(/-/g, "") : uuid;
  if (format.uppercase) out = out.toUpperCase();
  return format.braces ? `{${out}}` : out;
}
export function makeUuids(count: number, version: UuidVersion, format: UuidFormat = {}, now = Date.now()): string[] {
  if (!Number.isInteger(count) || count < 1 || count > MAX_UUIDS)
    throw new Error(`Choose how many to make, from 1 to ${MAX_UUIDS}.`);
  return Array.from({ length: count }, () => formatUuid(version === "v7" ? uuidV7(now) : uuidV4(), format));
}

// ───────────── Unix timestamp ─────────────
export type TimestampUnit = "seconds" | "milliseconds" | "microseconds" | "nanoseconds";
const MAX_MS = 8.64e15;
/** Reads a timestamp and works out its unit from how long the number is. */
export function readTimestamp(value: string): { ms: number; unit: TimestampUnit } {
  const text = value.trim().replace(/[,_\s]/g, "");
  if (!/^-?\d+(\.\d+)?$/.test(text)) throw new Error("Enter a timestamp using digits only, for example 1700000000.");
  const number = Number(text),
    size = Math.abs(number);
  const unit: TimestampUnit =
    size < 1e11 ? "seconds" : size < 1e14 ? "milliseconds" : size < 1e17 ? "microseconds" : "nanoseconds";
  const ms =
    unit === "seconds" ? number * 1000 : unit === "milliseconds" ? number : unit === "microseconds" ? number / 1000 : number / 1e6;
  if (!Number.isFinite(ms) || Math.abs(ms) > MAX_MS) throw new Error("That timestamp is outside the range of dates.");
  return { ms: Math.round(ms), unit };
}
/** "3 days ago", "in 2 hours", "just now". */
export function relativeTime(ms: number, now: number): string {
  const diff = ms - now,
    size = Math.abs(diff);
  const steps: [number, string][] = [
    [31_557_600_000, "year"],
    [2_629_800_000, "month"],
    [86_400_000, "day"],
    [3_600_000, "hour"],
    [60_000, "minute"],
    [1000, "second"],
  ];
  for (const [length, word] of steps) {
    if (size >= length) {
      const count = Math.floor(size / length);
      const label = `${count.toLocaleString("en-US")} ${word}${count === 1 ? "" : "s"}`;
      return diff < 0 ? `${label} ago` : `in ${label}`;
    }
  }
  return "just now";
}
/** The same moment written every common way. Local time uses the device's own zone. */
export function describeInstant(ms: number) {
  if (!Number.isFinite(ms) || Math.abs(ms) > MAX_MS) throw new Error("That date is outside the supported range.");
  const date = new Date(ms);
  return {
    seconds: String(Math.floor(ms / 1000)),
    milliseconds: String(ms),
    iso: date.toISOString(),
    utc: date.toLocaleString("en-US", { dateStyle: "full", timeStyle: "long", timeZone: "UTC" }),
    local: date.toLocaleString("en-US", { dateStyle: "full", timeStyle: "long" }),
  };
}
/** A calendar date and clock time, read as UTC or as the device's local time. */
export function dateToMs(date: string, time: string, zone: "local" | "utc"): number {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date),
    t = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(time || "00:00");
  if (!d || !t) throw new Error("Choose a date and a time.");
  const parts = [Number(d[1]), Number(d[2]) - 1, Number(d[3]), Number(t[1]), Number(t[2]), Number(t[3] ?? 0)] as const;
  const ms = zone === "utc" ? Date.UTC(...parts) : new Date(...parts).getTime();
  if (!Number.isFinite(ms)) throw new Error("Choose a valid date and time.");
  return ms;
}

// ───────────── Regular expressions ─────────────
export const MAX_REGEX_TEXT = 100_000;
export const MAX_REGEX_MATCHES = 500;
export const REGEX_FLAGS: { flag: string; label: string }[] = [
  { flag: "g", label: "Find every match (g)" },
  { flag: "i", label: "Ignore upper and lower case (i)" },
  { flag: "m", label: "^ and $ match each line (m)" },
  { flag: "s", label: "Dot matches line breaks (s)" },
  { flag: "u", label: "Full Unicode (u)" },
];
export interface RegexMatch {
  index: number;
  text: string;
  /** Numbered groups, in order; undefined when a group did not take part. */
  groups: (string | undefined)[];
  named: Record<string, string | undefined>;
}
export interface RegexResult {
  matches: RegexMatch[];
  /** True when more matches exist than the limit shows. */
  truncated: boolean;
  /** The text after replacing, when a replacement was given. */
  replaced?: string;
}
export function runRegex(pattern: string, flags: string, text: string, replacement?: string): RegexResult {
  if (!pattern) throw new Error("Enter a pattern to test.");
  if (text.length > MAX_REGEX_TEXT)
    throw new Error(`Use up to ${MAX_REGEX_TEXT.toLocaleString("en-US")} characters of test text.`);
  if (!/^[gimsuy]*$/.test(flags) || new Set(flags).size !== flags.length) throw new Error("Those flags are not valid.");
  let regex: RegExp;
  try {
    regex = new RegExp(pattern, flags);
  } catch (e) {
    const detail = e instanceof Error ? e.message.replace(/^Invalid regular expression: /, "") : "";
    throw new Error(`This pattern is not valid. ${detail}`.trim());
  }
  const all = regex.global || regex.sticky;
  const matches: RegexMatch[] = [];
  let truncated = false;
  for (;;) {
    const found = regex.exec(text);
    if (!found) break;
    if (matches.length >= MAX_REGEX_MATCHES) {
      truncated = true;
      break;
    }
    matches.push({
      index: found.index,
      text: found[0],
      groups: found.slice(1),
      named: { ...(found.groups ?? {}) },
    });
    if (!all) break;
    // An empty match would otherwise be found again at the same place forever.
    if (found[0] === "") regex.lastIndex++;
  }
  const result: RegexResult = { matches, truncated };
  if (replacement !== undefined) result.replaced = text.replace(new RegExp(pattern, flags), replacement);
  return result;
}
export interface TextPart {
  text: string;
  /** Which match this part belongs to, or -1 for text between matches. */
  match: number;
}
/** Splits the text into matched and unmatched parts for highlighting. */
export function highlightParts(text: string, matches: RegexMatch[]): TextPart[] {
  const parts: TextPart[] = [];
  let at = 0;
  matches.forEach((match, number) => {
    if (match.text === "" || match.index < at) return;
    if (match.index > at) parts.push({ text: text.slice(at, match.index), match: -1 });
    parts.push({ text: match.text, match: number });
    at = match.index + match.text.length;
  });
  if (at < text.length) parts.push({ text: text.slice(at), match: -1 });
  return parts;
}

// ───────────── JWT ─────────────
function base64UrlToText(part: string): string {
  if (!/^[\w-]*={0,2}$/.test(part)) throw new Error("bad characters");
  const padded = part.replace(/=+$/, "").replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(padded + "=".repeat((4 - (padded.length % 4)) % 4));
  return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)));
}
export interface DecodedJwt {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  /** The signature exactly as written in the token. It is not checked. */
  signature: string;
}
export function decodeJwt(input: string): DecodedJwt {
  const token = input.trim().replace(/^Bearer\s+/i, "");
  if (!token) throw new Error("Paste a token to decode.");
  const parts = token.split(".");
  if (parts.length === 5)
    throw new Error("This is an encrypted token (JWE). Its contents cannot be read without the key.");
  if (parts.length !== 3)
    throw new Error("A JWT has three parts separated by dots: header.payload.signature.");
  const read = (part: string, name: string): Record<string, unknown> => {
    let value: unknown;
    try {
      value = JSON.parse(base64UrlToText(part));
    } catch {
      throw new Error(`The ${name} could not be read. Check that the whole token was pasted.`);
    }
    if (typeof value !== "object" || value === null || Array.isArray(value))
      throw new Error(`The ${name} is not a JSON object.`);
    return value as Record<string, unknown>;
  };
  return { header: read(parts[0] ?? "", "header"), payload: read(parts[1] ?? "", "payload"), signature: parts[2] ?? "" };
}
export const JWT_CLAIMS: Record<string, string> = {
  iss: "Issuer: who created the token",
  sub: "Subject: who the token is about",
  aud: "Audience: who the token is meant for",
  exp: "Expires",
  nbf: "Not valid before",
  iat: "Issued at",
  jti: "Token ID",
};
export type JwtState = "active" | "expired" | "not-yet" | "no-expiry";
/** Whether the token's own dates say it is usable at `nowSeconds`. */
export function jwtState(payload: Record<string, unknown>, nowSeconds: number): JwtState {
  const exp = payload["exp"],
    nbf = payload["nbf"];
  if (typeof nbf === "number" && nowSeconds < nbf) return "not-yet";
  if (typeof exp !== "number") return "no-expiry";
  return nowSeconds >= exp ? "expired" : "active";
}
