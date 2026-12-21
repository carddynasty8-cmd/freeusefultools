import { useNavigate } from "@tanstack/react-router";
import { SearchX } from "lucide-react";
import { useEffect, useState } from "react";

import { AccessBadge } from "@/components/common/AccessBadge";
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { registry } from "@/lib/registry";
import type { Tool } from "@/types/tool";

interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SearchDialog({ open, onOpenChange }: SearchDialogProps) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const trimmed = query.trim();
  const results = trimmed ? registry.searchTools(trimmed, 12) : [];
  const popular = registry.getPopularTools(6);
  const categories = registry.getCategories();

  function goToTool(tool: Tool) {
    onOpenChange(false);
    void navigate({ to: "/tools/$slug", params: { slug: tool.slug } });
  }

  function goToCategory(slug: string) {
    onOpenChange(false);
    void navigate({ to: "/category/$slug", params: { slug } });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-0 flex h-dvh max-w-none translate-y-0 flex-col gap-0 overflow-hidden p-0 sm:top-24 sm:h-auto sm:max-h-[70vh] sm:max-w-xl sm:rounded-2xl">
        <DialogTitle className="sr-only">Search tools</DialogTitle>
        <DialogDescription className="sr-only">
          Search by tool name, description or category.
        </DialogDescription>
        <Command shouldFilter={false} label="Search tools" className="rounded-none">
          <CommandInput
            value={query}
            onValueChange={setQuery}
            placeholder="Search tools by name, description or category"
            className="mr-8 h-14 text-base"
          />
          <CommandList className="max-h-none flex-1 p-1 sm:max-h-[26rem]">
            {trimmed && results.length === 0 ? (
              <div className="flex flex-col items-center px-6 py-12 text-center">
                <SearchX className="size-8 text-muted-foreground" aria-hidden="true" />
                <p className="mt-3 text-sm font-medium text-foreground">
                  No tools match “{trimmed}”
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Try a different word, or browse a category below.
                </p>
              </div>
            ) : null}

            {results.length > 0 ? (
              <CommandGroup heading={`${results.length} ${results.length === 1 ? "result" : "results"}`}>
                {results.map((tool) => (
                  <ToolResult key={tool.slug} tool={tool} onSelect={goToTool} />
                ))}
              </CommandGroup>
            ) : null}

            {!trimmed ? (
              <CommandGroup heading="Popular tools">
                {popular.map((tool) => (
                  <ToolResult key={tool.slug} tool={tool} onSelect={goToTool} />
                ))}
              </CommandGroup>
            ) : null}

            {!trimmed || results.length === 0 ? (
              <CommandGroup heading="Categories">
                {categories.map((category) => {
                  const Icon = category.icon;
                  return (
                    <CommandItem
                      key={category.slug}
                      value={`category-${category.slug}`}
                      onSelect={() => goToCategory(category.slug)}
                      className="cursor-pointer gap-3 rounded-lg px-3 py-2.5"
                    >
                      <Icon className="text-muted-foreground" aria-hidden="true" />
                      <span className="font-medium">{category.name}</span>
                      <span className="ml-auto text-xs text-muted-foreground">
                        {registry.getCategoryCount(category.slug)} tools
                      </span>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            ) : null}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}

function ToolResult({ tool, onSelect }: { tool: Tool; onSelect: (tool: Tool) => void }) {
  const Icon = tool.icon;
  const category = registry.getCategory(tool.category);
  return (
    <CommandItem
      value={`tool-${tool.slug}`}
      onSelect={() => onSelect(tool)}
      className="cursor-pointer gap-3 rounded-lg px-3 py-2.5"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
        <Icon aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium text-foreground">{tool.name}</span>
        <span className="block truncate text-xs text-muted-foreground">
          {category ? `${category.name} · ` : ""}
          {tool.description}
        </span>
      </span>
      <AccessBadge access={tool.access} className="hidden sm:inline-flex" />
    </CommandItem>
  );
}
