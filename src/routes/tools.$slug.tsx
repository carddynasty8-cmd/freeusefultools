import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, SearchX } from "lucide-react";

import { EmptyState } from "@/components/common/EmptyState";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { PageContainer } from "@/components/layout/PageContainer";
import { ComingSoonPanel } from "@/components/tools/ComingSoonPanel";
import { getToolImplementation } from "@/components/tools/implementations";
import { HowItWorks, NextSteps, RelatedTools, ToolFaq } from "@/components/tools/ToolInfoSections";
import { ToolPageHeader } from "@/components/tools/ToolPageHeader";
import { Button } from "@/components/ui/button";
import { brand } from "@/config/brand";
import { getToolCompanions, getToolFaq, getToolSteps, registry } from "@/lib/registry";
import { seo, serializeJsonLd, toolStructuredData } from "@/lib/seo";

export const Route = createFileRoute("/tools/$slug")({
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
    scripts: loaderData ? toolStructuredData(loaderData, loaderData.faq, loaderData.url).map((data) => ({
      type: "application/ld+json",
      children: serializeJsonLd(data),
    })) : [],
  }),
  component: ToolPage,
  notFoundComponent: ToolNotFound,
  errorComponent: ToolError,
});

function ToolPage() {
  const { slug } = Route.useParams();
  const tool = registry.getTool(slug);
  if (!tool) return <ToolNotFound />;

  const category = registry.getCategory(tool.category);
  const Implementation = getToolImplementation(tool);
  const comingSoon = !Implementation;

  return (
    <PageContainer className="py-8 sm:py-12">
      <Link
        to="/tools"
        className="mb-5 inline-flex min-h-10 items-center gap-2 rounded-full bg-secondary px-4 text-sm font-medium text-secondary-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        All tools
      </Link>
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
          ...(category
            ? [
                {
                  label: category.name,
                  link: (children: React.ReactNode, className: string) => (
                    <Link to="/category/$slug" params={{ slug: category.slug }} className={className}>
                      {children}
                    </Link>
                  ),
                },
              ]
            : []),
          { label: tool.name },
        ]}
      />

      <div className="mt-6">
        <ToolPageHeader tool={tool} />
      </div>

      <div className="mt-8">
        {Implementation ? (
          <Implementation tool={tool} />
        ) : (
          <ComingSoonPanel tool={tool} category={category} />
        )}
      </div>

      <div className="mt-14 space-y-14">
        <HowItWorks
          title={comingSoon ? "How it will work" : `How to use ${tool.name}`}
          steps={getToolSteps(tool)}
        />
        <NextSteps title={`What to do after using ${tool.name}`} items={getToolCompanions(tool)} />
        <ToolFaq items={getToolFaq(tool)} />
        <RelatedTools tools={registry.getRelatedTools(tool.slug)} />
      </div>
    </PageContainer>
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
