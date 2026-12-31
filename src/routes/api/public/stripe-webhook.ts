import { createFileRoute } from "@tanstack/react-router";
import Stripe from "stripe";

import { paidCodeOf } from "@/lib/premium-rules";

/** Records a paid Premium code even when the buyer closes the tab before returning. */
export const Route = createFileRoute("/api/public/stripe-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env["STRIPE_WEBHOOK_SECRET"];
        if (!secret) return new Response("Webhook is not configured.", { status: 503 });

        const signature = request.headers.get("stripe-signature") ?? "";
        const body = await request.text();

        let event: Stripe.Event;
        try {
          event = await Stripe.webhooks.constructEventAsync(body, signature, secret);
        } catch {
          return new Response("Invalid signature.", { status: 401 });
        }

        if (event.type !== "checkout.session.completed") return new Response("ok");
        const session = event.data.object as Stripe.Checkout.Session;
        const code = paidCodeOf(session);
        if (!code) return new Response("ok");

        try {
          const { registerCode } = await import("@/lib/stripe.server");
          await registerCode(code, session.id, session.customer_details?.email ?? null);
        } catch (error) {
          console.error("Could not record a Premium purchase", error);
          return new Response("Could not record the purchase.", { status: 500 });
        }
        return new Response("ok");
      },
    },
  },
});
