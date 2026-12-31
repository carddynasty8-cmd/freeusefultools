import { describe, expect, it } from "vitest";

import { brand } from "@/config/brand";
import {
  afterSignIn,
  isAllowedOrigin,
  isPaidPremium,
  orderOf,
  ownerOf,
  PREMIUM_PRODUCT,
} from "@/lib/premium-rules";

describe("Premium belongs to a customer account", () => {
  it("costs $19 once", () => {
    expect(brand.premium.priceUsd).toBe(19);
    expect(brand.premium.priceLabel).toBe("$19");
  });

  it("gives Premium only to the account that Stripe says paid for it", () => {
    const metadata = { product: PREMIUM_PRODUCT, user_id: "user-1" };
    expect(ownerOf({ payment_status: "paid", metadata })).toBe("user-1");
    expect(ownerOf({ payment_status: "paid", metadata })).not.toBe("user-2");
    expect(ownerOf({ payment_status: "unpaid", metadata })).toBeNull();
    expect(
      ownerOf({ payment_status: "paid", metadata: { ...metadata, product: "other" } }),
    ).toBeNull();
    expect(ownerOf({ payment_status: "paid", metadata: { product: PREMIUM_PRODUCT } })).toBeNull();
    expect(ownerOf({ payment_status: "paid", metadata: null })).toBeNull();
    expect(isPaidPremium({ payment_status: "paid", metadata: { product: PREMIUM_PRODUCT } })).toBe(
      true,
    );
  });

  it("sends buyers back only to this site", () => {
    expect(isAllowedOrigin("https://freeusefultools.com", brand.siteUrl)).toBe(true);
    expect(isAllowedOrigin("https://freeusefultools.lovable.app", brand.siteUrl)).toBe(true);
    expect(isAllowedOrigin("http://localhost:8080", brand.siteUrl)).toBe(true);
    expect(isAllowedOrigin("https://evil.example", brand.siteUrl)).toBe(false);
    expect(isAllowedOrigin("https://freeusefultools.com.evil.example", brand.siteUrl)).toBe(false);
    expect(isAllowedOrigin("not a url", brand.siteUrl)).toBe(false);
  });

  it("after sign-in goes only to known pages on this site", () => {
    expect(afterSignIn("/premium")).toBe("/premium");
    expect(afterSignIn("/admin")).toBe("/admin");
    expect(afterSignIn("https://evil.example")).toBe("/account");
    expect(afterSignIn("//evil.example")).toBe("/account");
    expect(afterSignIn(undefined)).toBe("/account");
  });

  it("lists only paid Premium checkouts as orders, with email, total, date and name", () => {
    const base = {
      id: "cs_live_1",
      created: 1798675200,
      amount_total: 1900,
      currency: "usd",
      customer_details: { name: " Ada Buyer ", email: "ada@example.com" },
      metadata: { product: PREMIUM_PRODUCT, user_id: "user-1" },
    };
    expect(orderOf({ ...base, payment_status: "paid" })).toEqual({
      id: "cs_live_1",
      userId: "user-1",
      name: "Ada Buyer",
      email: "ada@example.com",
      amountCents: 1900,
      currency: "USD",
      paymentStatus: "paid",
      purchasedAt: new Date(1798675200 * 1000).toISOString(),
    });
    expect(orderOf({ ...base, payment_status: "unpaid" })).toBeNull();
    expect(orderOf({ ...base, payment_status: "paid", metadata: { product: "other" } })).toBeNull();
  });
});
