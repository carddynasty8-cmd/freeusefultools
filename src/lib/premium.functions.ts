import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { brand } from "@/config/brand";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

import { isAllowedOrigin } from "./premium-rules";

function buyerOf(context: { userId: string; claims: { email?: unknown } }) {
  const email = typeof context.claims.email === "string" ? context.claims.email : "";
  if (!email) throw new Error("This account has no email address.");
  return { id: context.userId, email };
}

/** Checkout for the signed-in account. An account that already owns Premium is not charged again. */
export const createPremiumCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z
      .object({
        origin: z
          .string()
          .url()
          .refine((value) => isAllowedOrigin(value, brand.siteUrl)),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const { createPremiumSession, ordersFor } = await import("./stripe.server");
    const buyer = buyerOf(context);
    if ((await ordersFor(buyer)).length > 0) return { url: null, alreadyOwned: true };
    const { url } = await createPremiumSession(new URL(data.origin).origin, buyer);
    return { url, alreadyOwned: false };
  });

/** What the signed-in account bought. Premium is active when at least one paid order belongs to it. */
export const getMyPremium = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: unknown) =>
    z.object({ sessionId: z.string().min(8).max(255).optional() }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { ordersFor } = await import("./stripe.server");
    const orders = await ordersFor(buyerOf(context), data.sessionId);
    return { active: orders.length > 0, orders };
  });
