import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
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
          search={{ ...search, tool: tool.slug, full: !search.full }}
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
          search={{ ...search, tool: tool.slug, full: false }}
          resetScroll={false}
          className={className}
          aria-label={`Use ${tool.name}`}
          aria-current={active ? "true" : undefined}
        >
          {children}
        </Link>
      )}
      renderBackLink={(children, className) => (
        <Link
          to="/tools"
          search={{
            ...(search.q ? { q: search.q } : {}),
            ...("category" in search && search.category ? { category: search.category } : {}),
            ...("sort" in search && search.sort ? { sort: search.sort } : {}),
          }}
          resetScroll={false}
          className={className}
        >
          {children}
        </Link>
      )}
      toolbar={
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
              className={`rounded-full px-3 py-1.5 text-xs font-medium ${(search.sort === "az" ? "az" : "popular") === option.value ? "bg-foreground text-background" : "bg-card text-muted-foreground"}`}
            >
              {option.label}
            </Link>
          ))}
          {category ? (
            <Link
              to="/tools"
              search={{
                ...(search.q ? { q: search.q } : {}),
                ...(search.sort ? { sort: search.sort } : {}),
              }}
              className="rounded-full border px-3 py-1.5 text-xs"
            >
              All categories
            </Link>
          ) : null}
        </div>
      }
    />
  );
}
