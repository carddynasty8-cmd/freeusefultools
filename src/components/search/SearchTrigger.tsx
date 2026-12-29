import { Search } from "lucide-react";

import { useSearch } from "@/components/search/SearchProvider";
import { cn } from "@/lib/utils";

/** A search field look-alike that opens the global search dialog. */
export function SearchField({ size = "md", className }: { size?: "md" | "lg"; className?: string }) {
  const { openSearch } = useSearch();
  return (
    <button
      type="button"
      onClick={openSearch}
      aria-label="Search tools"
      className={cn(
        "flex w-full cursor-text items-center gap-3 rounded-full border border-input bg-card text-left text-muted-foreground shadow-card transition-colors hover:border-primary/50 focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40",
        size === "lg" ? "h-14 px-6 text-base" : "h-11 px-4 text-sm",
        className,
      )}
    >
      <Search className={size === "lg" ? "size-5 shrink-0" : "size-4 shrink-0"} aria-hidden="true" />
      <span className="min-w-0 flex-1 truncate">
        {size === "lg" ? "Search tools, e.g. “compress image” or “QR code”" : "Search tools"}
      </span>
      <kbd className="hidden rounded-full border bg-muted px-2 py-0.5 font-sans text-xs text-muted-foreground sm:inline">
        Ctrl K
      </kbd>
    </button>
  );
}

/** Icon-only search button for tight spaces such as the mobile header. */
export function SearchIconButton({ className }: { className?: string }) {
  const { openSearch } = useSearch();
  return (
    <button
      type="button"
      onClick={openSearch}
      aria-label="Search tools"
      className={cn(
        "inline-flex size-10 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-lg text-foreground transition-colors hover:bg-muted focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40 sm:size-11",
        className,
      )}
    >
      <Search className="size-5" aria-hidden="true" />
    </button>
  );
}
