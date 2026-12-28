import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { Logo } from "@/components/common/Logo";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SidebarNav } from "@/components/navigation/SidebarNav";
import { SearchField } from "@/components/search/SearchTrigger";
import { brand } from "@/config/brand";

/** Sidebar (top bar and menu on smaller screens), page content and footer for every public page. */
export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col gap-5 overflow-y-auto border-r border-border/60 p-5 xl:flex">
        <Link
          to="/"
          aria-label={`${brand.name} home`}
          className="shrink-0 rounded-md focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40"
        >
          <Logo showFreeToolsLabel />
        </Link>
        <SearchField className="shrink-0" />
        <SidebarNav label="Main" />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col xl:pl-72">
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </div>
    </div>
  );
}
