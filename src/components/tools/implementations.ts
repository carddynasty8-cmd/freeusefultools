import type { ComponentType } from "react";

import type { Tool } from "@/types/tool";
import { BackgroundRemover } from "./background-remover/BackgroundRemover";

/**
 * Working tools, keyed by slug. To ship a tool, build it from the shared parts in
 * ./workspace, register it here, and set availability: "available" in
 * src/data/tools.ts.
 */
export const toolImplementations: Record<string, ComponentType<{ tool: Tool }>> = {
  "background-remover": BackgroundRemover,
};

export function getToolImplementation(tool: Tool): ComponentType<{ tool: Tool }> | undefined {
  if (tool.availability !== "available") return undefined;
  return toolImplementations[tool.slug];
}
