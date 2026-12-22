import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, MonitorSmartphone, MousePointerClick, ShieldCheck, UserX, Zap } from "lucide-react";

import { CategoryCard } from "@/components/cards/CategoryCard";
import { FeatureCard } from "@/components/cards/FeatureCard";
import { SectionHeading } from "@/components/common/SectionHeading";
import { PageContainer } from "@/components/layout/PageContainer";
import { SearchField } from "@/components/search/SearchTrigger";
import { ToolGrid } from "@/components/tools/ToolGrid";
import { Button } from "@/components/ui/button";
import { brand } from "@/config/brand";
import { registry } from "@/lib/registry";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { category?: string } =>
    typeof search["category"] === "string" ? { category: search["category"] } : {},
  head: () => ({
    meta: seo({
      title: `${brand.name}: free online tools for images, design and files`,
      description: brand.description,
    }),
  }),
  component: HomePage,
});

const REASONS = [
  {
    icon: Zap,
    title: "Free tools, available instantly",
    description: "Open a tool and get started. No waiting, no downloads, no installs.",
  },
  {
    icon: UserX,
    title: "No account required",
    description: "Basic tools work without registration. Just open one and use it.",
  },
  {
    icon: ShieldCheck,
    title: "Private, browser-based processing",
    description: "Tools are designed to work on your device, so your files stay with you.",
  },
  {
    icon: MousePointerClick,
    title: "Simple, easy-to-use interfaces",
    description: "Every tool follows the same clear layout, so there's nothing new to learn.",
  },
  {
    icon: MonitorSmartphone,
    title: "Works on desktop and mobile",
    description: "Use the same tools on your computer, tablet or phone.",
  },
];

function HomePage() {
  const { category: categorySlug } = Route.useSearch();
  const selectedCategory = categorySlug ? registry.getCategory(categorySlug) : undefined;
  const popular = registry.getPopularTools();
  const displayedTools = selectedCategory ? registry.getToolsByCategory(selectedCategory.slug) : popular;
  const categories = registry.getCategories();
  const availableTool = popular.find((tool) => tool.availability === "available");

  return (
    <>
      <section className="border-b bg-muted">
        <PageContainer className="py-16 text-center sm:py-24">
          <p className="mx-auto inline-flex items-center rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
            {registry.getToolCount()} tools across {categories.length} categories
          </p>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold text-foreground sm:text-5xl lg:text-6xl">
            Everything you need. <span className="text-primary">All in one place.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-muted-foreground">
            {brand.description}
          </p>
          <div className="mx-auto mt-8 max-w-xl">
            <SearchField size="lg" />
          </div>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            {availableTool ? (
              <Button asChild size="lg">
                <Link to="/tools/$slug" params={{ slug: availableTool.slug }}>
                  Use {availableTool.name}
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            ) : null}
            <Button asChild size="lg">
              <Link to="/tools">
                Explore The Toolbox
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href="#popular">Popular Tools</a>
            </Button>
          </div>
        </PageContainer>
      </section>

      <section id="popular" className="scroll-mt-20 pt-8 sm:pt-12">
        <PageContainer>
          <nav aria-label="Tool categories" className="mb-10">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Browse categories</p>
              <p className="text-xs text-muted-foreground sm:hidden">Swipe to browse</p>
            </div>
            <div className="overflow-x-auto border-b border-border">
            <ul className="flex w-max min-w-full">
              <li className="shrink-0 sm:flex-1">
                <Link
                  to="/"
                  search={{}}
                  resetScroll={false}
                  aria-current={!selectedCategory ? "true" : undefined}
                  className={`flex min-h-14 items-center justify-center gap-2.5 whitespace-nowrap border-b-2 px-5 py-4 text-sm font-medium transition-colors hover:border-primary hover:bg-accent/40 hover:text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${!selectedCategory ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}
                >
                  Popular
                </Link>
              </li>
              {categories.map((category) => {
                const Icon = category.icon;
                return (
                  <li key={category.slug} className="shrink-0 sm:flex-1">
                    <Link
                      to="/"
                      search={{ category: category.slug }}
                      resetScroll={false}
                      aria-current={selectedCategory?.slug === category.slug ? "true" : undefined}
                      className={`flex min-h-14 items-center justify-center gap-2.5 whitespace-nowrap border-b-2 px-5 py-4 text-sm font-medium transition-colors hover:border-primary hover:bg-accent/40 hover:text-primary focus-visible:border-primary focus-visible:text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${selectedCategory?.slug === category.slug ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}
                    >
                      <Icon className="size-4 shrink-0" aria-hidden="true" />
                      {category.name}
                      <span className="rounded-md bg-muted px-1.5 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">
                        {registry.getCategoryCount(category.slug)}
                        <span className="sr-only"> tools</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            </div>
          </nav>
          <SectionHeading
            title={selectedCategory?.name ?? "Popular tools"}
            description={selectedCategory?.description ?? "The tools people reach for most."}
            action={
              <Button asChild variant="ghost">
                <Link to="/tools">
                  View all tools
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            }
          />
          <div className="mt-8">
            <ToolGrid tools={displayedTools} />
          </div>
        </PageContainer>
      </section>

      <section className="pt-16 sm:pt-20">
        <PageContainer>
          <SectionHeading
            title="Browse by category"
            description="Find the right tool for the job."
          />
          <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <li key={category.slug}>
                <CategoryCard
                  category={category}
                  count={registry.getCategoryCount(category.slug)}
                />
              </li>
            ))}
          </ul>
        </PageContainer>
      </section>

      <section className="pt-16 sm:pt-20">
        <PageContainer>
          <SectionHeading
            title={`Why use ${brand.name}`}
            description="Useful tools without the usual friction."
          />
          <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {REASONS.map((reason) => (
              <li key={reason.title}>
                <FeatureCard {...reason} />
              </li>
            ))}
          </ul>
        </PageContainer>
      </section>
    </>
  );
}
