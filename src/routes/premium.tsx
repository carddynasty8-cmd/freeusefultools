import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, Crown, Loader2 } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import { PageContainer } from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/button";
import { brand } from "@/config/brand";
import { setPremium, useAccount, usePremiumStatus } from "@/lib/premium";
import { createPremiumCheckout } from "@/lib/premium.functions";
import { seo } from "@/lib/seo";

const search = z.object({ cancelled: z.coerce.string().optional() });

export const Route = createFileRoute("/premium")({
  validateSearch: search,
  head: () => ({
    links: [{ rel: "canonical", href: `${brand.siteUrl}/premium` }],
    meta: seo({
      title: "Premium lifetime",
      description: `Unlock ${brand.name} Premium with a one-time ${brand.premium.priceLabel} payment. No subscription. Sign in on any device to use it.`,
      // Hidden from search engines until Premium is on sale.
      noindex: !brand.premium.onSale,
    }),
  }),
  component: PremiumPage,
});

const INCLUDED = [
  "Image Compressor, Resizer and Converter: up to 40 MB and 12 megapixels",
  "Batch ZIP export: image compression, resizing, conversion, social images and JPG to PNG",
  "PDF Compressor and PDF to JPG: 60 MB and 300 pages; convert 60 pages per run",
  "PDF Merger: 40 files, 60 MB each, 120 MB and 1,000 pages together",
  "JPG to PNG: up to 24 images in the collection",
  "Every existing tool and free download stays available",
  "Belongs to your account: sign in on any device to use it",
  "Pay once, no subscription",
];

function PremiumPage() {
  const { cancelled } = Route.useSearch();
  const navigate = useNavigate();
  const status = usePremiumStatus();
  const account = useAccount();
  const checkout = useServerFn(createPremiumCheckout);

  const [buying, setBuying] = useState(false);
  const [buyError, setBuyError] = useState("");

  const buy = async () => {
    setBuying(true);
    setBuyError("");
    try {
      const result = await checkout({ data: { origin: window.location.origin } });
      if (result.alreadyOwned || !result.url) {
        setPremium(true);
        await navigate({ to: "/account" });
        return;
      }
      window.location.assign(result.url);
    } catch {
      setBuyError("Checkout could not be opened. Try again in a moment.");
      setBuying(false);
    }
  };

  return (
    <PageContainer className="py-12 sm:py-16">
      <div className="mx-auto max-w-2xl text-center">
        <p className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
          <Crown className="size-4" aria-hidden="true" />
          Premium
        </p>
        <h1 className="mt-4 text-3xl font-bold text-foreground sm:text-5xl">
          Pay once. Yours for life.
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Pay {brand.premium.priceLabel} once and unlock every Premium extra in The Toolbox. Every
          free tool stays free.
        </p>
      </div>

      {status === "active" ? (
        <p
          role="status"
          className="mx-auto mt-8 flex max-w-xl items-center justify-center gap-2 rounded-2xl border border-primary/40 bg-primary/10 p-4 text-center font-semibold text-foreground"
        >
          <Check className="size-5 shrink-0 text-primary" aria-hidden="true" />
          Premium is active on your account.
        </p>
      ) : null}

      {cancelled && status !== "active" ? (
        <p role="status" className="mx-auto mt-8 max-w-xl text-center text-muted-foreground">
          Checkout was cancelled. Nothing was charged.
        </p>
      ) : null}

      <section
        aria-label="Buy Premium"
        className="mx-auto mt-10 flex max-w-xl flex-col rounded-2xl border bg-card p-6 shadow-card sm:p-8"
      >
        <h2 className="text-xl font-bold text-foreground">Premium lifetime</h2>
        <p className="mt-3">
          <span className="text-4xl font-bold text-foreground">{brand.premium.priceLabel}</span>
          <span className="ml-2 text-muted-foreground">one-time</span>
        </p>
        <ul className="mt-5 grid gap-2.5 text-sm text-muted-foreground">
          {INCLUDED.map((item) => (
            <li key={item} className="grid grid-cols-[auto_minmax(0,1fr)] gap-2.5">
              <Check className="mt-0.5 size-4 text-primary" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>

        {status === "active" ? (
          <Button asChild size="lg" className="mt-6 w-full">
            <Link to="/account">View your account and purchase</Link>
          </Button>
        ) : account ? (
          <>
            <Button
              type="button"
              size="lg"
              className="mt-6 w-full"
              disabled={buying || status === "checking"}
              onClick={buy}
            >
              {buying || status === "checking" ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : null}
              {buying
                ? "Opening checkout…"
                : status === "checking"
                  ? "Checking your account…"
                  : `Unlock Premium for ${brand.premium.priceLabel}`}
            </Button>
            <p className="mt-3 text-xs text-muted-foreground">
              Signed in as {account.email}. Secure payment by Stripe; Premium is added to this
              account right after you pay.
            </p>
          </>
        ) : (
          <>
            <Button asChild size="lg" className="mt-6 w-full">
              <Link to="/auth" search={{ redirect: "/premium", mode: "signup" }}>
                Create an account to buy
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="mt-3 w-full">
              <Link to="/auth" search={{ redirect: "/premium" }}>
                Already have an account? Sign in
              </Link>
            </Button>
            <p className="mt-3 text-xs text-muted-foreground">
              Your account keeps your purchase, so Premium works on every device you sign in on.
            </p>
          </>
        )}
        {buyError ? (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {buyError}
          </p>
        ) : null}
      </section>

      <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-muted-foreground">
        Your files still never leave your device. Only your sign-in and payment are checked online.{" "}
        <Link to="/tools" className="font-medium text-primary underline-offset-4 hover:underline">
          Back to The Toolbox
        </Link>
      </p>
    </PageContainer>
  );
}
