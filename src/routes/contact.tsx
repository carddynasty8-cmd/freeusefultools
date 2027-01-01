import { createFileRoute, Link } from "@tanstack/react-router";
import { Mail } from "lucide-react";

import { TextPage } from "@/components/layout/LegalPage";
import { brand } from "@/config/brand";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/contact")({
  head: () => ({
    links: [{ rel: "canonical", href: `${brand.siteUrl}/contact` }],
    meta: seo({
      title: "Contact",
      description: `Contact the ${brand.name} team with tool ideas, bug reports or questions. Every tool runs free in your browser, with no account and no uploads.`,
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
      <section>
        <h2>What to send us</h2>
        <ul>
          <li>
            <strong>Tool ideas</strong> — a converter, calculator or editor you wish existed here.
          </li>
          <li>
            <strong>Bug reports</strong> — a tool that misbehaves, crashes or produces a file you
            can't open.
          </li>
          <li>
            <strong>Questions</strong> — how a tool works, what a setting does, or which tool fits
            the job you have in mind.
          </li>
          <li>
            <strong>Feedback</strong> — what feels awkward, slow or unclear when you use the site.
          </li>
        </ul>
      </section>
      <section>
        <h2>Helpful details for a bug report</h2>
        <p>If something went wrong, these details let us reproduce it quickly:</p>
        <ul>
          <li>Which tool you were using, and the page it is on.</li>
          <li>What you were trying to do, step by step.</li>
          <li>What happened, and what you expected instead.</li>
          <li>Your browser and device, for example Chrome on Android or Safari on iPhone.</li>
          <li>The file type and rough size you started with, if a file was involved.</li>
        </ul>
      </section>
      <section>
        <h2>Private by design</h2>
        <p>
          Your files never leave your device. All editing and converting happens locally inside your
          browser—your files are never uploaded to a server, no account is needed, and nothing is
          saved after you close the tab. Email is the only way we hear from you, and we only use it
          to reply.
        </p>
      </section>
      <section>
        <h2>Elsewhere on the site</h2>
        <p>
          You can <Link to="/tools">browse every tool</Link>, read{" "}
          <Link to="/about">about {brand.name}</Link>, or check{" "}
          <Link to="/privacy">how your data is handled</Link>.
        </p>
      </section>
    </TextPage>
  );
}
