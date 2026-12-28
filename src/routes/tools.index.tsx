import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, SearchX, X } from "lucide-react";
import { z } from "zod";

import { EmptyState } from "@/components/common/EmptyState";
import { SectionHeading } from "@/components/common/SectionHeading";
import { PageContainer } from "@/components/layout/PageContainer";
import { ToolGrid } from "@/components/tools/ToolGrid";
import { Button } from "@/components/ui/button";
import { brand } from "@/config/brand";
import { registry } from "@/lib/registry";
import { seo } from "@/lib/seo";
import { cn } from "@/lib/utils";
import type { ToolSort } from "@/types/tool";

const searchSchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  sort: z.string().optional(),
});

export const Route = createFileRoute("/tools/")({
  validateSearch: searchSchema,
  head: () => ({
    links: [{ rel: "canonical", href: `${brand.siteUrl}/tools` }],
    meta: seo({
      title: "The Toolbox",
      description: `Browse every tool on ${brand.name}: ${registry.getCategories().map((category) => category.name).join(", ")}. Search, filter and sort to find what you need.`,
    }),
  }),
  component: AllToolsPage,
});

const chipClass =
  "inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40";
const chipOn = "border-transparent bg-foreground text-background";
const chipOff = "bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground";

function AllToolsPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  const query = search.q ?? "";
  const categories = registry.getCategories();
  const activeCategory = categories.find((category) => category.slug === search.category);
  const sort: ToolSort = search.sort === "az" ? "az" : "popular";

  const matched = query.trim() ? registry.searchTools(query) : registry.getAllTools();
  const filtered = activeCategory
    ? matched.filter((tool) => registry.categoriesOf(tool).includes(activeCategory.slug))
    : matched;
  // With a search term and the default sort, keep the best matches first.
  const tools = query.trim() && sort === "popular" ? filtered : registry.sortTools(filtered, sort);

  const keep = {
    ...(query ? { q: query } : {}),
    ...(sort === "az" ? { sort: "az" } : {}),
  };

  function setQuery(value: string) {
    void navigate({
      to: ".",
      search: (prev) => ({ ...prev, q: value || undefined }),
      replace: true,
    });
  }

  return (
    <PageContainer className="py-10 sm:py-14">
      <SectionHeading
        as="h1"
        title="The Toolbox"
        description={`Every tool on ${brand.name} in one place. Search by name, filter by category, or sort the list.`}
      />

      <div className="mt-8 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search tools by name"
            aria-label="Search tools"
            className="h-12 w-full rounded-full border border-input bg-card pl-11 pr-11 text-base text-foreground shadow-card placeholder:text-muted-foreground focus-visible:border-primary focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/30 [&::-webkit-search-cancel-button]:hidden"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div role="group" aria-label="Sort tools" className="inline-flex rounded-full border bg-card p-1">
          {(
            [
              { value: "popular", label: "Most popular" },
              { value: "az", label: "A–Z" },
            ] as const
          ).map((option) => (
            <Link
              key={option.value}
              to="/tools"
              replace
              search={{
                ...(query ? { q: query } : {}),
                ...(activeCategory ? { category: activeCategory.slug } : {}),
                ...(option.value === "az" ? { sort: "az" } : {}),
              }}
              aria-current={sort === option.value ? "true" : undefined}
              className={cn(
                "inline-flex min-h-9 flex-1 items-center justify-center whitespace-nowrap rounded-full px-4 text-sm font-medium transition-colors",
                sort === option.value
                  ? "bg-foreground text-background shadow-card"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {option.label}
            </Link>
          ))}
        </div>
      </div>

      <nav
        aria-label="Filter by category"
        className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
      >
        <Link
          to="/tools"
          replace
          search={keep}
          aria-current={activeCategory ? undefined : "true"}
          className={cn(chipClass, activeCategory ? chipOff : chipOn)}
        >
          All
          <span className="text-xs opacity-80">{registry.getToolCount()}</span>
        </Link>
        {categories.map((category) => {
          const active = activeCategory?.slug === category.slug;
          return (
            <Link
              key={category.slug}
              to="/tools"
              replace
              search={{ ...keep, category: category.slug }}
              aria-current={active ? "true" : undefined}
              className={cn(chipClass, active ? chipOn : chipOff)}
            >
              {category.name}
              <span className="text-xs opacity-80">{registry.getCategoryCount(category.slug)}</span>
            </Link>
          );
        })}
      </nav>

      <p className="mt-6 text-sm text-muted-foreground" aria-live="polite">
        Showing {tools.length} {tools.length === 1 ? "tool" : "tools"}
        {activeCategory ? ` in ${activeCategory.name}` : ""}
        {query.trim() ? ` matching “${query.trim()}”` : ""}
      </p>

      <div className="mt-4">
        {tools.length > 0 ? (
          <ToolGrid tools={tools} />
        ) : (
          <EmptyState
            icon={SearchX}
            title="No tools found"
            description="Nothing matches your search and filter. Try a different word or clear the filters."
            action={
              <Button asChild variant="outline">
                <Link to="/tools" replace>
                  Clear search and filters
                </Link>
              </Button>
            }
          />
        )}
      </div>
    </PageContainer>
  );
}
