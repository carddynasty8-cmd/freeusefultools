import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { FolderSearch } from "lucide-react";

import { EmptyState } from "@/components/common/EmptyState";
import { LinkedText } from "@/components/common/LinkedText";
import { PageContainer } from "@/components/layout/PageContainer";
import { ToolBrowser } from "@/components/tools/ToolBrowser";
import { Button } from "@/components/ui/button";
import { brand } from "@/config/brand";
import { registry } from "@/lib/registry";
import { categoryStructuredData, seo, serializeJsonLd } from "@/lib/seo";

export const Route = createFileRoute("/category/$slug")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { q?: string; tool?: string; full?: boolean } => ({
    ...(typeof search["q"] === "string" ? { q: search["q"] } : {}),
    ...(typeof search["tool"] === "string" ? { tool: search["tool"] } : {}),
    ...(search["full"] === true ? { full: true } : {}),
  }),
  loader: ({ params }) => {
    const category = registry.getCategory(params.slug);
    if (!category) throw notFound();
    return {
      name: category.name,
      description: category.description,
      count: registry.getCategoryCount(category.slug),
      url: `${brand.siteUrl}/category/${category.slug}`,
      tools: registry.getToolsByCategory(category.slug).map((tool) => ({
        name: tool.name,
        url: `${brand.siteUrl}/tools/${tool.slug}`,
      })),
    };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? seo({
          title: `${loaderData.name}: ${loaderData.count} Free Online Tools`,
          description: `${loaderData.description} ${loaderData.count} free ${loaderData.name.toLowerCase()} that work in your browser. No sign-up required.`,
        })
      : seo({
          title: "Category not found",
          description: "This category does not exist.",
          noindex: true,
        }),
    links: loaderData ? [{ rel: "canonical", href: loaderData.url }] : [],
    scripts: loaderData
      ? [
          {
            type: "application/ld+json",
            children: serializeJsonLd(
              categoryStructuredData(loaderData, loaderData.tools, loaderData.url),
            ),
          },
        ]
      : [],
  }),
  component: CategoryPage,
  notFoundComponent: CategoryNotFound,
  errorComponent: CategoryNotFound,
});

function CategoryPage() {
  const { slug } = Route.useParams();
  const category = registry.getCategory(slug);
  if (!category) return <CategoryNotFound />;

  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const tools = search.q?.trim()
    ? registry
        .searchTools(search.q)
        .filter((tool) => registry.categoriesOf(tool).includes(category.slug))
    : registry.getToolsByCategory(category.slug);
  return (
    <>
      <ToolBrowser
        title={category.name}
        tools={tools}
        selectedSlug={search.tool}
        query={search.q}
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
            to="/category/$slug"
            params={{ slug }}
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
            to="/category/$slug"
            params={{ slug }}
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
            to="/category/$slug"
            params={{ slug }}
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
      />
      <PageContainer className="py-8 sm:py-12">
        {category.overview?.length || category.tasks?.length ? (
          <section aria-labelledby="about-category" className="mt-14">
            <h2 id="about-category" className="text-2xl font-bold text-foreground">
              What you can do with {category.name}
            </h2>
            {category.overview?.length ? (
              <div className="mt-4 max-w-3xl space-y-3 text-base leading-relaxed text-muted-foreground">
                {category.overview.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            ) : null}
            {category.tasks?.length ? (
              <ul className="mt-6 grid gap-4 md:grid-cols-2">
                {category.tasks.map((task) => (
                  <li key={task.title} className="rounded-2xl border bg-card p-5">
                    <h3 className="text-base font-semibold text-foreground">{task.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      <LinkedText text={task.text} />
                    </p>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        ) : null}
      </PageContainer>
    </>
  );
}

function CategoryNotFound() {
  return (
    <PageContainer className="py-16">
      <EmptyState
        icon={FolderSearch}
        title="We couldn't find that category"
        description="Browse the full list of tools to find what you need."
        action={
          <Button asChild>
            <Link to="/tools">Browse all tools</Link>
          </Button>
        }
      />
    </PageContainer>
  );
}
