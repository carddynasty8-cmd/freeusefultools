import { toolImplementations } from "@/components/tools/implementations";
import { Star } from "lucide-react";
import { describe, expect, it } from "vitest";

import { CATEGORIES } from "@/data/categories";
import { TOOLS } from "@/data/tools";
import { createRegistry, getToolAccessLabel, getToolFaq, registry } from "@/lib/registry";
import type { Tool } from "@/types/tool";

describe("tool registry data", () => {
  it("has 88 unique tools with unique slugs", () => {
    expect(TOOLS).toHaveLength(88);
    expect(new Set(TOOLS.map((tool) => tool.slug)).size).toBe(88);
  });

  it("only uses categories that exist", () => {
    const slugs = new Set(CATEGORIES.map((category) => category.slug));
    for (const tool of TOOLS) {
      for (const category of registry.categoriesOf(tool)) expect(slugs.has(category)).toBe(true);
    }
  });

  it("lists the specified number of tools in each focused category", () => {
    expect(registry.getCategories().map((category) => category.slug)).toEqual([
      "image-tools",
      "pdf-tools",
      "design-tools",
      "creator-tools",
      "text-tools",
      "calculators",
      "file-converters",
      "utilities",
    ]);
    expect(registry.getCategoryCount("image-tools")).toBe(18);
    expect(registry.getCategoryCount("design-tools")).toBe(11);
    expect(registry.getCategoryCount("creator-tools")).toBe(9);
    // Four image converters + SVG to PNG, shared with Design Tools
    expect(registry.getCategoryCount("file-converters")).toBe(5);
    expect(registry.getCategoryCount("utilities")).toBe(5);
    expect(registry.getCategoryCount("pdf-tools")).toBe(12);
    expect(registry.getCategoryCount("text-tools")).toBe(15);
    expect(registry.getCategoryCount("calculators")).toBe(14);
  });

  it("shows SVG to PNG once, in both Design Tools and File Converters", () => {
    const inDesign = registry.getToolsByCategory("design-tools").map((tool) => tool.slug);
    const inConverters = registry.getToolsByCategory("file-converters").map((tool) => tool.slug);
    expect(inDesign).toContain("svg-to-png");
    expect(inConverters).toContain("svg-to-png");
  });

  it("puts the eight specified tools on the homepage by popularity rank", () => {
    expect(
      registry
        .getPopularTools()
        .map((tool) => tool.name)
        .sort(),
    ).toEqual(
      [
        "Background Remover",
        "Image Compressor",
        "Image Resizer",
        "Image Converter",
        "Color Palette Generator",
        "QR Code Generator",
        "Pattern Generator",
        "Sticker Sheet Maker",
      ].sort(),
    );
  });

  it("only marks implemented tools as available", () => {
    expect(
      TOOLS.filter((tool) => tool.availability === "available").map((tool) => tool.slug).sort(),
    ).toEqual(Object.keys(toolImplementations).sort());
  });
});

describe("implemented Lifetime access labels", () => {
  it("keeps tools with no implemented Lifetime extras labelled Free", () => {
    expect(getToolAccessLabel({})).toBe("Free");
    expect(getToolAccessLabel(registry.getTool("qr-code-generator")!)).toBe("Free");
    expect(getToolAccessLabel(registry.getTool("sticker-sheet-maker")!)).toBe("Free");
  });
  it("labels batch export tools Free + Lifetime", () => {
    for (const tool of TOOLS.filter((tool) => tool.batchExport)) {
      expect(getToolAccessLabel(tool), tool.slug).toBe("Free + Lifetime");
    }
  });
  it("labels higher-limit PDF tools Free + Lifetime even without a batch badge", () => {
    for (const slug of ["pdf-to-jpg", "pdf-merger", "pdf-compressor"]) {
      expect(getToolAccessLabel(registry.getTool(slug)!)).toBe("Free + Lifetime");
    }
    expect(getToolAccessLabel(registry.getTool("pdf-splitter")!)).toBe("Free");
  });
});

describe("search", () => {
  it("finds tools by name, description and category", () => {
    expect(registry.searchTools("qr")[0]?.slug).toBe("qr-code-generator");
    expect(registry.searchTools("transparent").map((tool) => tool.slug)).toContain(
      "background-remover",
    );
    expect(registry.searchTools("utilities")).toHaveLength(5);
  });

  it("finds tools through the new category names", () => {
    expect(registry.searchTools("text data")).toHaveLength(15);
    expect(registry.searchTools("everyday calculators")).toHaveLength(14);
    for (const tool of registry.getToolsByCategory("pdf-tools")) {
      expect(registry.searchTools("pdf tools").map((match) => match.slug)).toContain(tool.slug);
    }
  });

  it("returns nothing for an empty or unmatched query", () => {
    expect(registry.searchTools("  ")).toEqual([]);
    expect(registry.searchTools("zzzzqqq")).toEqual([]);
  });
});

describe("adding a tool", () => {
  const newTool: Tool = {
    slug: "meme-maker",
    name: "Meme Maker",
    description: "Add captions to pictures.",
    icon: Star,
    category: "creator-tools",
    extraCategories: [],
    popularity: 1000,
    availability: "available",
    access: "freemium",
    premiumFeatures: ["High-resolution export"],
    keywords: ["caption"],
    capabilities: ["Add text"],
    acceptsFiles: true,
  };
  const extended = createRegistry([...TOOLS, newTool], CATEGORIES);

  it("appears everywhere from the single registry entry", () => {
    expect(extended.getToolCount()).toBe(89);
    expect(extended.getAllTools().map((tool) => tool.slug)).toContain("meme-maker");
    expect(extended.getTool("meme-maker")?.name).toBe("Meme Maker");
    expect(extended.getCategoryCount("creator-tools")).toBe(10);
    expect(extended.getToolsByCategory("creator-tools").map((tool) => tool.slug)).toContain(
      "meme-maker",
    );
    expect(extended.searchTools("meme")[0]?.slug).toBe("meme-maker");
    expect(extended.getPopularTools()[0]?.slug).toBe("meme-maker");
    expect(extended.getRelatedTools("pattern-generator", 10).map((tool) => tool.slug)).toContain(
      "meme-maker",
    );
    expect(extended.getSitemapPaths()).toContain("/tools/meme-maker");
  });

  it("can be available to everyone while some features need Premium", () => {
    const tool = extended.getTool("meme-maker");
    expect(tool?.availability).toBe("available");
    expect(tool?.access).toBe("freemium");
    expect(tool?.premiumFeatures).toEqual(["High-resolution export"]);
    expect(getToolFaq(newTool)[0]?.answer).toBe("Yes. Meme Maker is free to use.");
  });

  it("never mentions Premium in any tool's questions", () => {
    for (const tool of registry.getAllTools()) {
      const text = getToolFaq(tool)
        .map((item) => `${item.question} ${item.answer}`)
        .join(" ");
      expect(text, tool.slug).not.toMatch(/premium/i);
    }
  });
});

describe("related tools and sitemap", () => {
  it("never relates a tool to itself and prefers its own category", () => {
    const related = registry.getRelatedTools("image-resizer");
    expect(related).toHaveLength(4);
    expect(related.map((tool) => tool.slug)).not.toContain("image-resizer");
    expect(related.every((tool) => tool.category === "image-tools")).toBe(true);
  });

  it("lists every public page and never the admin area", () => {
    const paths = registry.getSitemapPaths();
    expect(paths).toHaveLength(7 + 8 + 88);
    expect(paths.some((path) => path.startsWith("/admin"))).toBe(false);
    for (const category of CATEGORIES) {
      expect(paths).toContain(`/category/${category.slug}`);
    }
  });
});
