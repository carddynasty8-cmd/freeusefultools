import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { CategoryRail } from "@/components/navigation/CategoryRail";
import { ToolBrowser } from "@/components/tools/ToolBrowser";
import { brand } from "@/config/brand";
import { registry } from "@/lib/registry";
import { seo } from "@/lib/seo";
const searchSchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  sort: z.string().optional(),
  tool: z.string().optional(),
  full: z.boolean().optional(),
});

export const Route = createFileRoute("/tools/")({
  validateSearch: searchSchema,
  head: () => ({
    links: [{ rel: "canonical", href: `${brand.siteUrl}/tools` }],
    meta: seo({
      title: "The Toolbox",
      description: `Browse every tool on ${brand.name}: ${registry
        .getCategories()
        .map((category) => category.name)
        .join(", ")}. Search, filter and sort to find what you need.`,
    }),
  }),
  component: AllToolsPage,
});

function AllToolsPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const listSearch = { ...search };
  delete listSearch.full;
  const query = search.q ?? "";
  const category = search.category ? registry.getCategory(search.category) : undefined;
  const matched = query.trim() ? registry.searchTools(query) : registry.getAllTools();
  const filtered = category
    ? matched.filter((tool) => registry.categoriesOf(tool).includes(category.slug))
    : matched;
  const tools =
    query.trim() && search.sort !== "az"
      ? filtered
      : registry.sortTools(filtered, search.sort === "az" ? "az" : "popular");
  return (
    <ToolBrowser
      title={category?.name ?? "The Toolbox"}
      tools={tools}
      selectedSlug={search.tool}
      query={query}
      expanded={search.full === true}
      onQuery={(q) => {
        void navigate({
          to: ".",
          search: (prev) => {
            const next = { ...prev };
            if (q) next.q = q;
            else delete next.q;
            return next;
          },
          replace: true,
          resetScroll: false,
        });
      }}
      renderExpandLink={(tool, children, className) => (
        <Link
          to="/tools"
          search={{ ...listSearch, tool: tool.slug, ...(search.full ? {} : { full: true }) }}
          resetScroll={false}
          className={className}
          aria-label={search.full ? "Collapse tool" : "Expand tool"}
        >
          {children}
        </Link>
      )}
      renderToolLink={(tool, children, className, active) => (
        <Link
          to="/tools"
          search={{ ...listSearch, tool: tool.slug }}
          resetScroll={false}
          className={className}
          aria-label={`Use ${tool.name}`}
          aria-current={active ? "true" : undefined}
        >
          {children}
        </Link>
      )}
      toolbar={
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2" aria-label="Sort tools">
            {[
              { value: "popular", label: "Most popular" },
              { value: "az", label: "A–Z" },
            ].map((option) => (
              <Link
                key={option.value}
                to="/tools"
                search={{ ...search, sort: option.value }}
                resetScroll={false}
                className={`inline-flex min-h-11 items-center rounded-full px-4 py-2 text-xs font-medium ${(search.sort === "az" ? "az" : "popular") === option.value ? "bg-foreground text-background" : "bg-card text-muted-foreground"}`}
              >
                {option.label}
              </Link>
            ))}
          </div>
          <CategoryRail activeKey={category?.slug ?? "all"}>
            <Link
              to="/tools"
              search={{
                ...(search.q ? { q: search.q } : {}),
                ...(search.sort ? { sort: search.sort } : {}),
              }}
              resetScroll={false}
              aria-current={!category ? "true" : undefined}
              data-selected={!category}
              className="category-tab"
            >
              All tools
            </Link>
            {registry.getCategories().map((item) => (
              <Link
                key={item.slug}
                to="/tools"
                search={{
                  ...(search.q ? { q: search.q } : {}),
                  ...(search.sort ? { sort: search.sort } : {}),
                  category: item.slug,
                }}
                resetScroll={false}
                aria-current={category?.slug === item.slug ? "true" : undefined}
                data-selected={category?.slug === item.slug}
                className="category-tab"
              >
                {item.name}
                <span className="category-tab-count">{registry.getCategoryCount(item.slug)}</span>
              </Link>
            ))}
          </CategoryRail>
        </div>
      }
    />
  );
}
