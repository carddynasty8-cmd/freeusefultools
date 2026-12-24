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
      description: `${brand.name} is a growing collection of free, browser-based tools for images, design, file conversion and everyday tasks.`,
    }),
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <TextPage title={`About ${brand.name}`} intro={brand.description}>
      <section>
        <h2>What we're building</h2>
        <p>
          {brand.name} brings useful everyday tools together in one place, with one consistent,
          simple design. We're starting with {registry.getToolCount()} planned tools across{" "}
          {registry.getCategories().length} categories and adding more over time.
        </p>
      </section>
      <section>
        <h2>Our principles</h2>
        <ul>
          <li>Basic tools are free and need no account.</li>
          <li>Tools are designed to run in your browser, so your files stay on your device.</li>
          <li>Every tool follows the same clear layout.</li>
          <li>We don't show a tool as working until it really works.</li>
        </ul>
      </section>
      <section>
        <h2>Where things stand</h2>
        <p>
          Every tool listed is ready to use, free, in your browser. You can{" "}
          <Link to="/tools">browse the full list</Link> to find what you need.
        </p>
      </section>
    </TextPage>
  );
}
