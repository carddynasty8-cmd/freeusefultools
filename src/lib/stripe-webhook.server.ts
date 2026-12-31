import Stripe from "stripe";
import { z } from "zod";
import { paidCodeOf } from "./premium-rules";

/** Verify the raw delivery before inspecting it; never return buyer details. */
export async function handleStripeWebhook(request: Request): Promise<Response> {
  const secret = process.env["STRIPE_WEBHOOK_SECRET"];
  if (!secret) return new Response("Webhook is not configured.", { status: 503 });
  let event: Stripe.Event;
  try {
    event = await Stripe.webhooks.constructEventAsync(
      await request.text(), request.headers.get("stripe-signature") ?? "", secret,
    );
  } catch {
    return new Response("Invalid signature.", { status: 401 });
  }
  if (event.type !== "checkout.session.completed" && event.type !== "checkout.session.async_payment_succeeded") {
    return new Response("ok");
  }
  const parsed = z.object({
    id: z.string().min(8).max(255),
    payment_status: z.string(),
    metadata: z.record(z.string(), z.string()).nullable(),
    customer_details: z.object({ email: z.string().nullable().optional() }).nullable().optional(),
  }).safeParse(event.data.object);
  // Unknown or unrelated signed events are harmless, and should not be retried.
  if (!parsed.success) return new Response("ok");
  const session = parsed.data;
  const code = paidCodeOf(session);
  if (!code) return new Response("ok");
  try {
    const { registerCode } = await import("./stripe.server");
    await registerCode(code, session.id, session.customer_details?.email ?? null);
  } catch {
    console.error("Could not record a paid Premium code.");
    return new Response("Could not record the purchase.", { status: 500 });
  }
  return new Response("ok");
}