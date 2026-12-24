import { createFileRoute } from "@tanstack/react-router";

import { DraftNotice } from "@/components/common/Notice";
import { TextPage } from "@/components/layout/LegalPage";
import { brand } from "@/config/brand";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    links: [{ rel: "canonical", href: `${brand.siteUrl}/privacy` }],
    meta: seo({
      title: "Privacy Policy (draft)",
      description: `Draft privacy policy for ${brand.name}. This placeholder will be replaced with the final policy before launch.`,
    }),
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <TextPage title="Privacy Policy" notice={<DraftNotice documentName="Privacy Policy" />}>
      <section>
        <h2>Your files</h2>
        <p>
          {brand.name} tools are designed to process files in your browser. Files you choose are
          not intended to be uploaded to or stored on our servers.
        </p>
      </section>
      <section>
        <h2>Accounts</h2>
        <p>Free tools do not require an account, and we do not ask you to register to use them.</p>
      </section>
      <section>
        <h2>Information we collect</h2>
        <p>To be completed in the final policy.</p>
      </section>
      <section>
        <h2>Cookies and analytics</h2>
        <p>To be completed in the final policy.</p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>
          Questions about privacy can be sent to{" "}
          <a href={`mailto:${brand.contactEmail}`}>{brand.contactEmail}</a>.
        </p>
      </section>
    </TextPage>
  );
}
