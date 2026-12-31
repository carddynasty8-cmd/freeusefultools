import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Stripe from "stripe";
import { PREMIUM_PRODUCT } from "@/lib/premium-rules";
import { handleStripeWebhook } from "@/lib/stripe-webhook.server";
const { registerCode } = vi.hoisted(() => ({ registerCode: vi.fn() }));
vi.mock("@/lib/stripe.server", () => ({ registerCode }));
const secret = "unit-test-signature-fixture";
const code = "TBX-ABCD-EFGH-JKLM";
function delivery(type = "checkout.session.completed", paid = true, product = PREMIUM_PRODUCT) {
  const payload = JSON.stringify({ id: "evt_fixture", object: "event", type, data: { object: {
    id: "cs_fixture_paid", payment_status: paid ? "paid" : "unpaid",
    metadata: { product, code }, customer_details: { email: "buyer@example.test" },
  } } });
  const signature = Stripe.webhooks.generateTestHeaderString({ payload, secret });
  return new Request("https://app.example.test/api/public/stripe-webhook", {
    method: "POST", body: payload, headers: { "stripe-signature": signature },
  });
}
beforeEach(() => { vi.stubEnv("STRIPE_WEBHOOK_SECRET", secret); registerCode.mockReset(); });
afterEach(() => { vi.unstubAllEnvs(); });
describe("signed Premium purchase notifications", () => {
  it("refuses unsigned requests without writing anything", async () => {
    const response = await handleStripeWebhook(new Request("https://app.example.test", { method: "POST", body: "{}" }));
    expect(response.status).toBe(401);
    expect(registerCode).not.toHaveBeenCalled();
  });
  it("requires the signing secret", async () => {
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", "");
    expect((await handleStripeWebhook(delivery())).status).toBe(503);
    expect(registerCode).not.toHaveBeenCalled();
  });
  it("records only a signed paid Premium code and returns no customer details", async () => {
    const response = await handleStripeWebhook(delivery());
    expect(response.status).toBe(200);
    expect(await response.text()).toBe("ok");
    expect(registerCode).toHaveBeenCalledWith(code, "cs_fixture_paid", "buyer@example.test");
  });
  it("accepts delayed successful payments", async () => {
    expect((await handleStripeWebhook(delivery("checkout.session.async_payment_succeeded"))).status).toBe(200);
    expect(registerCode).toHaveBeenCalledOnce();
  });
  it("ignores unrelated and unpaid deliveries", async () => {
    for (const request of [delivery("other.event"), delivery(undefined, false), delivery(undefined, true, "other-product")]) {
      expect((await handleStripeWebhook(request)).status).toBe(200);
    }
    expect(registerCode).not.toHaveBeenCalled();
  });
  it("asks Stripe to retry when storage fails", async () => {
    registerCode.mockRejectedValue(new Error("storage temporarily unavailable"));
    expect((await handleStripeWebhook(delivery())).status).toBe(500);
  });
});