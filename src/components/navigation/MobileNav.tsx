import { Link } from "@tanstack/react-router";
import { ArrowRight, Coffee, ExternalLink, LayoutGrid, Menu } from "lucide-react";
import { useState } from "react";

import { Logo } from "@/components/common/Logo";
import { getCategoryNavItems } from "@/components/navigation/nav-items";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { brand } from "@/config/brand";

const itemClass =
  "flex min-h-11 items-center gap-3 rounded-lg px-3 text-base font-medium text-foreground transition-colors hover:bg-muted data-[status=active]:bg-accent data-[status=active]:text-accent-foreground";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label="Open menu"
        className="inline-flex size-10 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-muted focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40 xl:hidden"
      >
        <Menu className="size-5" aria-hidden="true" />
      </SheetTrigger>
      <SheetContent side="right" className="w-[85%] overflow-y-auto p-5 sm:max-w-sm">
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <SheetDescription className="sr-only">Site navigation</SheetDescription>
        <Logo showFreeToolsLabel singleLineLabel className="pr-8" />
        <nav aria-label="Mobile" className="mt-6 flex flex-col gap-1">
          <Link to="/" onClick={close} className={itemClass} activeOptions={{ exact: true }}>
            Home
          </Link>
          <Link
            to="/tools"
            onClick={close}
            className="my-2 flex min-h-14 items-center gap-3 rounded-lg border border-primary/25 bg-primary/10 px-3 text-base font-bold text-primary transition-colors hover:bg-primary/15 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40"
            activeOptions={{ exact: true }}
          >
            <LayoutGrid className="size-5 shrink-0" aria-hidden="true" />
            <span className="min-w-0 flex-1">The Toolbox</span>
            <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
          </Link>
          <p className="mt-4 px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Categories
          </p>
          {getCategoryNavItems().map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.slug}
                to="/category/$slug"
                params={{ slug: item.slug }}
                onClick={close}
                className={itemClass}
              >
                <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
          <div className="my-3 border-t" />
          <Link to="/pricing" onClick={close} className={itemClass}>
            Pricing
          </Link>
          <a
            href={brand.supportUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={close}
            className="mt-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-3 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40"
          >
            <Coffee className="size-4 shrink-0" aria-hidden="true" />
            Buy me a coffee
            <ExternalLink className="size-4 shrink-0" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
