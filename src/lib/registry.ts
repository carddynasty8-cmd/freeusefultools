import { brand } from "@/config/brand";
import { CATEGORIES } from "@/data/categories";
import { COMPANIONS } from "@/data/companions";
import { TOOL_GUIDES } from "@/data/tool-guides";
import { TOOLS } from "@/data/tools";
import type { Category, Tool, ToolFaq, ToolSort } from "@/types/tool";

/** Only implemented Lifetime extras affect the public badge; planned metadata does not. */
export function getToolAccessLabel(tool: Pick<Tool, "batchExport" | "lifetimeLimits">) {
  return tool.batchExport || tool.lifetimeLimits ? "Free + Lifetime" : "Free";
}

/** Public pages that are not generated from the registry. */
export const STATIC_PATHS = ["/", "/tools", "/pricing", "/about", "/contact", "/privacy", "/terms"];

export const POPULAR_TOOL_COUNT = 8;

/**
 * Builds every lookup the site needs from the two data lists. Pages never
 * list tools or store counts themselves, so adding an entry to the data is
 * the only step needed to publish a tool everywhere.
 */
export function createRegistry(tools: Tool[], categories: Category[]) {
  const toolsBySlug = new Map(tools.map((tool) => [tool.slug, tool]));
  const categoriesBySlug = new Map(categories.map((category) => [category.slug, category]));
  const orderedCategories = [...categories].sort((a, b) => a.order - b.order);

  const byPopularity = (a: Tool, b: Tool) =>
    b.popularity - a.popularity || a.name.localeCompare(b.name);
  const byName = (a: Tool, b: Tool) => a.name.localeCompare(b.name);

  function categoriesOf(tool: Tool): string[] {
    return [tool.category, ...tool.extraCategories];
  }

  function sortTools(list: Tool[], sort: ToolSort): Tool[] {
    return [...list].sort(sort === "az" ? byName : byPopularity);
  }

  function getToolsByCategory(slug: string): Tool[] {
    return tools.filter((tool) => categoriesOf(tool).includes(slug)).sort(byPopularity);
  }

  function getRelatedTools(slug: string, limit = 4): Tool[] {
    const tool = toolsBySlug.get(slug);
    if (!tool) return [];
    const own = categoriesOf(tool);
    const others = tools.filter((other) => other.slug !== slug);
    const score = (other: Tool) =>
      other.category === tool.category
        ? 2
        : categoriesOf(other).some((category) => own.includes(category))
          ? 1
          : 0;
    return others.sort((a, b) => score(b) - score(a) || byPopularity(a, b)).slice(0, limit);
  }

  function searchTools(query: string, limit?: number): Tool[] {
    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return [];
    const scored: { tool: Tool; score: number }[] = [];
    for (const tool of tools) {
      const name = tool.name.toLowerCase();
      const description = tool.description.toLowerCase();
      const keywords = tool.keywords.map((keyword) => keyword.toLowerCase());
      const categoryNames = categoriesOf(tool).map(
        (slug) => categoriesBySlug.get(slug)?.name.toLowerCase() ?? "",
      );
      let total = 0;
      let matchedAll = true;
      for (const token of tokens) {
        let score = 0;
        if (name.startsWith(token)) score = 100;
        else if (name.includes(token)) score = 60;
        else if (keywords.some((keyword) => keyword.includes(token))) score = 30;
        else if (categoryNames.some((category) => category.includes(token))) score = 20;
        else if (description.includes(token)) score = 10;
        if (score === 0) {
          matchedAll = false;
          break;
        }
        total += score;
      }
      if (matchedAll) scored.push({ tool, score: total });
    }
    const results = scored
      .sort((a, b) => b.score - a.score || byPopularity(a.tool, b.tool))
      .map((entry) => entry.tool);
    return limit === undefined ? results : results.slice(0, limit);
  }

  return {
    getAllTools: () => [...tools],
    getTool: (slug: string) => toolsBySlug.get(slug),
    getCategories: () => orderedCategories,
    getCategory: (slug: string) => categoriesBySlug.get(slug),
    getToolsByCategory,
    getCategoryCount: (slug: string) => getToolsByCategory(slug).length,
    getToolCount: () => tools.length,
    getPopularTools: (limit = POPULAR_TOOL_COUNT) => [...tools].sort(byPopularity).slice(0, limit),
    getRelatedTools,
    searchTools,
    sortTools,
    categoriesOf,
    /** Every public URL path, for the sitemap. Admin is deliberately absent. */
    getSitemapPaths: () => [
      ...STATIC_PATHS,
      ...orderedCategories.map((category) => `/category/${category.slug}`),
      ...tools.map((tool) => `/tools/${tool.slug}`),
    ],
  };
}

export type Registry = ReturnType<typeof createRegistry>;

export const registry = createRegistry(TOOLS, CATEGORIES);

export function accessLabel(tool: Tool): string {
  if (tool.access === "premium") return "Premium";
  if (tool.access === "freemium") return "Free + Premium extras";
  return "Free";
}

/** "What to do next" suggestions for a tool; [[tool-slug]] tokens are links. */
export function getToolCompanions(tool: Tool): string[] {
  return COMPANIONS[tool.slug] ?? [];
}

/** Optional editorial help; tool identity and implementation remain in the catalog. */
export function getToolGuide(tool: Tool) {
  return TOOL_GUIDES[tool.slug];
}

/** The three "how it works" steps, with a default that suits most tools. */
export function getToolSteps(tool: Tool): string[] {
  if (tool.steps) return tool.steps;
  return tool.acceptsFiles
    ? [
        "Add your file by dragging it in or browsing from your device.",
        "Adjust the settings until the preview looks right.",
        "Download the result. Your file never leaves your device.",
      ]
    : [
        "Enter your details or pick from the options.",
        "Fine-tune the settings and watch the result update.",
        "Copy or download the result.",
      ];
}

/** Common questions, generated from the tool's own settings. */
export function getToolFaq(tool: Tool): ToolFaq[] {
  // Every tool is presented as free until paid options are introduced; the
  // catalog's access and premiumFeatures fields are kept for later use.
  const pricing: ToolFaq = {
    question: `Is ${tool.name} free?`,
    answer: `Yes. ${tool.name} is free to use.`,
  };
  const privacy: ToolFaq = tool.acceptsFiles
    ? {
        question: "Are my files uploaded anywhere?",
        answer: `No. ${tool.name} is designed to work entirely in your browser, so your files stay on your device.`,
      }
    : {
        question: "Is what I enter sent anywhere?",
        answer: `No. ${tool.name} is designed to work entirely in your browser.`,
      };
  const faq: ToolFaq[] = [
    pricing,
    {
      question: "Do I need an account?",
      answer: `No. Every tool on ${brand.name} works without registration.`,
    },
    privacy,
  ];
  if (tool.availability === "coming-soon") {
    faq.push({
      question: `When will ${tool.name} be available?`,
      answer: "It's in development. We don't have a release date to share yet.",
    });
  }
  return [...faq, ...(tool.faq ?? [])];
}
