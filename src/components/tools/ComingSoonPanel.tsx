import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Crown, Hammer, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { brand } from "@/config/brand";
import type { Category, Tool } from "@/types/tool";

/**
 * Shown in the workspace slot until a tool is built. It previews what the
 * tool will do and never shows controls that do not work.
 */
export function ComingSoonPanel({ tool, category }: { tool: Tool; category: Category | undefined }) {
  return (
    <section
      aria-labelledby="coming-soon-title"
      className="overflow-hidden rounded-2xl border bg-card shadow-card"
    >
      <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12 lg:p-10">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
            <Hammer className="size-3.5" aria-hidden="true" />
            In development
          </span>
          <h2 id="coming-soon-title" className="mt-4 text-2xl font-bold text-foreground sm:text-3xl">
            {tool.name} is on the way
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            We're building this tool now. It isn't ready to use yet, so there's nothing to try on
            this page. Here's what it will do when it launches.
          </p>
          <p className="mt-5 flex items-start gap-2.5 text-sm text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <span>
              Like every {brand.name} tool, it's designed to run in your browser with no account
              needed.
            </span>
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            {category ? (
              <Button asChild size="lg">
                <Link to="/category/$slug" params={{ slug: category.slug }}>
                  Browse {category.name}
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            ) : null}
            <Button asChild size="lg" variant="outline">
              <Link to="/tools">Explore all tools</Link>
            </Button>
          </div>
        </div>

        <div className="min-w-0 rounded-xl border bg-muted p-5 sm:p-6">
          <h3 className="font-sans text-sm font-semibold tracking-normal text-foreground">
            What it will do
          </h3>
          <ul className="mt-4 space-y-3">
            {tool.capabilities.map((capability) => (
              <li key={capability} className="flex gap-3 text-sm text-foreground">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{capability}</span>
              </li>
            ))}
          </ul>
          {tool.premiumFeatures.length > 0 ? (
            <>
              <h3 className="mt-6 flex items-center gap-1.5 font-sans text-sm font-semibold tracking-normal text-foreground">
                <Crown className="size-4 text-primary" aria-hidden="true" />
                Planned for Premium
              </h3>
              <ul className="mt-3 space-y-2">
                {tool.premiumFeatures.map((feature) => (
                  <li key={feature} className="flex gap-3 text-sm text-muted-foreground">
                    <span
                      className="mt-2 size-1.5 shrink-0 rounded-full bg-primary"
                      aria-hidden="true"
                    />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
}
