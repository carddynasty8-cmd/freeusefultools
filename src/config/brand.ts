/**
 * Single source of truth for branding. Rename or rebrand here (and in the
 * theme tokens in src/styles.css); nothing else hard-codes these values.
 */
export const brand = {
  name: "Toolbox",
  domain: "freeusefultools.com",
  siteUrl: "https://freeusefultools.com",
  freeToolsLabel: "100% Free Useful Tools",
  privacyShortLabel: "Your files never leave your device",
  tagline: "Everything you need. All in one place.",
  description:
    "Free online tools to edit images, create designs, convert files, and simplify everyday tasks.",
  /** Placeholder address: replace with the real contact address. */
  contactEmail: "hello@toolbox.example",
  supportUrl: "https://buymeacoffee.com/wd3d",
  /** Placeholder price: payments are not implemented. */
  premiumPrice: "$7.99",
  premiumPeriod: "month",
} as const;
