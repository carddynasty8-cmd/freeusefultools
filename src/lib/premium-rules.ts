/** Client-safe rules for the Premium lifetime code. No secrets or server imports here. */
export const PREMIUM_PRODUCT = "toolbox_premium_lifetime";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Trim, upper-case and drop stray spaces so a pasted code matches the stored one. */
export function normalizeCode(value: string): string {
  return value.trim().toUpperCase().replace(/\s+/g, "");
}

export function formatCode(prefix: string, bytes: Uint8Array): string {
  const chars = Array.from(
    bytes.slice(0, 12),
    (byte) => CODE_ALPHABET[byte % CODE_ALPHABET.length],
  );
  return `${prefix}-${chars.slice(0, 4).join("")}-${chars.slice(4, 8).join("")}-${chars.slice(8, 12).join("")}`;
}

export function looksLikeCode(prefix: string, value: string): boolean {
  return new RegExp(`^${prefix}-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$`).test(normalizeCode(value));
}

export interface PaidSessionFacts {
  payment_status?: string | null;
  metadata?: Record<string, string> | null;
}

/**
 * The code a checkout paid for, or null. A code only counts when Stripe says
 * the checkout is paid, it was for Premium, and it carries that exact code.
 */
export function paidCodeOf(session: PaidSessionFacts): string | null {
  if (session.payment_status !== "paid") return null;
  const metadata = session.metadata ?? {};
  if (metadata["product"] !== PREMIUM_PRODUCT) return null;
  const code = metadata["code"];
  return code ? normalizeCode(code) : null;
}

/** Where Stripe may send a buyer back to: this site, its Lovable addresses, or local development. */
export function isAllowedOrigin(origin: string, siteUrl: string): boolean {
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    return false;
  }
  if (url.origin === new URL(siteUrl).origin) return true;
  if (url.protocol === "https:" && url.hostname.endsWith(".lovable.app")) return true;
  return url.hostname === "localhost" || url.hostname === "127.0.0.1";
}
