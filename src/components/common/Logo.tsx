import { brand } from "@/config/brand";
import { cn } from "@/lib/utils";

/** Brand mark and name. The mark matches public/favicon.svg. */
export function Logo({
  className,
  showName = true,
  showDomain = false,
  showFreeToolsLabel = false,
  singleLineLabel = false,
}: {
  className?: string;
  showName?: boolean;
  showDomain?: boolean;
  showFreeToolsLabel?: boolean;
  singleLineLabel?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center",
        singleLineLabel ? "gap-2" : "flex-wrap gap-x-1.5 gap-y-1 sm:gap-x-2.5",
        className,
      )}
    >
      <svg viewBox="0 0 32 32" className="size-7 shrink-0 sm:size-8" aria-hidden="true">
        <rect width="32" height="32" rx="8" className="fill-primary" />
        <rect x="8" y="8" width="7" height="7" rx="2" className="fill-primary-foreground" />
        <rect x="17" y="8" width="7" height="7" rx="2" className="fill-primary-foreground/55" />
        <rect x="8" y="17" width="7" height="7" rx="2" className="fill-primary-foreground/55" />
        <rect x="17" y="17" width="7" height="7" rx="2" className="fill-primary-foreground" />
      </svg>
      {showName ? (
        <span className="leading-none">
          <span className="block font-display text-base font-bold leading-tight tracking-tight text-foreground sm:text-lg">
            {brand.name}
          </span>
          {showDomain ? (
            <span className="block whitespace-nowrap text-[0.5625rem] font-medium leading-3 text-muted-foreground sm:text-[0.625rem]">
              {brand.domain}
            </span>
          ) : null}
        </span>
      ) : null}
      {showFreeToolsLabel ? (
        <span
          className={cn("border-l border-border", singleLineLabel ? "pl-2" : "pl-1.5 sm:pl-2.5")}
        >
          <span className="block whitespace-nowrap text-[0.6875rem] font-semibold leading-tight text-primary sm:text-xs">
            {brand.freeToolsLabel}
          </span>
          <span className="mt-0.5 block whitespace-nowrap text-[0.5625rem] font-medium leading-3 text-muted-foreground sm:text-[0.625rem]">
            {brand.privacyShortLabel}
          </span>
        </span>
      ) : null}
    </span>
  );
}
