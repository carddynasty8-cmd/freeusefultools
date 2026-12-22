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
  const popular = registry.getPopularTools();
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
                Explore Tools
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href="#popular">Popular Tools</a>
            </Button>
          </div>
        </PageContainer>
      </section>

      <section id="popular" className="scroll-mt-20 pt-16 sm:pt-20">
        <PageContainer>
          <nav aria-label="Tool categories" className="mb-8 border-b pb-6">
            <ul className="flex flex-wrap gap-2">
              {categories.map((category) => {
                const Icon = category.icon;
                return (
                  <li key={category.slug}>
                    <Link
                      to="/category/$slug"
                      params={{ slug: category.slug }}
                      className="inline-flex min-h-11 items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-accent hover:text-primary focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40"
                    >
                      <Icon className="size-4 shrink-0 text-primary" aria-hidden="true" />
                      {category.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          <SectionHeading
            title="Popular tools"
            description="The tools people reach for most."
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
            <ToolGrid tools={popular} />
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
