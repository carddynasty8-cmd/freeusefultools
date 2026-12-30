import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { brand } from "@/config/brand";

const contactSource = readFileSync("src/routes/contact.tsx", "utf8");

describe("contact page", () => {
  it("shows the owner's real email address, not a placeholder", () => {
    expect(brand.contactEmail).toBe("carddynasty8@gmail.com");
    expect(brand.contactEmail).not.toMatch(/\.example$/);
  });

  it("keeps the sections that make it a real page for search engines", () => {
    for (const heading of [
      "What to send us",
      "Helpful details for a bug report",
      "Private by design",
      "Elsewhere on the site",
    ]) {
      expect(contactSource, heading).toContain(heading);
    }
    expect((contactSource.match(/<section>/g) ?? []).length).toBeGreaterThanOrEqual(4);
  });

  it("uses the owner's chosen privacy wording", () => {
    expect(contactSource).toContain("Your files never leave your device.");
  });
});
