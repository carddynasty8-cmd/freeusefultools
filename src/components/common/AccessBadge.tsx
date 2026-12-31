import { getToolAccessLabel } from "@/lib/registry";
import { cn } from "@/lib/utils";
import type { Tool } from "@/types/tool";

const base =
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap";

/** Every tool stays free; the badge distinguishes optional implemented Lifetime extras. */
export function AccessBadge({ tool, className }: { tool: Tool; className?: string }) {
  return (
    <span className={cn(base, "border-transparent bg-primary font-bold text-primary-foreground shadow-xs", className)}>
      {getToolAccessLabel(tool)}
    </span>
  );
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
