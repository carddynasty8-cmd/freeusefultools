import { Link } from "@tanstack/react-router";
import { Crown } from "lucide-react";
import { usePremiumStatus } from "@/lib/premium";
import { brand } from "@/config/brand";
export function PremiumExtras({ children }: { children: React.ReactNode }) {
  const status = usePremiumStatus();
  return (
    <aside
      className="space-y-2 rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm"
      aria-label="Premium extras"
    >
      <p className="flex items-center gap-2 font-semibold">
        <Crown className="size-4 shrink-0 text-primary" aria-hidden />
        {status === "active" ? "Premium active" : "Optional Premium extras"}
      </p>
      <div className="text-muted-foreground">{children}</div>
      {status !== "active" && (
        <Link
          to="/premium"
          className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4"
        >
          {status === "checking"
            ? "Checking your code…"
            : `Unlock or enter a code · ${brand.premium.priceLabel} lifetime`}
        </Link>
      )}
      <p className="text-xs text-muted-foreground">
        This tool and its existing free downloads stay free.
      </p>
    </aside>
  );
}
