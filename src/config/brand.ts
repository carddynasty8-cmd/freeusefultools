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
  contactEmail: "carddynasty8@gmail.com",
  supportUrl: "https://buymeacoffee.com/wd3d",
  /** Legacy placeholder shown only in the unlinked admin preview. */
  premiumPrice: "$7.99",
  premiumPeriod: "month",
  /**
   * Premium is a one-time lifetime code. While `onSale` is false the menu and
   * Pricing page do not mention it; /premium still works by direct address.
   */
  premium: {
    onSale: false,
    priceUsd: 19,
    priceLabel: "$19",
    deviceLimit: 3,
    codePrefix: "TBX",
  },
} as const;
