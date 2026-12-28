import { createFileRoute, Link } from "@tanstack/react-router";
import { MonitorSmartphone, MousePointerClick, ShieldCheck, UserX, Zap } from "lucide-react";

import { CategoryCard } from "@/components/cards/CategoryCard";
import { FeatureCard } from "@/components/cards/FeatureCard";
import { SectionHeading } from "@/components/common/SectionHeading";
import { PageContainer } from "@/components/layout/PageContainer";
import { ToolBrowser } from "@/components/tools/ToolBrowser";
import { brand } from "@/config/brand";
import { registry } from "@/lib/registry";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { category?: string; q?: string; tool?: string; full?: boolean } => ({
    ...(typeof search["category"] === "string" ? { category: search["category"] } : {}),
    ...(typeof search["q"] === "string" ? { q: search["q"] } : {}),
    ...(typeof search["tool"] === "string" ? { tool: search["tool"] } : {}),
    ...(search["full"] === true ? { full: true } : {}),
  }),
  head: () => ({
    links: [{ rel: "canonical", href: `${brand.siteUrl}/` }],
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
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const selectedCategory = search.category ? registry.getCategory(search.category) : undefined;
  const categories = registry.getCategories();
  const matched = search.q?.trim()
    ? registry.searchTools(search.q)
    : registry.sortTools(registry.getAllTools(), "popular");
  const displayedTools = selectedCategory
    ? matched.filter((tool) => registry.categoriesOf(tool).includes(selectedCategory.slug))
    : matched;
  return (
    <>
      <ToolBrowser
        title={selectedCategory?.name ?? "The Toolbox"}
        tools={displayedTools}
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
            to="/"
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
            to="/"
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
            to="/"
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
          <nav
            aria-label="Tool categories"
            className="flex gap-4 overflow-x-auto pb-2 text-xs [scrollbar-width:thin]"
          >
            <Link
              to="/"
              search={{ ...(search.q ? { q: search.q } : {}) }}
              resetScroll={false}
              className={`shrink-0 border-b-2 pb-1 ${!selectedCategory ? "border-primary text-foreground" : "border-transparent text-muted-foreground"}`}
            >
              All tools
            </Link>
            {categories.map((category) => (
              <Link
                key={category.slug}
                to="/"
                search={{ ...(search.q ? { q: search.q } : {}), category: category.slug }}
                resetScroll={false}
                className={`shrink-0 border-b-2 pb-1 ${selectedCategory?.slug === category.slug ? "border-primary text-foreground" : "border-transparent text-muted-foreground"}`}
              >
                {category.name}{" "}
                <span className="opacity-60">{registry.getCategoryCount(category.slug)}</span>
              </Link>
            ))}
          </nav>
        }
      />

      {!selectedCategory && !search.tool && (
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
      )}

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
