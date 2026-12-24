import { createFileRoute } from "@tanstack/react-router";
import { Mail } from "lucide-react";

import { TextPage } from "@/components/layout/LegalPage";
import { brand } from "@/config/brand";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/contact")({
  head: () => ({
    links: [{ rel: "canonical", href: `${brand.siteUrl}/contact` }],
    meta: seo({
      title: "Contact",
      description: `Get in touch with the ${brand.name} team with questions, feedback or tool suggestions.`,
    }),
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <TextPage
      title="Contact"
      intro="Questions, feedback or an idea for a tool? We'd like to hear from you."
    >
      <section>
        <div className="flex items-start gap-4 rounded-2xl border bg-card p-6">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
            <Mail className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2>Email us</h2>
            <p>
              <a href={`mailto:${brand.contactEmail}`} className="break-all">
                {brand.contactEmail}
              </a>
            </p>
          </div>
        </div>
      </section>
    </TextPage>
  );
}
