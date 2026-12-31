import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { AccessBadge, StatusBadge } from "@/components/common/AccessBadge";
import { BatchExportBadge } from "@/components/common/BatchExportBadge";
import { buttonVariants } from "@/components/ui/button";
import type { Tool } from "@/types/tool";

export function ToolCard({ tool }: { tool: Tool }) {
  const Icon = tool.icon;
  return (
    <Link
      to="/tools/$slug"
      params={{ slug: tool.slug }}
      className="group flex h-full flex-col rounded-3xl border border-border/60 bg-card p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-transparent hover:bg-brand-gradient hover:shadow-card-hover focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-foreground transition-colors group-hover:bg-primary-foreground/15 group-hover:text-primary-foreground">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <ArrowUpRight
          className="size-4 text-primary-foreground opacity-0 transition-opacity group-hover:opacity-100"
          aria-hidden="true"
        />
      </div>
      <h3 className="mt-4 text-lg font-semibold text-foreground transition-colors group-hover:text-primary-foreground">
        {tool.name}
      </h3>
      <p className="mt-1 flex-1 text-sm leading-relaxed text-muted-foreground transition-colors group-hover:text-primary-foreground/85">
        {tool.description}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        <BatchExportBadge tool={tool} />
        <AccessBadge
          access={tool.access}
          className="group-hover:border-primary-foreground/40 group-hover:bg-primary-foreground/15 group-hover:text-primary-foreground"
        />
        {tool.availability === "coming-soon" ? (
          <StatusBadge availability={tool.availability} />
        ) : null}
      </div>
      <span
        className={buttonVariants({
          className:
            "mt-4 w-full group-hover:border-transparent group-hover:bg-foreground group-hover:bg-none group-hover:text-background",
          variant: tool.availability === "available" ? "default" : "outline",
        })}
      >
        {tool.availability === "available" ? "Use tool" : "View details"}
        <ArrowUpRight className="size-4" aria-hidden="true" />
      </span>
    </Link>
  );
}
