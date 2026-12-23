import { describe, expect, it } from "vitest";
import { brand } from "@/config/brand";
import { registry, getToolFaq } from "@/lib/registry";
import { serializeJsonLd, toolStructuredData } from "@/lib/seo";

describe("tool structured data", () => {
  it("uses the owner's production domain on Vercel", () => {
    expect(brand.siteUrl).toBe("https://freeusefultools.com");
  });
  it("describes every available tool as free and uses the same FAQ as its page", () => {
    for (const tool of registry.getAllTools()) {
      const faq = getToolFaq(tool);
      const url = `${brand.siteUrl}/tools/${tool.slug}`;
      const data = JSON.parse(serializeJsonLd(toolStructuredData(tool, faq, url)));
      expect(data[0]).toMatchObject({ "@type": "WebApplication", name: tool.name, url, isAccessibleForFree: true, offers: { price: "0" } });
      expect(data[1].mainEntity).toEqual(faq.map(item => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })));
      expect(data[0]).not.toHaveProperty("aggregateRating");
    }
  });
  it("does not describe an unavailable tool as a working app", () => {
    expect(toolStructuredData({ name: "Future", description: "Not ready", availability: "coming-soon" }, [], "https://example.com/tools/future")).toEqual([]);
  });
  it("omits FAQ markup when there are no questions", () => {
    expect(toolStructuredData({ name: "Tool", description: "Ready", availability: "available" }, [], "https://example.com/tool")).toHaveLength(1);
  });
  it("escapes script delimiters without changing the JSON value", () => {
    const value = { answer: '</script><script>alert("x")</script> & text' };
    const json = serializeJsonLd(value);
    expect(json).not.toContain("<");
    expect(json).not.toContain(">");
    expect(JSON.parse(json)).toEqual(value);
  });
});
