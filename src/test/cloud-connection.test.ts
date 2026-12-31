import { describe, expect, it } from "vitest";
import { cloudConnection } from "@/lib/cloud-connection";

describe("automatic public account connection", () => {
  const bundled = { url: "https://accounts.example.test", key: "public-key" };
  it("works without manually setting server connection variables", () => {
    expect(cloudConnection({}, bundled)).toEqual(bundled);
  });
  it("preserves paired runtime settings for Cloud previews", () => {
    const runtime = { url: "http://local.example.test", key: "local-public-key" };
    expect(cloudConnection(runtime, bundled)).toEqual(runtime);
  });
  it("never combines a partial override with another project's settings", () => {
    expect(cloudConnection({ url: "https://other.example.test" }, bundled)).toEqual(bundled);
    expect(cloudConnection({ key: "other-key" }, bundled)).toEqual(bundled);
  });
  it("fails closed when no complete connection exists", () => {
    expect(() => cloudConnection({}, {})).toThrow("missing");
  });
});