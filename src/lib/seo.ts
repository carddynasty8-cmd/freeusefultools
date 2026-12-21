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
