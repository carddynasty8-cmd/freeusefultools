import { createFileRoute, Link } from "@tanstack/react-router";

import { TextPage } from "@/components/layout/LegalPage";
import { brand } from "@/config/brand";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    links: [{ rel: "canonical", href: `${brand.siteUrl}/privacy` }],
    meta: seo({
      title: "Privacy Policy",
      description: `How ${brand.name} processes files locally, uses advertising and visitor analytics, and handles optional Lifetime payments and activation data.`,
    }),
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <TextPage title="Privacy Policy" intro="Last updated: January 1, 2027">
      <section>
        <h2>Who this policy covers</h2>
        <p>
          This policy explains how {brand.name}, available at {brand.domain}, handles information
          when you use our tools, browse the site, contact us or buy optional Lifetime Premium.
          Processing your files locally does not mean the website makes no network requests:
          advertising, fonts, visitor statistics and payments are described separately below.
        </p>
      </section>
      <section>
        <h2>Your files and tool inputs</h2>
        <p>
          Files you choose and text you enter into our tools are processed on your device inside
          your browser. Our tools do not upload your documents, images or tool inputs for processing
          or save them in our online storage. This also applies to Lifetime batch exports.
          Keep your original files and download any results you want to keep before closing the tab.
        </p>
        <p>
          The browser holds working copies while a tool is open. Downloads remain wherever you
          choose to save them. Do not include private files in support emails unless you intend to
          share them with us; a description or a redacted screenshot is usually enough.
        </p>
      </section>
      <section>
        <h2>Browser storage and owner sign-in</h2>
        <p>
          We save your theme preference in your browser. If you activate Lifetime Premium, we also
          save your code and a randomly generated device identifier there so we can check your
          activation on later visits. A temporary session value prevents repeated automatic
          reloads after an error. These values are separate from your uploaded tool files.
        </p>
        <p>
          You can clear these values through your browser settings. Clearing storage or using a
          different browser may mean you need to enter your code again or create another activation.
          Free tools do not require an account. The site owner's private sign-in uses Lovable Cloud
          and saves authentication session information in the browser; it is not a customer account.
        </p>
      </section>
      <section>
        <h2>Lifetime purchases and activation</h2>
        <p>
          Stripe hosts our payment checkout. Payment information you enter there is sent to Stripe,
          not processed by a tool. We do not store your full card number or card security code.
          Stripe provides order details such as the buyer's name and email, payment status, amount,
          currency and purchase date. Read <a href="https://stripe.com/privacy">Stripe's Privacy Policy</a>
          {" "}for its handling of payment information.
        </p>
        <p>
          Lovable Cloud stores the lifetime code, its Stripe checkout reference, the purchase email
          when supplied, and device activation records. We use these records to verify paid codes,
          enforce the {brand.premium.deviceLimit}-device allowance and help with purchase problems.
          Activation checks contact our service and Stripe; your tool files are never included.
          Only the authorised site owner can view the private order dashboard.
        </p>
      </section>
      <section>
        <h2>Google advertising and cookies</h2>
        <p>
          The site loads Google AdSense code. Ads may be shown when Google approves the site and
          advertising is enabled. Third-party vendors, including Google, use cookies to serve ads
          based on your prior visits to this website or other websites. Google's advertising cookies
          enable it and its partners to serve ads based on your visits to this and other sites on
          the Internet. Other advertising vendors may also use cookies when serving ads.
        </p>
        <p>
          You can manage or opt out of personalised Google advertising through
          {" "}<a href="https://adssettings.google.com/">Google Ads Settings</a> and review other
          participating vendors' choices at <a href="https://www.aboutads.info/choices/">YourAdChoices</a>.
          See <a href="https://policies.google.com/technologies/ads">Google's advertising information</a>
          {" "}and <a href="https://policies.google.com/privacy">Google's Privacy Policy</a> for details.
          Browser cookie controls can also restrict cookies, although they may affect site features.
        </p>
      </section>
      <section>
        <h2>Google Tag Manager and fonts</h2>
        <p>
          We load Google Tag Manager to manage website tags. What those tags collect depends on
          the container's configuration; loading Tag Manager does not by itself mean every Google
          analytics product is enabled. Google describes its diagnostics and request-log handling
          in its <a href="https://support.google.com/tagmanager/answer/9323295?hl=en">Tag Manager privacy information</a>.
        </p>
        <p>
          Our website fonts and Font Pairing previews request fonts from Google Fonts. Google
          receives the IP address, requested font URL and browser request headers, which may include
          browser information and the referring page. Google Fonts does not set cookies for these
          requests. See <a href="https://developers.google.com/fonts/faq/privacy">Google Fonts privacy information</a>.
          Font requests do not upload your tool files.
        </p>
      </section>
      <section>
        <h2>Visitor statistics on our Lovable-hosted site</h2>
        <p>
          On our Lovable-hosted version, Lovable collects visitor analytics for us. It uses no
          cookies, stores nothing on your device, does not keep IP addresses and does not identify
          visitors. It records pages visited, where visitors came from, country, browser, operating
          system and device type, time on the site, page speed, errors, and clicks on buttons and links.
          Detailed data is kept for 90 days and daily summaries for a year.
        </p>
        <p>
          We record clicks and other actions for every visitor, unless your browser sends a Global
          Privacy Control signal. We count basic visit statistics for every visitor: pages visited,
          time on page, page speed and errors. This uses no cookies and doesn't identify you.
          Lovable collects this data for us. <a href="https://lovable.dev/privacy">Lovable's Privacy Policy</a>
          {" "}explains how it handles it. This analytics description applies where the Lovable visitor
          analytics service is present, not automatically to a separately hosted copy of the site.
        </p>
      </section>
      <section>
        <h2>Hosting and necessary cookies</h2>
        <p>
          The main website is hosted on Vercel, and we also provide a Lovable-hosted version. Hosting
          providers receive the requests needed to deliver pages and operate the site. See
          {" "}<a href="https://vercel.com/legal/privacy-notice">Vercel's Privacy Notice</a> for its
          information practices. On the
          Lovable-hosted version, our hosting provider sets one strictly necessary cookie. It makes
          sure every page you load comes from the same version of the site. It holds no information
          about you and expires within 7 days.
        </p>
      </section>
      <section>
        <h2>Contact, retention and your choices</h2>
        <p>
          When you email us, we receive your email address and the information you include. We use
          it to respond to your request. We keep purchase and activation records as needed to support
          lifetime access, resolve disputes and meet applicable recordkeeping obligations; support
          correspondence is kept as needed to handle the enquiry. We do not promise immediate deletion
          of records we must retain for legal or payment reasons.
        </p>
        <p>
          Depending on where you live, you may have rights to access, correct or request deletion
          of personal information, or object to certain uses. Contact
          {" "}<a href={`mailto:${brand.contactEmail}`}>{brand.contactEmail}</a> with your request.
          Please do not send card details or passwords. See our <Link to="/contact">Contact page</Link>
          {" "}for reporting problems and our <Link to="/terms">Terms of Service</Link> for use of the site.
        </p>
      </section>
      <section>
        <h2>Changes to this policy</h2>
        <p>
          We may update this policy when our services or information practices change. The date
          above identifies the latest version. Review this page before providing personal information
          or buying Lifetime Premium.
        </p>
      </section>
    </TextPage>
  );
}
