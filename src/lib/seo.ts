import { brand } from "@/config/brand";

interface SeoInput {
  /** Page title without the brand suffix. */
  title: string;
  description: string;
  /** Hide the page from search engines. */
  noindex?: boolean;
}

/** Title, description and social sharing tags for a route's head(). */
export function seo({ title, description, noindex }: SeoInput) {
  const fullTitle = title.includes(brand.name) ? title : `${title} | ${brand.name}`;
  return [
    { title: fullTitle },
    { name: "description", content: description },
    { property: "og:title", content: fullTitle },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: brand.name },
    { name: "twitter:card", content: "summary" },
    { name: "twitter:title", content: fullTitle },
    { name: "twitter:description", content: description },
    ...(noindex ? [{ name: "robots", content: "noindex, nofollow" }] : []),
  ];
}

/** Escape HTML-significant characters before embedding JSON in a script. */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
}

/** Describes only real, available tools; no invented ratings or reviews. */
export function toolStructuredData(
  tool: { name: string; description: string; availability: string },
  faq: { question: string; answer: string }[],
  url: string,
) {
  if (tool.availability !== "available") return [];
  return [{
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "@id": `${url}#application`,
    name: tool.name,
    description: tool.description,
    url,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript and a modern web browser.",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  }, ...(faq.length ? [{
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    url,
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  }] : [])];
}

/** Describes a category page as a list of its tools. */
export function categoryStructuredData(
  category: { name: string; description: string },
  tools: { name: string; url: string }[],
  url: string,
) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#collection`,
    name: category.name,
    description: category.description,
    url,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: tools.length,
      itemListElement: tools.map((tool, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: tool.name,
        url: tool.url,
      })),
    },
  };
}
