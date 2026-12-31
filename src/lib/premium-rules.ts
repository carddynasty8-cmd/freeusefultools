/** Client-safe rules for account-based Premium. No secrets or server imports here. */
export const PREMIUM_PRODUCT = "toolbox_premium_lifetime";

export interface PaidSessionFacts {
  payment_status?: string | null;
  metadata?: Record<string, string> | null;
}

/** True only when Stripe says the checkout is paid and it was for Premium. */
export function isPaidPremium(session: PaidSessionFacts): boolean {
  return session.payment_status === "paid" && session.metadata?.["product"] === PREMIUM_PRODUCT;
}

/**
 * The account a paid Premium checkout belongs to, or null. Premium is owned by the
 * account that was signed in when checkout was opened, never by an email match alone.
 */
export function ownerOf(session: PaidSessionFacts): string | null {
  if (!isPaidPremium(session)) return null;
  return session.metadata?.["user_id"] || null;
}

export interface OrderSessionFacts extends PaidSessionFacts {
  id: string;
  created: number;
  amount_total?: number | null;
  currency?: string | null;
  customer_details?: { name?: string | null; email?: string | null } | null;
}

export interface PremiumOrder {
  id: string;
  userId: string | null;
  name: string | null;
  email: string | null;
  amountCents: number;
  currency: string;
  paymentStatus: string;
  purchasedAt: string;
}

/** An order row, or null. Only a paid Premium checkout counts as an order. */
export function orderOf(session: OrderSessionFacts): PremiumOrder | null {
  if (!isPaidPremium(session)) return null;
  return {
    id: session.id,
    userId: ownerOf(session),
    name: session.customer_details?.name?.trim() || null,
    email: session.customer_details?.email?.trim() || null,
    amountCents: session.amount_total ?? 0,
    currency: (session.currency ?? "usd").toUpperCase(),
    paymentStatus: "paid",
    purchasedAt: new Date(session.created * 1000).toISOString(),
  };
}

export function formatMoney(cents: number, currency: string): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
}

/** Pages a visitor may be sent to after signing in. Anything else falls back to the account page. */
export const AFTER_SIGN_IN = ["/account", "/premium", "/admin"] as const;
export type AfterSignIn = (typeof AFTER_SIGN_IN)[number];

export function afterSignIn(value: unknown): AfterSignIn {
  return AFTER_SIGN_IN.find((path) => path === value) ?? "/account";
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
