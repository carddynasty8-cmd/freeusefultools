import { describe, expect, it } from "vitest";

import { COMPANIONS } from "@/data/companions";
import { linkedSlugs, parseLinkedText } from "@/lib/linked-text";
import { getToolCompanions, registry } from "@/lib/registry";
import { categoryStructuredData } from "@/lib/seo";

describe("linked copy", () => {
  it("splits copy into text and tool links", () => {
    expect(parseLinkedText("Use [[image-resizer]] then [[image-compressor]].")).toEqual([
      { text: "Use " },
      { slug: "image-resizer" },
      { text: " then " },
      { slug: "image-compressor" },
      { text: "." },
    ]);
    expect(parseLinkedText("No links here.")).toEqual([{ text: "No links here." }]);
  });
});

describe("next steps on tool pages", () => {
  it("gives every tool at least one suggestion that links to another real tool", () => {
    for (const tool of registry.getAllTools()) {
      const items = getToolCompanions(tool);
      expect(items.length, tool.slug).toBeGreaterThan(0);
      for (const item of items) {
        const slugs = linkedSlugs(item);
        expect(slugs.length, item).toBeGreaterThan(0);
        for (const slug of slugs) {
          expect(registry.getTool(slug), `${tool.slug} -> ${slug}`).toBeDefined();
          expect(slug, item).not.toBe(tool.slug);
        }
      }
    }
  });

  it("has no suggestions for tools that do not exist", () => {
    for (const slug of Object.keys(COMPANIONS)) {
      expect(registry.getTool(slug), slug).toBeDefined();
    }
  });

  it("links companion tools in both directions", () => {
    const links = (slug: string) => (COMPANIONS[slug] ?? []).flatMap(linkedSlugs);
    expect(links("image-resizer")).toContain("image-compressor");
    expect(links("image-compressor")).toContain("image-resizer");
    expect(links("pdf-merger")).toContain("pdf-splitter");
    expect(links("pdf-splitter")).toContain("pdf-merger");
    expect(links("jpg-to-png")).toContain("png-to-jpg");
    expect(links("png-to-jpg")).toContain("jpg-to-png");
  });

  it("never mentions Premium", () => {
    expect(Object.values(COMPANIONS).flat().join(" ")).not.toMatch(/premium/i);
  });
});

describe("category pages", () => {
  it("gives every category an overview and tasks that link to real tools", () => {
    for (const category of registry.getCategories()) {
      expect(category.overview?.length ?? 0, category.slug).toBeGreaterThan(0);
      expect(category.tasks?.length ?? 0, category.slug).toBeGreaterThan(0);
      const own = registry.getToolsByCategory(category.slug).map((tool) => tool.slug);
      const linked = (category.tasks ?? []).flatMap((task) => linkedSlugs(task.text));
      for (const slug of linked) expect(registry.getTool(slug), slug).toBeDefined();
      // Every tool in the category is reachable from its guide text.
      for (const slug of own) expect(linked, `${category.slug} -> ${slug}`).toContain(slug);
    }
  });

  it("describes the category as a numbered list of its tools", () => {
    const data = categoryStructuredData(
      { name: "Image Tools", description: "Edit images." },
      [
        { name: "A", url: "https://example.com/tools/a" },
        { name: "B", url: "https://example.com/tools/b" },
      ],
      "https://example.com/category/image-tools",
    );
    expect(data["@type"]).toBe("CollectionPage");
    expect(data.mainEntity.numberOfItems).toBe(2);
    expect(data.mainEntity.itemListElement[1]).toMatchObject({ position: 2, name: "B" });
  });
});
