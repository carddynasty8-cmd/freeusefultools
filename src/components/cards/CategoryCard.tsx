import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import type { Category } from "@/types/tool";

export function CategoryCard({ category, count }: { category: Category; count: number }) {
  const Icon = category.icon;
  return (
    <Link
      to="/category/$slug"
      params={{ slug: category.slug }}
      className="group flex h-full flex-col rounded-3xl border border-border/60 bg-card p-6 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-card-hover focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
          {count} {count === 1 ? "tool" : "tools"}
        </span>
      </div>
      <h3 className="mt-4 text-lg font-semibold text-foreground">{category.name}</h3>
      <p className="mt-1 flex-1 text-sm leading-relaxed text-muted-foreground">
        {category.description}
      </p>
      <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
        Browse {category.name.toLowerCase()}
        <ArrowRight
          className="size-4 transition-transform group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </span>
    </Link>
  );
}
