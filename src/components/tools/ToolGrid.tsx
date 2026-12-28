import { ToolCard } from "@/components/cards/ToolCard";
import type { Tool } from "@/types/tool";

/** The one responsive grid every tool listing uses. */
export function ToolGrid({ tools }: { tools: Tool[] }) {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
      {tools.map((tool) => (
        <li key={tool.slug}>
          <ToolCard tool={tool} />
        </li>
      ))}
    </ul>
  );
}
