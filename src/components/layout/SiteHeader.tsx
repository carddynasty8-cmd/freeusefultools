import { Link } from "@tanstack/react-router";

import { Logo } from "@/components/common/Logo";
import { MobileNav } from "@/components/navigation/MobileNav";
import { getCategoryNavItems } from "@/components/navigation/nav-items";
import { SearchField, SearchIconButton } from "@/components/search/SearchTrigger";
import { brand } from "@/config/brand";

const linkClass =
  "rounded-md px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40 data-[status=active]:text-primary";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          aria-label={`${brand.name} home`}
          className="shrink-0 rounded-md focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40"
        >
          <Logo showFreeToolsLabel />
        </Link>

        <nav aria-label="Main" className="hidden min-w-0 flex-1 items-center justify-center xl:flex">
          <Link to="/" className={linkClass} activeOptions={{ exact: true }}>
            Home
          </Link>
          <Link to="/tools" className={linkClass} activeOptions={{ exact: true }}>
            All Tools
          </Link>
          {getCategoryNavItems().map((item) => (
            <Link key={item.slug} to="/category/$slug" params={{ slug: item.slug }} className={linkClass}>
              {item.label}
            </Link>
          ))}
          <Link to="/pricing" className={linkClass}>
            Pricing
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-1 xl:ml-0">
          <SearchField className="hidden w-56 xl:flex" />
          <SearchIconButton className="xl:hidden" />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
