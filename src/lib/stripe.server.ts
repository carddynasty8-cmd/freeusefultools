import Stripe from "stripe";

import { brand } from "@/config/brand";
import { supabasePublic } from "@/integrations/supabase/client.server";

import {
  formatCode,
  normalizeCode,
  orderOf,
  paidCodeOf,
  PREMIUM_PRODUCT,
  type PremiumOrder,
} from "./premium-rules";

function stripeClient(): Stripe {
  const key = process.env["STRIPE_SECRET_KEY"];
  if (!key) throw new Error("Stripe is not connected yet.");
  return new Stripe(key);
}

function newCode(): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  return formatCode(brand.premium.codePrefix, bytes);
}

export async function createPremiumSession(origin: string): Promise<{ url: string }> {
  const code = newCode();
  const session = await stripeClient().checkout.sessions.create({
    mode: "payment",
    client_reference_id: code,
    metadata: { code, product: PREMIUM_PRODUCT },
    success_url: `${origin}/premium?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/premium?cancelled=1`,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: brand.premium.priceUsd * 100,
          product_data: { name: `${brand.name} Premium — Lifetime code` },
        },
      },
    ],
  });
  if (!session.url) throw new Error("Stripe did not return a checkout link.");
  return { url: session.url };
}

export async function registerCode(
  code: string,
  sessionId: string,
  email?: string | null,
): Promise<void> {
  const { error } = await supabasePublic.rpc("register_lifetime_code", {
    _code: code,
    _session_id: sessionId,
    ...(email ? { _customer_email: email } : {}),
  });
  if (error) throw new Error(error.message);
}

export type ConfirmResult = { ok: true; code: string } | { ok: false; message: string };

export async function confirmPremiumPurchase(sessionId: string): Promise<ConfirmResult> {
  let session: Stripe.Checkout.Session;
  try {
    session = await stripeClient().checkout.sessions.retrieve(sessionId);
  } catch {
    return { ok: false, message: "That payment could not be found." };
  }
  const code = paidCodeOf(session);
  if (!code) return { ok: false, message: "That payment has not been completed." };
  await registerCode(code, session.id, session.customer_details?.email?.trim() || null);
  return { ok: true, code };
}

export type RedeemResult = { ok: boolean; status: string; message: string };

const NOT_RECOGNISED: RedeemResult = {
  ok: false,
  status: "invalid",
  message: "That code was not recognised. Check it and try again.",
};

export async function redeemPremiumCode(rawCode: string, deviceId: string): Promise<RedeemResult> {
  const code = normalizeCode(rawCode);
  const { data, error } = await supabasePublic.rpc("lookup_lifetime_code", { _code: code });
  if (error) throw new Error(error.message);
  const row = Array.isArray(data) ? data[0] : data;
  if (!row?.found || !row.stripe_session_id) return NOT_RECOGNISED;

  // The database row is only a pointer: Stripe decides whether the code was paid for.
  let session: Stripe.Checkout.Session;
  try {
    session = await stripeClient().checkout.sessions.retrieve(row.stripe_session_id);
  } catch {
    return NOT_RECOGNISED;
  }
  if (paidCodeOf(session) !== code) {
    return {
      ok: false,
      status: "unpaid",
      message: "This code is not linked to a completed payment.",
    };
  }

  const { data: activation, error: activationError } = await supabasePublic.rpc(
    "activate_lifetime_device",
    {
      _code: code,
      _device_id: deviceId,
    },
  );
  if (activationError) throw new Error(activationError.message);
  const result = Array.isArray(activation) ? activation[0] : activation;
  if (!result) return NOT_RECOGNISED;
  if (result.ok)
    return { ok: true, status: "activated", message: "Premium is active on this device." };
  if (result.status === "limit") {
    return {
      ok: false,
      status: "limit",
      message: `This code is already active on ${result.devices_used} of ${result.device_limit} devices.`,
    };
  }
  return NOT_RECOGNISED;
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
