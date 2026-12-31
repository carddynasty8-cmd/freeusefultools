import { Link } from "@tanstack/react-router";
import {
  Coffee,
  Crown,
  ExternalLink,
  Home,
  LayoutGrid,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { getCategoryNavItems } from "@/components/navigation/nav-items";
import { ThemeToggle } from "@/components/navigation/ThemeToggle";
import { brand } from "@/config/brand";
import { useAccount, usePremiumStatus } from "@/lib/premium";
import { registry } from "@/lib/registry";

const itemClass =
  "flex min-h-11 items-center gap-2.5 rounded-2xl px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40 data-[status=active]:bg-foreground data-[status=active]:text-background data-[status=active]:shadow-card-hover";
const countClass = "ml-auto text-xs tabular-nums opacity-70";
const headingClass = "mt-5 px-3.5 pb-1 text-xs font-semibold text-muted-foreground";

/** The site's navigation list, shared by the desktop sidebar and the phone menu. */
export function SidebarNav({ label, onNavigate }: { label: string; onNavigate?: () => void }) {
  const click = onNavigate ? { onClick: onNavigate } : {};
  const account = useAccount();
  const premium = usePremiumStatus();

  return (
    <nav aria-label={label} className="flex shrink-0 grow flex-col gap-1">
      <Link
        to="/"
        {...click}
        className={itemClass}
        activeOptions={{ exact: true, includeSearch: false }}
      >
        <Home className="size-5 shrink-0" aria-hidden="true" />
        Home
      </Link>
      <Link
        to="/tools"
        {...click}
        className={`${itemClass} border border-primary/35 bg-primary/10 font-semibold text-foreground`}
        activeOptions={{ exact: true, includeSearch: false }}
      >
        <LayoutGrid className="size-5 shrink-0" aria-hidden="true" />
        The Toolbox
        <span className={countClass}>
          {registry.getToolCount()}
          <span className="sr-only"> tools</span>
        </span>
      </Link>

      <p className={headingClass}>Categories</p>
      {getCategoryNavItems().map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.slug}
            to="/category/$slug"
            params={{ slug: item.slug }}
            {...click}
            className={itemClass}
          >
            <Icon className="size-5 shrink-0" aria-hidden="true" />
            <span className="min-w-0 leading-snug">{item.label}</span>
            <span className={countClass}>
              {registry.getCategoryCount(item.slug)}
              <span className="sr-only"> tools</span>
            </span>
          </Link>
        );
      })}

      <p className={headingClass}>Popular</p>
      {registry.getPopularTools(3).map((tool) => {
        const Icon = tool.icon;
        return (
          <Link
            key={tool.slug}
            to="/tools/$slug"
            params={{ slug: tool.slug }}
            {...click}
            className={itemClass}
          >
            <Icon className="size-5 shrink-0" aria-hidden="true" />
            <span className="min-w-0 leading-snug">{tool.name}</span>
          </Link>
        );
      })}

      <div className="my-3 border-t border-border/60" />
      <Link to="/pricing" {...click} className={itemClass}>
        Pricing
      </Link>
      {brand.premium.onSale ? (
        <Link
          to="/premium"
          {...click}
          className={`${itemClass} border border-primary/35 font-semibold text-foreground`}
        >
          <Crown className="size-5 shrink-0 text-primary" aria-hidden="true" />
          {premium === "active" ? "Premium active" : "Unlock Premium"}
          {premium === "active" ? null : (
            <span className={countClass}>{brand.premium.priceLabel}</span>
          )}
        </Link>
      ) : null}
      {brand.premium.onSale ? (
        <Link to={account ? "/account" : "/auth"} {...click} className={itemClass}>
          <UserRound className="size-5 shrink-0" aria-hidden="true" />
          {account ? "My account" : "Sign in"}
        </Link>
      ) : null}
      <a
        href={brand.supportUrl}
        target="_blank"
        rel="noopener noreferrer"
        {...click}
        className="mt-1 inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-primary bg-brand-gradient px-3 py-3 text-sm font-semibold text-primary-foreground transition-[filter] hover:brightness-110 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40"
      >
        <Coffee className="size-4 shrink-0" aria-hidden="true" />
        Buy me a coffee
        <ExternalLink className="size-4 shrink-0" aria-hidden="true" />
        <span className="sr-only">(opens in a new tab)</span>
      </a>

      <div className="mt-auto pt-5">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-2xl bg-card p-4">
          <ShieldCheck className="mt-0.5 size-5 text-primary" aria-hidden="true" />
          <p className="text-sm text-muted-foreground">
            <span className="block font-semibold text-foreground">Private by design</span>
            Your files never leave your device. All editing and converting happens locally inside
            your browser—no uploads, no servers, no accounts, and nothing saved after you close the
            tab.
          </p>
        </div>
        <ThemeToggle className={`${itemClass} mt-2 w-full`} />
      </div>
    </nav>
  );
}
