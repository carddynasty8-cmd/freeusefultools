import { createFileRoute } from "@tanstack/react-router";

import { DraftNotice } from "@/components/common/Notice";
import { TextPage } from "@/components/layout/LegalPage";
import { brand } from "@/config/brand";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/terms")({
  head: () => ({
    links: [{ rel: "canonical", href: `${brand.siteUrl}/terms` }],
    meta: seo({
      title: "Terms of Service (draft)",
      description: `Draft terms of service for ${brand.name}. This placeholder will be replaced with the final terms before launch.`,
    }),
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <TextPage title="Terms of Service" notice={<DraftNotice documentName="Terms of Service" />}>
      <section>
        <h2>Using {brand.name}</h2>
        <p>
          {brand.name} provides online tools for editing images, creating designs, converting files
          and everyday tasks. Basic tools are free to use without an account.
        </p>
      </section>
      <section>
        <h2>Your content</h2>
        <p>You keep all rights to the files and content you use with the tools.</p>
      </section>
      <section>
        <h2>Acceptable use</h2>
        <p>To be completed in the final terms.</p>
      </section>
      <section>
        <h2>Premium</h2>
        <p>Premium is not yet available. Its terms will be added before it launches.</p>
      </section>
      <section>
        <h2>Liability and warranties</h2>
        <p>To be completed in the final terms.</p>
      </section>
    </TextPage>
  );
}
