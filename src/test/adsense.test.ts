import { describe, expect, it } from "vitest";
import { isAdSenseExcludedPath, shouldLoadAdSense } from "@/lib/adsense";

describe("AdSense page exclusions", () => {
  it("excludes sign-in, admin, premium, password reset, and account paths", () => {
    for (const path of [
      "/auth",
      "/admin",
      "/admin/subscriptions",
      "/premium",
      "/reset-password",
      "/account",
    ]) {
      expect(isAdSenseExcludedPath(path)).toBe(true);
      expect(shouldLoadAdSense([{ pathname: path, status: "success" }])).toBe(false);
    }
  });

  it("excludes root 404, route-level 404, and error matches", () => {
    expect(
      shouldLoadAdSense([{ pathname: "/does-not-exist", status: "success", _notFound: true }]),
    ).toBe(false);
    expect(
      shouldLoadAdSense([
        { pathname: "/", status: "success" },
        { pathname: "/tools/not-a-tool", status: "notFound" },
      ]),
    ).toBe(false);
    expect(
      shouldLoadAdSense([
        { pathname: "/", status: "success" },
        { pathname: "/tools/background-remover", status: "error" },
      ]),
    ).toBe(false);
  });

  it("allows AdSense on normal content pages", () => {
    for (const path of [
      "/",
      "/tools",
      "/tools/background-remover",
      "/category/image-tools",
      "/about",
      "/privacy",
      "/terms",
      "/contact",
      "/pricing",
    ]) {
      expect(isAdSenseExcludedPath(path)).toBe(false);
      expect(
        shouldLoadAdSense([
          { pathname: "/", status: "success" },
          { pathname: path, status: "success" },
        ]),
      ).toBe(true);
    }
  });
});