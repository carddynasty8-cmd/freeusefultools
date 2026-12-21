import { Check } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface PricingCardProps {
  name: string;
  price: string;
  period?: string;
  summary: string;
  features: string[];
  highlighted?: boolean;
  badge?: string;
  footer: ReactNode;
}

export function PricingCard({
  name,
  price,
  period,
  summary,
  features,
  highlighted = false,
  badge,
  footer,
}: PricingCardProps) {
  return (
    <section
      aria-label={`${name} plan`}
      className={cn(
        "flex h-full flex-col rounded-2xl border bg-card p-6 sm:p-8",
        highlighted ? "border-primary shadow-card-hover" : "shadow-card",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-foreground">{name}</h2>
        {badge ? (
          <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-accent-foreground">
            {badge}
          </span>
        ) : null}
      </div>
      <p className="mt-4 flex items-baseline gap-1">
        <span className="font-display text-4xl font-bold tracking-tight text-foreground">
          {price}
        </span>
        {period ? <span className="text-sm text-muted-foreground">/ {period}</span> : null}
      </p>
      <p className="mt-2 text-sm text-muted-foreground">{summary}</p>
      <ul className="mt-6 flex-1 space-y-3">
        {features.map((feature) => (
          <li key={feature} className="flex gap-3 text-sm text-foreground">
            <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
      <div className="mt-8">{footer}</div>
    </section>
  );
}
