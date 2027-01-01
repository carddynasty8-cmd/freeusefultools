import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { SearchX } from "lucide-react";

import { EmptyState } from "@/components/common/EmptyState";
import { PageContainer } from "@/components/layout/PageContainer";
import { CategoryRail } from "@/components/navigation/CategoryRail";
import { ToolBrowser } from "@/components/tools/ToolBrowser";
import { Button } from "@/components/ui/button";
import { brand } from "@/config/brand";
import { getToolFaq, registry } from "@/lib/registry";
import { seo, serializeJsonLd, toolStructuredData } from "@/lib/seo";

export const Route = createFileRoute("/tools/$slug")({
  validateSearch: (search: Record<string, unknown>): { full?: boolean; q?: string } => ({
    ...(search["full"] === true ? { full: true } : {}),
    ...(typeof search["q"] === "string" ? { q: search["q"] } : {}),
  }),
  loader: ({ params }) => {
    const tool = registry.getTool(params.slug);
    if (!tool) throw notFound();
    // Plain data only: the full entry (with its icon) is read in the component.
    return {
      name: tool.name,
      description: tool.description,
      comingSoon: tool.availability === "coming-soon",
      availability: tool.availability,
      faq: getToolFaq(tool),
      url: `${brand.siteUrl}/tools/${tool.slug}`,
    };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? seo({
          title: `${loaderData.name} – Free Online Tool`,
          description: loaderData.comingSoon
            ? `${loaderData.description} Coming soon to ${brand.name}.`
            : `${loaderData.description} Free to use in your browser. No sign-up required.`,
        })
      : seo({ title: "Tool not found", description: "This tool does not exist.", noindex: true }),
    links: loaderData ? [{ rel: "canonical", href: loaderData.url }] : [],
    scripts: loaderData
      ? toolStructuredData(loaderData, loaderData.faq, loaderData.url).map((data) => ({
          type: "application/ld+json",
          children: serializeJsonLd(data),
        }))
      : [],
  }),
  component: ToolPage,
  notFoundComponent: ToolNotFound,
  errorComponent: ToolError,
});

function ToolPage() {
  const { slug } = Route.useParams();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const tool = registry.getTool(slug);
  if (!tool) return <ToolNotFound />;
  // Only this tool's own category is listed, so each tool page is mostly its own content.
  const category = registry.getCategory(tool.category);
  const searching = Boolean(search.q?.trim());

  return (
    <ToolBrowser
      title={searching ? "The Toolbox" : (category?.name ?? "The Toolbox")}
      toolPage
      expanded={search.full === true}
      tools={
        searching
          ? registry.searchTools(search.q ?? "")
          : category
            ? registry.getToolsByCategory(category.slug)
            : [tool]
      }
      toolbar={
        <CategoryRail activeKey={tool.category}>
          <Link to="/tools" className="category-tab">
            All tools
            <span className="category-tab-count">{registry.getToolCount()}</span>
          </Link>
          {registry.getCategories().map((item) => (
            <Link
              key={item.slug}
              to="/category/$slug"
              params={{ slug: item.slug }}
              data-selected={item.slug === tool.category}
              className="category-tab"
            >
              {item.name}
              <span className="category-tab-count">{registry.getCategoryCount(item.slug)}</span>
            </Link>
          ))}
        </CategoryRail>
      }
      selectedSlug={tool.slug}
      query={search.q}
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
      renderToolLink={(entry, children, className, active) => (
        <Link
          to="/tools/$slug"
          params={{ slug: entry.slug }}
          search={{ ...(search.q ? { q: search.q } : {}) }}
          resetScroll={false}
          className={className}
          aria-label={`Use ${entry.name}`}
          aria-current={active ? "true" : undefined}
        >
          {children}
        </Link>
      )}
      renderExpandLink={(entry, children, className) => (
        <Link
          to="/tools/$slug"
          params={{ slug: entry.slug }}
          search={{
            ...(search.q ? { q: search.q } : {}),
            ...(search.full ? {} : { full: true }),
          }}
          resetScroll={false}
          className={className}
          aria-label={search.full ? "Collapse tool" : "Expand tool"}
        >
          {children}
        </Link>
      )}
    />
  );
}

function ToolNotFound() {
  return (
    <PageContainer className="py-16">
      <EmptyState
        icon={SearchX}
        title="We couldn't find that tool"
        description="It may have been renamed or removed. Browse the full list to find what you need."
        action={
          <Button asChild>
            <Link to="/tools">Browse all tools</Link>
          </Button>
        }
      />
    </PageContainer>
  );
}

function ToolError() {
  return (
    <PageContainer className="py-16">
      <EmptyState
        icon={SearchX}
        title="This tool page didn't load"
        description="Something went wrong. Please try again, or browse the full list of tools."
        action={
          <Button asChild>
            <Link to="/tools">Browse all tools</Link>
          </Button>
        }
      />
    </PageContainer>
  );
}
