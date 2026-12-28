import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";

import { PricingCard } from "@/components/cards/PricingCard";
import { PageContainer } from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/button";
import { brand } from "@/config/brand";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    links: [{ rel: "canonical", href: `${brand.siteUrl}/pricing` }],
    meta: seo({
      title: "Pricing",
      description: `All tools on ${brand.name} are currently free. No registration, subscription or payment required.`,
    }),
  }),
  component: PricingPage,
});

const FREE_FEATURES = [
  "Every available tool is free",
  "No registration required",
  "Files processed on your device",
  "Free downloads and exports",
  "No subscription or payment required",
];

function PricingPage() {
  return (
    <PageContainer className="py-12 sm:py-16">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-bold text-foreground sm:text-5xl">All tools are free</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Everything currently available in The Toolbox is free to use. No account, subscription, or
          payment needed.
        </p>
      </div>

      <div className="mx-auto mt-10 max-w-lg">
        <PricingCard
          name="Free"
          price="$0"
          summary="All available tools, with no paid extras."
          features={FREE_FEATURES}
          footer={
            <Button asChild size="lg" className="w-full">
              <Link to="/tools">Start using free tools</Link>
            </Button>
          }
        />
      </div>

      <div className="mx-auto mt-8 flex max-w-4xl gap-3 rounded-2xl border bg-muted p-5">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
        <p className="min-w-0 text-sm text-muted-foreground">
          <span className="block font-semibold text-foreground">Private by design</span>
          Your files never leave your device. All editing and converting happens locally inside your
          browser—no uploads, no servers, no accounts, and nothing saved after you close the tab.
        </p>
      </div>
    </PageContainer>
  );
}
