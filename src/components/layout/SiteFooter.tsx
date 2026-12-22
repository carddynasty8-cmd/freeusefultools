import { Link } from "@tanstack/react-router";
import { Coffee, ExternalLink } from "lucide-react";

import { Logo } from "@/components/common/Logo";
import { getCategoryNavItems } from "@/components/navigation/nav-items";
import { brand } from "@/config/brand";

const linkClass =
  "inline-flex min-h-8 items-center text-sm text-muted-foreground transition-colors hover:text-foreground";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t bg-muted">
      <div className="border-b">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-5 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="min-w-0">
            <h2 className="font-sans text-lg font-semibold tracking-normal text-foreground">
              Help keep The Toolbox free and ad-free
            </h2>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              If these tools make your day a little easier, consider buying me a coffee.
              Your support helps cover hosting, maintenance, and the time it takes to create
              new tools—so The Toolbox can stay free and ad-free for everyone. Giving is
              completely optional; every tool is free to use either way.
            </p>
          </div>
          <a
            href={brand.supportUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <Coffee className="size-4" aria-hidden="true" />
            Buy me a coffee
            <ExternalLink className="size-4" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </div>
      </div>
      <div className="mx-auto grid w-full max-w-6xl grid-cols-2 gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="col-span-2 md:col-span-1">
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">{brand.description}</p>
        </div>

        <nav aria-label="Product">
          <h2 className="font-sans text-sm font-semibold tracking-normal text-foreground">Product</h2>
          <ul className="mt-3 space-y-1">
            <li>
              <Link to="/tools" className={linkClass}>
                All Tools
              </Link>
            </li>
            <li>
              <Link to="/pricing" className={linkClass}>
                Pricing
              </Link>
            </li>
            <li>
              <Link to="/about" className={linkClass}>
                About
              </Link>
            </li>
            <li>
              <Link to="/contact" className={linkClass}>
                Contact
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="Categories">
          <h2 className="font-sans text-sm font-semibold tracking-normal text-foreground">
            Categories
          </h2>
          <ul className="mt-3 space-y-1">
            {getCategoryNavItems().map((item) => (
              <li key={item.slug}>
                <Link to="/category/$slug" params={{ slug: item.slug }} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Legal">
          <h2 className="font-sans text-sm font-semibold tracking-normal text-foreground">Legal</h2>
          <ul className="mt-3 space-y-1">
            <li>
              <Link to="/privacy" className={linkClass}>
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/terms" className={linkClass}>
                Terms of Service
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <div className="border-t">
        <p className="mx-auto w-full max-w-6xl px-4 py-5 text-sm text-muted-foreground sm:px-6 lg:px-8">
          © {new Date().getFullYear()} {brand.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
