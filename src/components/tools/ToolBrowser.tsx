import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Crown, Maximize2, Minimize2, Search, ShieldCheck } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

import { getToolImplementation } from "@/components/tools/implementations";
import { ComingSoonPanel } from "@/components/tools/ComingSoonPanel";
import { BatchExportBadge } from "@/components/common/BatchExportBadge";
import { AccessBadge } from "@/components/common/AccessBadge";
import { brand } from "@/config/brand";
import { usePremiumStatus } from "@/lib/premium";
import {
  HowItWorks,
  NextSteps,
  ToolFaq,
  PracticalGuide,
} from "@/components/tools/ToolInfoSections";
import {
  registry,
  getToolSteps,
  getToolFaq,
  getToolCompanions,
  getToolGuide,
} from "@/lib/registry";
import type { Tool } from "@/types/tool";

/** Presentation only: every workspace is the existing registered implementation. */
export function ToolBrowser({
  title,
  tools,
  selectedSlug,
  query = "",
  onQuery,
  renderToolLink,
  renderExpandLink,
  toolbar,
  toolPage = false,
  expanded = false,
}: {
  title: string;
  tools: Tool[];
  selectedSlug?: string | undefined;
  query?: string | undefined;
  onQuery: (value: string) => void;
  renderToolLink: (
    tool: Tool,
    children: ReactNode,
    className: string,
    active: boolean,
  ) => ReactNode;
  renderExpandLink: (tool: Tool, children: ReactNode, className: string) => ReactNode;
  toolbar?: ReactNode;
  toolPage?: boolean;
  expanded?: boolean;
}) {
  const selected = (selectedSlug ? registry.getTool(selectedSlug) : undefined) ?? tools[0];
  const premium = usePremiumStatus();
  const Implementation = selected ? getToolImplementation(selected) : undefined;
  const panel = useRef<HTMLDivElement>(null);
  const directory = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (panel.current) panel.current.scrollTop = 0;
    // Keep the chosen card in sight inside the list without moving the page.
    const box = directory.current;
    const card = box?.querySelector("[aria-current]");
    if (!box || !card) return;
    const b = box.getBoundingClientRect();
    const c = card.getBoundingClientRect();
    if (c.left < b.left || c.right > b.right) box.scrollLeft += c.left - b.left - 12;
    if (c.top < b.top || c.bottom > b.bottom) box.scrollTop += c.top - b.top - 12;
  }, [selected?.slug]);
  const groups =
    query.trim() || title !== "The Toolbox"
      ? [{ name: query.trim() ? "Search results" : title, tools }]
      : registry
          .getCategories()
          .map((category) => ({
            name: category.name,
            tools: tools.filter((tool) => tool.category === category.slug),
          }))
          .filter((group) => group.tools.length);

  return (
    <div className={`tool-browser ${expanded ? "expanded-tool" : ""}`}>
      <section aria-label="Browse tools" className="tool-directory min-w-0">
        <header className="tool-directory-header">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            {toolPage ? (
              <h2 className="text-3xl font-semibold">{title}</h2>
            ) : (
              <h1 className="text-3xl font-semibold">{title}</h1>
            )}
            <div className="flex flex-col items-end gap-2">
              <span className="rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground">
                {tools.length} {tools.length === 1 ? "tool" : "tools"}
              </span>
              {brand.premium.onSale && premium !== "active" && (
                <Link
                  to="/premium"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-primary bg-brand-gradient px-4 py-2 text-xs font-semibold text-primary-foreground shadow-[var(--shadow-card)] transition-[filter,transform,box-shadow] hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Crown className="size-3.5 shrink-0" aria-hidden="true" />
                  Unlock Lifetime · {brand.premium.priceLabel}
                </Link>
              )}
            </div>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Free everyday tools. All in one place.
          </p>
          <div className="relative mt-5">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search tools"
              placeholder="Search for a tool…"
              value={query}
              onChange={(event) => onQuery(event.target.value)}
              className="h-11 w-full rounded-full border bg-card pl-11 pr-4 text-sm placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
          {toolbar ? <div className="mt-4">{toolbar}</div> : null}
        </header>
        <div ref={directory} className="tool-directory-scroll">
          {groups.map((group) => (
            <section key={group.name} className="tool-category-group mb-7">
              {title === "The Toolbox" && !query.trim() ? (
                <h2 className="tool-group-title">
                  <span>{group.name}</span>
                  <span className="tool-group-count">
                    {group.tools.length}
                    <span className="sr-only"> tools</span>
                  </span>
                </h2>
              ) : null}
              <ul className="tool-card-grid">
                {group.tools.map((tool) => {
                  const Icon = tool.icon;
                  const active = selected?.slug === tool.slug;
                  return (
                    <li key={tool.slug}>
                      {renderToolLink(
                        tool,
                        <>
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <Icon className="size-4 opacity-80" aria-hidden="true" />
                            <AccessBadge
                              tool={tool}
                              className={`px-2 text-[0.65rem] ${active ? "bg-primary-foreground text-primary" : ""}`}
                            />
                          </div>
                          <h3 className="mt-3 text-base font-semibold leading-snug">{tool.name}</h3>
                          <p
                            className={`mt-2 flex-1 text-xs leading-relaxed ${active ? "text-primary-foreground/85" : "text-muted-foreground"}`}
                          >
                            {tool.description}
                          </p>
                          <div className="mt-auto flex items-end justify-between gap-2 pt-3">
                            <BatchExportBadge tool={tool} />
                            <span className="ml-auto text-[0.65rem] font-medium max-[899px]:hidden">
                              {active ? "Selected" : "Use tool"}
                            </span>
                          </div>
                        </>,
                        `tool-browser-card ${active ? "bg-primary bg-brand-gradient text-primary-foreground shadow-card-hover" : "bg-card text-card-foreground hover:bg-secondary"}`,
                        active,
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
          {!tools.length ? (
            <p
              role="status"
              className="rounded-2xl border bg-card p-6 text-sm text-muted-foreground"
            >
              No tools found. Try another search.
            </p>
          ) : null}
        </div>
      </section>
      <section aria-label="Selected tool" className="tool-panel-shell min-w-0">
        {selected ? (
          <>
            <div className="flex items-center justify-between gap-3 border-b px-5 py-3">
              <span className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
                Private · On your device
              </span>
              {renderExpandLink(
                selected,
                expanded ? (
                  <Minimize2 className="size-4" aria-hidden="true" />
                ) : (
                  <Maximize2 className="size-4" aria-hidden="true" />
                ),
                "flex size-9 items-center justify-center rounded-full bg-secondary text-secondary-foreground hover:bg-accent",
              )}
            </div>
            <div ref={panel} className="tool-panel-scroll">
              <header id="tool-start" className="mb-6 scroll-mt-4">
                {toolPage ? (
                  <h1 className="text-2xl font-semibold">{selected.name}</h1>
                ) : (
                  <h2 className="text-2xl font-semibold">{selected.name}</h2>
                )}
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {selected.description}
                </p>
              </header>
              <div className="tool-panel" key={selected.slug}>
                {Implementation ? (
                  <Implementation tool={selected} />
                ) : (
                  <ComingSoonPanel
                    tool={selected}
                    category={registry.getCategory(selected.category)}
                  />
                )}
              </div>
              <div className="mt-10 space-y-8">
                <HowItWorks title={`How to use ${selected.name}`} steps={getToolSteps(selected)} />
                <PracticalGuide tool={selected} guide={getToolGuide(selected)} />
                <NextSteps
                  title={`What to do after using ${selected.name}`}
                  items={getToolCompanions(selected)}
                />
                <ToolFaq items={getToolFaq(selected)} />
                <section aria-label="Related tools">
                  <h2 className="mb-4 text-xl font-semibold">Related tools</h2>
                  <ul className="space-y-2">
                    {registry.getRelatedTools(selected.slug).map((tool) => (
                      <li key={tool.slug}>
                        <Link
                          to="/tools/$slug"
                          params={{ slug: tool.slug }}
                          className="flex items-center justify-between rounded-xl border p-3 text-sm hover:bg-secondary"
                        >
                          {tool.name}
                          <ArrowUpRight className="size-4" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            </div>
          </>
        ) : (
          <div className="p-6 text-sm text-muted-foreground">Choose a tool to get started.</div>
        )}
      </section>
    </div>
  );
}
