import { Files } from "lucide-react";
import type { Tool } from "@/types/tool";

/** Capability comes from the catalog, not a separate list of tool slugs. */
export function BatchExportBadge({ tool }: { tool: Tool }) {
  if (!tool.batchExport) return null;
  return (
    <span
      title="Batch ZIP export with Lifetime Premium"
      className="relative inline-flex shrink-0 items-center gap-1 text-[0.65rem] font-medium"
    >
      <Files className="size-3.5" aria-hidden="true" />
      <span>
        Export Batch<span className="sr-only"> ZIP export with Lifetime Premium</span>
      </span>
    </span>
  );
}
