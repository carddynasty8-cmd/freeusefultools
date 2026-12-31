import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { brand } from "@/config/brand";

import { isAllowedOrigin } from "./premium-rules";

export const createPremiumCheckout = createServerFn({ method: "POST" })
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
  .handler(async ({ data }) => {
    const { createPremiumSession } = await import("./stripe.server");
    return createPremiumSession(new URL(data.origin).origin);
  });

export const confirmPremiumPurchase = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z.object({ sessionId: z.string().min(8).max(255) }).parse(data),
  )
  .handler(async ({ data }) => {
    const { confirmPremiumPurchase: confirm } = await import("./stripe.server");
    return confirm(data.sessionId);
  });

export const redeemPremiumCode = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z.object({ code: z.string().min(4).max(64), deviceId: z.string().min(8).max(128) }).parse(data),
  )
  .handler(async ({ data }) => {
    const { redeemPremiumCode: redeem } = await import("./stripe.server");
    return redeem(data.code, data.deviceId);
  });
