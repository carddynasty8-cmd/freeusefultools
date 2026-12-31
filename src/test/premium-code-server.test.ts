import { beforeEach, describe, expect, it, vi } from "vitest";
const { retrieve, rpc } = vi.hoisted(() => ({ retrieve: vi.fn(), rpc: vi.fn() }));
vi.mock("stripe", () => ({ default: class { checkout = { sessions: { retrieve } }; } }));
vi.mock("@/lib/cloud-public.server", () => ({ publicCloud: () => ({ rpc }) }));
import { redeemPremiumCode } from "@/lib/stripe.server";
import { PREMIUM_PRODUCT } from "@/lib/premium-rules";
const code = "TBX-ABCD-EFGH-JKLM";
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("STRIPE_SECRET_KEY", "unit-test-placeholder-not-a-real-key");
  rpc.mockResolvedValueOnce({ data: [{ found: true, stripe_session_id: "cs_paid_fixture" }], error: null });
  retrieve.mockResolvedValue({ payment_status: "paid", metadata: { product: PREMIUM_PRODUCT, code } });
});
describe("lifetime activation requires payment and an available device slot", () => {
  it("accepts a paid code when the database grants a slot", async () => {
    rpc.mockResolvedValueOnce({ data: [{ ok: true, status: "activated", devices_used: 3, device_limit: 3 }], error: null });
    expect((await redeemPremiumCode(code, "device-3")).ok).toBe(true);
    expect(rpc).toHaveBeenLastCalledWith("activate_lifetime_device", { _code: code, _device_id: "device-3" });
  });
  it("refuses a fourth device", async () => {
    rpc.mockResolvedValueOnce({ data: [{ ok: false, status: "limit", devices_used: 3, device_limit: 3 }], error: null });
    expect(await redeemPremiumCode(code, "device-4")).toMatchObject({ ok: false, status: "limit" });
  });
  it("never activates an unpaid database pointer", async () => {
    retrieve.mockResolvedValue({ payment_status: "unpaid", metadata: { product: PREMIUM_PRODUCT, code } });
    expect((await redeemPremiumCode(code, "device-1")).ok).toBe(false);
    expect(rpc).toHaveBeenCalledOnce();
  });
  it("never activates another paid code's database pointer", async () => {
    retrieve.mockResolvedValue({ payment_status: "paid", metadata: { product: PREMIUM_PRODUCT, code: "TBX-OTHER-OTHER-OTHER" } });
    expect((await redeemPremiumCode(code, "device-1")).ok).toBe(false);
    expect(rpc).toHaveBeenCalledOnce();
  });
});