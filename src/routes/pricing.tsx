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
      description: `Every tool on ${brand.name} is free. Optional $19 lifetime Premium adds batch ZIP exports and higher limits, with no subscription.`,
    }),
  }),
  component: PricingPage,
});

const FREE_FEATURES = [
  "Every available tool is free",
  "No registration required",
  "Files processed on your device",
  "Free downloads and exports",
  "No payment needed for existing free features",
];

function PricingPage() {
  return (
    <PageContainer className="py-12 sm:py-16">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-bold text-foreground sm:text-5xl">All tools are free</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Every tool stays free to use, with no account needed. Optional Premium adds batch ZIP
          exports and higher limits—never a subscription.
        </p>
      </div>

      <div className="mx-auto mt-10 max-w-4xl grid gap-6 md:grid-cols-2">
        <PricingCard
          name="Free"
          price="$0"
          summary="Every tool and its existing free features."
          features={FREE_FEATURES}
          footer={
            <Button asChild size="lg" className="w-full">
              <Link to="/tools">Start using free tools</Link>
            </Button>
          }
        />
        <PricingCard
          name="Premium lifetime"
          price={brand.premium.priceLabel}
          badge="Pay once"
          highlighted
          summary="Optional extras, not locked tools. One lifetime code works on up to three devices."
          features={[
            "Batch ZIP export for image compression, resizing, conversion and social images",
            "Batch ZIP export for black & white, inverted colors, flipping, rounded corners, borders and color replacement",
            "Batch ZIP export for metadata removal, circle crops, frames, blur, watermarks, background removal and SVG to PNG",
            "JPG to PNG: batch ZIP export and up to 24 images per collection",
            "Image Compressor, Resizer and Converter: 40 MB and 12 megapixels",
            "PDF Compressor and PDF to JPG: 60 MB and 300 pages",
            "PDF to JPG: convert up to 60 pages per run",
            "PDF Merger: 40 files, 120 MB and 1,000 pages together",
            "No subscription; all existing free features stay free",
          ]}
          footer={
            <Button asChild size="lg" className="w-full">
              <Link to="/premium">Get Premium</Link>
            </Button>
          }
        />
      </div>

      <div className="mx-auto mt-8 flex max-w-4xl gap-3 rounded-2xl border bg-muted p-5">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
        <p className="min-w-0 text-sm text-muted-foreground">
          <span className="block font-semibold text-foreground">Private by design</span>
          Your files never leave your device. All editing and converting happens locally inside your
          browser—your files are never uploaded to a server, no account is needed, and nothing is
          saved after you close the tab.
        </p>
      </div>
    </PageContainer>
  );
}
