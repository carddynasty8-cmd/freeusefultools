import { beforeEach, describe, expect, it, vi } from "vitest";
const { getUser, createClient } = vi.hoisted(() => ({ getUser: vi.fn(), createClient: vi.fn() }));
vi.mock("@supabase/supabase-js", () => ({ createClient }));
import { authenticatedCloud } from "@/lib/cloud-auth.server";

beforeEach(() => {
  vi.clearAllMocks();
  createClient.mockReturnValue({ auth: { getUser } });
});

describe("portable account authentication", () => {
  it("refuses missing and malformed bearers before connecting", async () => {
    for (const header of [null, "Basic value", "Bearer ", "Bearer invalid"]) {
      await expect(authenticatedCloud(header)).rejects.toThrow("Unauthorized");
    }
    expect(createClient).not.toHaveBeenCalled();
  });
  it("refuses a token the account service rejects", async () => {
    getUser.mockResolvedValue({ data: { user: null }, error: new Error("invalid") });
    await expect(authenticatedCloud("Bearer a.b.c")).rejects.toThrow("Unauthorized");
  });
  it("uses the verified account rather than trusting token contents", async () => {
    getUser.mockResolvedValue({ data: { user: { id: "verified-user", email: "buyer@example.test" } }, error: null });
    const caller = await authenticatedCloud("Bearer a.b.c");
    expect(getUser).toHaveBeenCalledWith("a.b.c");
    expect(caller.userId).toBe("verified-user");
    expect(caller.claims.email).toBe("buyer@example.test");
    expect(createClient).toHaveBeenCalledWith(expect.any(String), expect.any(String), expect.objectContaining({
      global: { headers: { Authorization: "Bearer a.b.c" } },
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    }));
  });
});