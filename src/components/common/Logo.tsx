import { brand } from "@/config/brand";
import { cn } from "@/lib/utils";

/** Brand mark and name. The mark matches public/favicon.svg. */
export function Logo({
  className,
  showName = true,
  showFreeToolsLabel = false,
  singleLineLabel = false,
}: {
  className?: string;
  showName?: boolean;
  showFreeToolsLabel?: boolean;
  singleLineLabel?: boolean;
}) {
  return (
    <span
      className={cn("inline-flex items-center", singleLineLabel ? "gap-2" : "gap-2.5", className)}
    >
      <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="8" className="fill-primary" />
        <rect x="8" y="8" width="7" height="7" rx="2" className="fill-primary-foreground" />
        <rect x="17" y="8" width="7" height="7" rx="2" className="fill-primary-foreground/55" />
        <rect x="8" y="17" width="7" height="7" rx="2" className="fill-primary-foreground/55" />
        <rect x="17" y="17" width="7" height="7" rx="2" className="fill-primary-foreground" />
      </svg>
      {showName ? (
        <span className="font-display text-lg font-bold tracking-tight text-foreground">
          {brand.name}
        </span>
      ) : null}
      {showFreeToolsLabel ? (
        <span className={cn("border-l border-border", singleLineLabel ? "pl-2" : "pl-2.5")}>
          <span
            className={cn(
              "block text-xs font-semibold leading-tight text-primary",
              singleLineLabel ? "whitespace-nowrap" : "max-w-24 sm:max-w-none",
            )}
          >
            {brand.freeToolsLabel}
          </span>
          <span className="mt-0.5 block max-w-28 text-[0.625rem] font-medium leading-3 text-muted-foreground">
            {brand.privacyShortLabel}
          </span>
        </span>
      ) : null}
    </span>
  );
}
