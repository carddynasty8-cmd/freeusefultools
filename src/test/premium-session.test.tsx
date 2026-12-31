import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, cleanup } from "@testing-library/react";
import { PremiumSession } from "@/components/premium/PremiumSession";
import { setAccount, usePremiumStatus } from "@/lib/premium";

type Listener = (event: string, session: { user: { id: string; email: string } } | null) => void;
const { check, auth } = vi.hoisted(() => ({
  check: vi.fn(),
  auth: {
    session: null as { user: { id: string; email: string } } | null,
    emit: null as Listener | null,
  },
}));
vi.mock("@tanstack/react-start", () => ({ useServerFn: () => check }));
vi.mock("@/lib/premium.functions", () => ({ getMyPremium: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: {
      onAuthStateChange: (listener: Listener) => {
        auth.emit = listener;
        listener("INITIAL_SESSION", auth.session);
        return { data: { subscription: { unsubscribe: () => undefined } } };
      },
    },
  },
}));

function Status() {
  return <p data-testid="premium-state">{usePremiumStatus()}</p>;
}
const view = () =>
  render(
    <>
      <PremiumSession />
      <Status />
    </>,
  );
const signedIn = { user: { id: "user-1", email: "ada@example.com" } };

beforeEach(() => {
  setAccount(null);
  auth.session = null;
  check.mockReset();
});
afterEach(() => {
  cleanup();
  setAccount(null);
});

describe("Premium requires a signed-in account with a paid order", () => {
  it("does not make a request for signed-out visitors", async () => {
    view();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(check).not.toHaveBeenCalled();
    expect(screen.getByTestId("premium-state")).toHaveTextContent("idle");
  });
  it("unlocks extras after the server confirms the account's purchase", async () => {
    auth.session = signedIn;
    check.mockResolvedValue({ active: true, orders: [] });
    view();
    await waitFor(() => expect(screen.getByTestId("premium-state")).toHaveTextContent("active"));
  });
  it("stays locked for an account without a purchase", async () => {
    auth.session = signedIn;
    check.mockResolvedValue({ active: false, orders: [] });
    view();
    await waitFor(() => expect(check).toHaveBeenCalledOnce());
    await waitFor(() => expect(screen.getByTestId("premium-state")).toHaveTextContent("idle"));
  });
  it("does not unlock when the check fails", async () => {
    auth.session = signedIn;
    check.mockRejectedValue(new Error("offline"));
    view();
    await waitFor(() => expect(check).toHaveBeenCalledOnce());
    await waitFor(() => expect(screen.getByTestId("premium-state")).toHaveTextContent("idle"));
  });
  it("switches Premium off when the account signs out", async () => {
    auth.session = signedIn;
    check.mockResolvedValue({ active: true, orders: [] });
    view();
    await waitFor(() => expect(screen.getByTestId("premium-state")).toHaveTextContent("active"));
    auth.emit?.("SIGNED_OUT", null);
    await waitFor(() => expect(screen.getByTestId("premium-state")).toHaveTextContent("idle"));
  });
});
