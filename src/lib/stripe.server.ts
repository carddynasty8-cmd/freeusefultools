import Stripe from "stripe";

import { brand } from "@/config/brand";

import { orderOf, ownerOf, PREMIUM_PRODUCT, type PremiumOrder } from "./premium-rules";

export interface Buyer {
  id: string;
  email: string;
}

function stripeClient(): Stripe {
  const key = process.env["STRIPE_SECRET_KEY"];
  if (!key) throw new Error("Stripe is not connected yet.");
  return new Stripe(key);
}

/** Opens checkout for a signed-in account. The account id travels with the payment. */
export async function createPremiumSession(origin: string, buyer: Buyer): Promise<{ url: string }> {
  const session = await stripeClient().checkout.sessions.create({
    mode: "payment",
    client_reference_id: buyer.id,
    customer_email: buyer.email,
    metadata: { product: PREMIUM_PRODUCT, user_id: buyer.id },
    success_url: `${origin}/account?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/premium?cancelled=1`,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: brand.premium.priceUsd * 100,
          product_data: { name: `${brand.name} Premium — Lifetime` },
        },
      },
    ],
  });
  if (!session.url) throw new Error("Stripe did not return a checkout link.");
  return { url: session.url };
}

/**
 * Paid Premium orders that belong to one account, newest first. Stripe is the only
 * source: a checkout counts when it is paid, is for Premium and carries this account id.
 */
export async function ordersFor(buyer: Buyer, sessionId?: string): Promise<PremiumOrder[]> {
  const stripe = stripeClient();
  const found = new Map<string, PremiumOrder>();
  const add = (session: Stripe.Checkout.Session) => {
    if (ownerOf(session) !== buyer.id) return;
    const order = orderOf(session);
    if (order) found.set(order.id, order);
  };

  const list = await stripe.checkout.sessions.list({
    customer_details: { email: buyer.email },
    status: "complete",
    limit: 100,
  });
  list.data.forEach(add);

  // Straight back from checkout: read that payment directly in case the list is not caught up.
  if (sessionId && !found.has(sessionId)) {
    try {
      add(await stripe.checkout.sessions.retrieve(sessionId));
    } catch {
      // Not a payment we can read: it simply does not count.
    }
  }
  return [...found.values()].sort((a, b) => b.purchasedAt.localeCompare(a.purchasedAt));
}

/** Paid Premium checkouts, newest first, straight from Stripe (the source of truth for payments). */
export async function listPremiumOrders(): Promise<PremiumOrder[]> {
  const stripe = stripeClient();
  const orders: PremiumOrder[] = [];
  let startingAfter: string | undefined;
  for (let page = 0; page < 5; page += 1) {
    const result = await stripe.checkout.sessions.list({
      status: "complete",
      limit: 100,
      ...(startingAfter ? { starting_after: startingAfter } : {}),
    });
    for (const session of result.data) {
      const order = orderOf(session);
      if (order) orders.push(order);
    }
    startingAfter = result.data.at(-1)?.id;
    if (!result.has_more || !startingAfter) break;
  }
  return orders;
}
