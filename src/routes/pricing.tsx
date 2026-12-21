import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";

import { PricingCard } from "@/components/cards/PricingCard";
import { PageContainer } from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/button";
import { brand } from "@/config/brand";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: seo({
      title: "Pricing",
      description: `${brand.name} is free for standard tools with no registration. Premium (${brand.premiumPrice}/${brand.premiumPeriod}) will add batch processing, high-resolution exports and more.`,
    }),
  }),
  component: PricingPage,
});

const FREE_FEATURES = [
  "Access to standard tools",
  "No registration required",
  "Standard image editing",
  "Basic file conversion",
  "Standard exports",
];

const PREMIUM_FEATURES = [
  "Batch processing",
  "Premium templates",
  "Advanced editing features",
  "High-resolution exports",
  "Saved projects",
  "Higher usage limits",
  "No advertisements",
];

function PricingPage() {
  return (
    <PageContainer className="py-12 sm:py-16">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-bold text-foreground sm:text-5xl">Simple pricing</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Basic tools are free and always will be. Premium adds extra power for people who need it.
        </p>
      </div>

      <div className="mx-auto mt-10 grid max-w-4xl gap-6 md:grid-cols-2">
        <PricingCard
          name="Free"
          price="$0"
          summary="Everything you need for everyday tasks."
          features={FREE_FEATURES}
          footer={
            <Button asChild size="lg" variant="outline" className="w-full">
              <Link to="/tools">Start using free tools</Link>
            </Button>
          }
        />
        <PricingCard
          name="Premium"
          price={brand.premiumPrice}
          period={brand.premiumPeriod}
          summary="Everything in Free, plus:"
          features={PREMIUM_FEATURES}
          highlighted
          badge="Coming soon"
          footer={
            <>
              <Button size="lg" className="w-full" disabled>
                Premium isn't available yet
              </Button>
              <p className="mt-3 text-center text-xs text-muted-foreground">
                Payments are not set up yet, so you can't subscribe today. The price shown is a
                placeholder and may change.
              </p>
            </>
          }
        />
      </div>

      <div className="mx-auto mt-8 flex max-w-4xl gap-3 rounded-2xl border bg-muted p-5">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
        <p className="min-w-0 text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">Basic tools remain free.</span> You'll
          never need an account or a subscription to use the standard version of a {brand.name}{" "}
          tool.
        </p>
      </div>
    </PageContainer>
  );
}
