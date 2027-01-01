import { createFileRoute, Link } from "@tanstack/react-router";

import { TextPage } from "@/components/layout/LegalPage";
import { brand } from "@/config/brand";
import { registry } from "@/lib/registry";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () => ({
    links: [{ rel: "canonical", href: `${brand.siteUrl}/about` }],
    meta: seo({
      title: "About",
      description: `Discover how ${brand.name} brings free, local browser tools together in one workspace, with optional Lifetime batch exports and higher limits.`,
    }),
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <TextPage title={`About ${brand.name}`} intro="Useful tools, one familiar workspace, and files that stay on your device.">
      <section>
        <h2>What Toolbox is</h2>
        <p>
          {brand.name} is a collection of {registry.getToolCount()} tools across
          {" "}{registry.getCategories().length} categories, available directly at {brand.domain}.
          It is not a directory that sends you to other services: you select a tool here, use its
          controls and download your result from the same workspace.
        </p>
        <p>
          The collection covers {registry.getCategories().map((category) => category.name).join(", ")}.
          It is designed for everyday jobs that should not require installing a large application
          or creating an account just to get started.
        </p>
      </section>
      <section>
        <h2>How the workspace works</h2>
        <p>
          On a larger screen, the menu is on the left, the searchable tool collection is in the
          middle, and the selected tool works on the right. Selecting another tool changes the
          workspace without sending you to an unrelated website. On a phone, the tool cards form a
          swipeable row above the workspace, and the menu opens from the top corner.
        </p>
        <ul>
          <li>Browse a category or search for the task you want to complete.</li>
          <li>Select a tool, then choose a local file or enter the information it asks for.</li>
          <li>Adjust the settings, check the preview or result, and download your output.</li>
        </ul>
        <p>
          You can keep browsing the tool list while a workspace is open. Each tool also has its own
          address so you can bookmark it and return to the same task later.
        </p>
      </section>
      <section>
        <h2>Local tools, not uploaded files</h2>
        <p>
          Tool processing runs in your browser. Your selected files and tool inputs are not sent to
          our servers for editing or conversion, including when you export a batch with Lifetime
          Premium. This keeps processing on your device, but large files may still be limited by
          your browser's memory or the capabilities of your device.
        </p>
        <p>
          The website itself uses online services for pages, fonts, advertising, visitor statistics
          and optional payments. Those are separate from processing your files. Our
          {" "}<Link to="/privacy">Privacy Policy</Link> explains the distinction and what information
          these services receive.
        </p>
      </section>
      <section>
        <h2>Free first, optional Lifetime extras</h2>
        <p>
          Every available tool and its existing free features remain free, with no customer account
          needed. If you regularly process multiple files or need higher limits, optional
          {" "}{brand.premium.priceLabel} Lifetime Premium adds extras on eligible tools. It is a
          one-time purchase through Stripe, not a subscription, and uses a code on up to
          {" "}{brand.premium.deviceLimit} devices.
        </p>
        <p>
          Cards marked Free + Lifetime have paid extras alongside their free functions. Export
          Batch identifies tools that can package multiple processed files into a ZIP with Lifetime
          access. See <Link to="/pricing">Pricing</Link> for the current features and limits before
          choosing whether to buy.
        </p>
      </section>
      <section>
        <h2>Help us improve the collection</h2>
        <p>
          You can contact the site owner with a tool idea, an unclear instruction or a result that
          did not work as expected. Include the tool name, your browser and device, what you tried,
          and what happened. A redacted screenshot is helpful; you do not need to send the original
          private file.
        </p>
        <p>
          Visit <Link to="/contact">Contact</Link> or email
          {" "}<a href={`mailto:${brand.contactEmail}`}>{brand.contactEmail}</a>.
          Ready to start? <Link to="/tools">Browse the tool collection</Link>.
        </p>
      </section>
    </TextPage>
  );
}
