import { Link } from "@tanstack/react-router";

import { Logo } from "@/components/common/Logo";
import { MobileNav } from "@/components/navigation/MobileNav";
import { SearchIconButton } from "@/components/search/SearchTrigger";
import { brand } from "@/config/brand";

/** Top bar for phones and tablets; wide screens use the sidebar instead. */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-md xl:hidden">
      <div className="mx-auto grid min-h-16 w-full max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-1.5 px-3 py-2 sm:gap-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          aria-label={`${brand.name} home`}
          className="min-w-0 justify-self-start rounded-md focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40"
        >
          <Logo showFreeToolsLabel showDomain />
        </Link>
        <div className="flex shrink-0 items-center sm:gap-1">
          <SearchIconButton />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
