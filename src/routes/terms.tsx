import { createFileRoute, Link } from "@tanstack/react-router";

import { TextPage } from "@/components/layout/LegalPage";
import { brand } from "@/config/brand";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/terms")({
  head: () => ({
    links: [{ rel: "canonical", href: `${brand.siteUrl}/terms` }],
    meta: seo({
      title: "Terms of Service",
      description: `Terms for using ${brand.name}'s free browser-based tools and optional ${brand.premium.priceLabel} Lifetime Premium codes, including exports, payments and support.`,
    }),
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <TextPage title="Terms of Service" intro="Last updated: January 1, 2027">
      <section>
        <h2>Using the site</h2>
        <p>
          These terms apply to {brand.name} at {brand.domain}. By using the site, you agree to these
          terms. If you do not agree, do not use the service. You are responsible for using the tools
          lawfully and checking that their results are suitable for your task.
        </p>
      </section>
      <section>
        <h2>Free tools and local processing</h2>
        <p>
          Our available tools and their existing free features can be used without an account or
          payment. Files and tool inputs are processed in your browser, including when you use
          Lifetime export features. Keep a backup of original files and download results before
          closing the tool. Browser memory, supported formats and file limits can affect processing.
        </p>
      </section>
      <section>
        <h2>Your content and acceptable use</h2>
        <p>
          You keep your rights to the files, text and designs you provide. Using a tool does not
          transfer ownership of that content to us or give you rights to someone else's material.
          You must have permission to use any content you process or publish.
        </p>
        <ul>
          <li>Do not use the service for unlawful activity or to infringe others' rights.</li>
          <li>Do not attempt to access private orders, accounts or payment information.</li>
          <li>Do not attack the site, bypass payment verification or abuse activation checks.</li>
          <li>Do not resell, publish or distribute your Lifetime code as a shared access service.</li>
        </ul>
      </section>
      <section>
        <h2>Optional Lifetime Premium</h2>
        <p>
          Lifetime Premium is an optional one-time {brand.premium.priceLabel} USD purchase, not a
          recurring subscription. It provides a paid code for batch exports and higher limits on
          eligible tools, as described on our <Link to="/pricing">Pricing page</Link> and in each
          tool. It does not make every tool a batch tool or remove all browser and file limits.
          Review the features offered before purchasing.
        </p>
        <p>
          One code can be activated on up to {brand.premium.deviceLimit} devices. Keep it private
          and save a copy: it is your means of accessing the paid features without a customer
          account. Changing browsers or clearing browser storage can require another activation.
          If you have trouble with a code or its device allowance, contact us with your purchase
          email and order reference. Activation requires an Internet connection to verify payment.
        </p>
        <p>
          There is no recurring renewal charge for the lifetime code. The purchase is not a
          guarantee that the website will operate indefinitely, that every future tool will be
          included, or that a particular device or browser will always be supported. Any rights
          you have under applicable consumer law remain unaffected.
        </p>
      </section>
      <section>
        <h2>Payments, purchase issues and refunds</h2>
        <p>
          Stripe processes checkout. Review the final amount and payment details shown there before
          completing your purchase. A code becomes usable only after payment is verified; a cancelled
          or incomplete checkout does not unlock Premium.
        </p>
        <p>
          For duplicate charges, a missing code, an activation problem or a refund request, email
          {" "}<a href={`mailto:${brand.contactEmail}`}>{brand.contactEmail}</a> with your purchase email,
          order reference and a description of the issue. Do not send full card numbers or card
          security codes. Nothing in these terms limits a refund or other remedy required by law.
        </p>
      </section>
      <section>
        <h2>Results, availability and third-party services</h2>
        <p>
          Review exports before relying on them. Conversions can change quality, formatting,
          metadata or file size. Calculators and other informational tools are not professional
          legal, financial or medical advice. We do not guarantee error-free results, uninterrupted
          availability or compatibility with every browser.
        </p>
        <p>
          Where permitted by law, tools are supplied as available without warranties of fitness for
          a particular purpose. Nothing here excludes liability or consumer protections that cannot
          lawfully be excluded. Third-party checkout, advertising, fonts and linked websites operate
          under their own terms. Our <Link to="/privacy">Privacy Policy</Link> explains these services.
        </p>
      </section>
      <section>
        <h2>Changes and contact</h2>
        <p>
          We may maintain or update the tools, limits and these terms as the site develops. This
          page shows the date of the latest terms. Changes do not override mandatory consumer rights.
          For questions or problems, use our <Link to="/contact">Contact page</Link> or email
          {" "}<a href={`mailto:${brand.contactEmail}`}>{brand.contactEmail}</a>.
        </p>
      </section>
    </TextPage>
  );
}
