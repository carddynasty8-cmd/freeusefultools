import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { FolderSearch } from "lucide-react";

import { EmptyState } from "@/components/common/EmptyState";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { PageContainer } from "@/components/layout/PageContainer";
import { ToolGrid } from "@/components/tools/ToolGrid";
import { Button } from "@/components/ui/button";
import { brand } from "@/config/brand";
import { registry } from "@/lib/registry";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/category/$slug")({
  loader: ({ params }) => {
    const category = registry.getCategory(params.slug);
    if (!category) throw notFound();
    return {
      name: category.name,
      description: category.description,
      count: registry.getCategoryCount(category.slug),
    };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? seo({
          title: `${loaderData.name}: ${loaderData.count} free online tools`,
          description: `${loaderData.description} Browse ${loaderData.count} ${loaderData.name.toLowerCase()} on ${brand.name}.`,
        })
      : seo({
          title: "Category not found",
          description: "This category does not exist.",
          noindex: true,
        }),
  }),
  component: CategoryPage,
  notFoundComponent: CategoryNotFound,
  errorComponent: CategoryNotFound,
});

function CategoryPage() {
  const { slug } = Route.useParams();
  const category = registry.getCategory(slug);
  if (!category) return <CategoryNotFound />;

  const Icon = category.icon;
  const tools = registry.getToolsByCategory(category.slug);
  const others = registry.getCategories().filter((other) => other.slug !== category.slug);

  return (
    <PageContainer className="py-8 sm:py-12">
      <Breadcrumbs
        items={[
          {
            label: "Home",
            link: (children, className) => (
              <Link to="/" className={className}>
                {children}
              </Link>
            ),
          },
          {
            label: "All Tools",
            link: (children, className) => (
              <Link to="/tools" className={className}>
                {children}
              </Link>
            ),
          },
          { label: category.name },
        ]}
      />

      <header className="mt-6 grid grid-cols-[auto_minmax(0,1fr)] items-start gap-4 sm:gap-5">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground sm:size-14">
          <Icon className="size-6 sm:size-7" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h1 className="text-3xl font-bold text-foreground sm:text-4xl">{category.name}</h1>
          <p className="mt-2 max-w-2xl text-base text-muted-foreground sm:text-lg">
            {category.description}
          </p>
          <p className="mt-3 text-sm font-medium text-muted-foreground">
            {tools.length} {tools.length === 1 ? "tool" : "tools"}
          </p>
        </div>
      </header>

      <div className="mt-8">
        {tools.length > 0 ? (
          <ToolGrid tools={tools} />
        ) : (
          <EmptyState
            icon={FolderSearch}
            title="No tools here yet"
            description="Tools in this category are on the way."
            action={
              <Button asChild variant="outline">
                <Link to="/tools">Browse all tools</Link>
              </Button>
            }
          />
        )}
      </div>

      <section aria-labelledby="other-categories" className="mt-14">
        <h2 id="other-categories" className="text-xl font-bold text-foreground">
          Other categories
        </h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {others.map((other) => (
            <li key={other.slug}>
              <Link
                to="/category/$slug"
                params={{ slug: other.slug }}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                {other.name}
                <span className="text-xs text-muted-foreground">
                  {registry.getCategoryCount(other.slug)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </PageContainer>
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
