import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, cleanup } from "@testing-library/react";
import { PremiumSession } from "@/components/premium/PremiumSession";
import { forgetActivation, savedCode, usePremiumStatus } from "@/lib/premium";
const { redeem } = vi.hoisted(() => ({ redeem: vi.fn() }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => redeem }));
vi.mock("@/lib/premium.functions", () => ({ redeemPremiumCode: vi.fn() }));
function Status() {
  return <p data-testid="premium-state">{usePremiumStatus()}</p>;
}
beforeEach(() => {
  localStorage.clear();
  forgetActivation();
  redeem.mockReset();
});
afterEach(() => {
  cleanup();
  forgetActivation();
});
describe("Premium requires a successful code check", () => {
  it("does not make a request for free visitors", () => {
    render(
      <>
        <PremiumSession />
        <Status />
      </>,
    );
    expect(redeem).not.toHaveBeenCalled();
    expect(screen.getByTestId("premium-state")).toHaveTextContent("idle");
  });
  it("unlocks extras after the server accepts the saved code", async () => {
    localStorage.setItem("toolbox:premium-code", "TBX-TEST-TEST-TEST");
    redeem.mockResolvedValue({ ok: true });
    render(
      <>
        <PremiumSession />
        <Status />
      </>,
    );
    await waitFor(() => expect(screen.getByTestId("premium-state")).toHaveTextContent("active"));
  });
  it("never unlocks a refused code and removes it", async () => {
    localStorage.setItem("toolbox:premium-code", "TBX-TEST-TEST-TEST");
    redeem.mockResolvedValue({ ok: false });
    render(
      <>
        <PremiumSession />
        <Status />
      </>,
    );
    await waitFor(() => expect(savedCode()).toBeNull());
    expect(screen.getByTestId("premium-state")).toHaveTextContent("idle");
  });
  it("does not unlock an unverified saved code on a failed connection; keeps it for retry", async () => {
    localStorage.setItem("toolbox:premium-code", "TBX-TEST-TEST-TEST");
    redeem.mockRejectedValue(new Error("offline"));
    render(
      <>
        <PremiumSession />
        <Status />
      </>,
    );
    await waitFor(() => expect(screen.getByTestId("premium-state")).toHaveTextContent("idle"));
    expect(redeem).toHaveBeenCalledOnce();
    expect(savedCode()).toBe("TBX-TEST-TEST-TEST");
  });
});
