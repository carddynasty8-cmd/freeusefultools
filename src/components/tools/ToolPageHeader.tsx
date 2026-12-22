import { AccessBadge, StatusBadge } from "@/components/common/AccessBadge";
import type { Tool } from "@/types/tool";

export function ToolPageHeader({ tool }: { tool: Tool }) {
  const Icon = tool.icon;
  return (
    <header id="tool-start" className="scroll-mt-24 grid grid-cols-[auto_minmax(0,1fr)] items-start gap-4 sm:gap-5">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground sm:size-14">
        <Icon className="size-6 sm:size-7" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h1 className="text-3xl font-bold text-foreground sm:text-4xl">{tool.name}</h1>
        <p className="mt-2 max-w-2xl text-base text-muted-foreground sm:text-lg">
          {tool.description}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <AccessBadge access={tool.access} />
          <StatusBadge availability={tool.availability} />
        </div>
      </div>
    </header>
  );
}
