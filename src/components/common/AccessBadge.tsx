import { Crown } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Tool } from "@/types/tool";

const base =
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap";

/** Shows whether a tool is free, Premium, or free with Premium extras. */
export function AccessBadge({ access, className }: { access: Tool["access"]; className?: string }) {
  if (access === "premium") {
    return (
      <span className={cn(base, "border-transparent bg-primary text-primary-foreground", className)}>
        <Crown className="size-3" aria-hidden="true" />
        Premium
      </span>
    );
  }
  if (access === "freemium") {
    return (
      <span className={cn(base, "border-transparent bg-accent text-accent-foreground", className)}>
        Free
        <span aria-hidden="true">·</span>
        <Crown className="size-3" aria-hidden="true" />
        <span>Premium extras</span>
      </span>
    );
  }
  return <span className={cn(base, "bg-background text-muted-foreground", className)}>Free</span>;
}

export function StatusBadge({
  availability,
  className,
}: {
  availability: Tool["availability"];
  className?: string;
}) {
  return availability === "available" ? (
    <span className={cn(base, "bg-background text-foreground", className)}>Available</span>
  ) : (
    <span className={cn(base, "border-dashed bg-background text-muted-foreground", className)}>
      Coming soon
    </span>
  );
}
