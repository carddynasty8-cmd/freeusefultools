import { describe, expect, it } from "vitest";

import { brand } from "@/config/brand";
import {
  formatCode,
  isAllowedOrigin,
  looksLikeCode,
  normalizeCode,
  orderOf,
  paidCodeOf,
  PREMIUM_PRODUCT,
} from "@/lib/premium-rules";

describe("Premium lifetime code", () => {
  it("costs $19 once and works on 3 devices", () => {
    expect(brand.premium.priceUsd).toBe(19);
    expect(brand.premium.priceLabel).toBe("$19");
    expect(brand.premium.deviceLimit).toBe(3);
  });

  it("makes codes in the TBX-XXXX-XXXX-XXXX shape", () => {
    const code = formatCode("TBX", new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]));
    expect(code).toBe("TBX-ABCD-EFGH-JKLM");
    expect(looksLikeCode("TBX", " tbx-abcd-efgh-jklm ")).toBe(true);
    expect(looksLikeCode("TBX", "TBX-ABCD")).toBe(false);
    expect(normalizeCode(" tbx-abcd-efgh-jklm\n")).toBe("TBX-ABCD-EFGH-JKLM");
  });

  it("only accepts a code that Stripe says was paid for", () => {
    const metadata = { product: PREMIUM_PRODUCT, code: "TBX-ABCD-EFGH-JKLM" };
    expect(paidCodeOf({ payment_status: "paid", metadata })).toBe("TBX-ABCD-EFGH-JKLM");
    expect(paidCodeOf({ payment_status: "unpaid", metadata })).toBeNull();
    expect(
      paidCodeOf({ payment_status: "paid", metadata: { ...metadata, product: "other" } }),
    ).toBeNull();
    expect(
      paidCodeOf({ payment_status: "paid", metadata: { product: PREMIUM_PRODUCT } }),
    ).toBeNull();
    expect(paidCodeOf({ payment_status: "paid", metadata: null })).toBeNull();
  });

  it("sends buyers back only to this site", () => {
    expect(isAllowedOrigin("https://freeusefultools.com", brand.siteUrl)).toBe(true);
    expect(isAllowedOrigin("https://freeusefultools.lovable.app", brand.siteUrl)).toBe(true);
    expect(isAllowedOrigin("http://localhost:8080", brand.siteUrl)).toBe(true);
    expect(isAllowedOrigin("https://evil.example", brand.siteUrl)).toBe(false);
    expect(isAllowedOrigin("https://freeusefultools.com.evil.example", brand.siteUrl)).toBe(false);
    expect(isAllowedOrigin("not a url", brand.siteUrl)).toBe(false);
  });

  it("lists only paid Premium checkouts as orders, with buyer, amount and date", () => {
    const base = {
      id: "cs_live_1",
      created: 1798675200,
      amount_total: 1900,
      currency: "usd",
      customer_details: { name: " Ada Buyer ", email: "ada@example.com" },
      metadata: { product: PREMIUM_PRODUCT, code: "tbx-abcd-efgh-jklm" },
    };
    expect(orderOf({ ...base, payment_status: "paid" })).toEqual({
      id: "cs_live_1",
      code: "TBX-ABCD-EFGH-JKLM",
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
