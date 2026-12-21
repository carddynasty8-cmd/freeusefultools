import type { ComponentType } from "react";

import type { Tool } from "@/types/tool";

/**
 * Working tools, keyed by slug. Empty in Stage 1: every tool shows its
 * Coming Soon page. To ship a tool, build it from the shared parts in
 * ./workspace, register it here, and set availability: "available" in
 * src/data/tools.ts.
 */
export const toolImplementations: Record<string, ComponentType<{ tool: Tool }>> = {};

export function getToolImplementation(tool: Tool): ComponentType<{ tool: Tool }> | undefined {
  if (tool.availability !== "available") return undefined;
  return toolImplementations[tool.slug];
}
