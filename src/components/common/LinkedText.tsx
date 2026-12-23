import { Link } from "@tanstack/react-router";

import { parseLinkedText } from "@/lib/linked-text";
import { registry } from "@/lib/registry";

/** Renders copy from the data files, turning [[tool-slug]] tokens into links. */
export function LinkedText({ text }: { text: string }) {
  return (
    <>
      {parseLinkedText(text).map((part, index) => {
        if ("text" in part) return part.text;
        const tool = registry.getTool(part.slug);
        if (!tool) return null;
        return (
          <Link
            key={`${part.slug}-${index}`}
            to="/tools/$slug"
            params={{ slug: tool.slug }}
            className="rounded-sm font-medium text-primary underline underline-offset-4 hover:no-underline"
          >
            {tool.name}
          </Link>
        );
      })}
    </>
  );
}
