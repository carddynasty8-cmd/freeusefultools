# Current work

## Consistent scrolling cards
- [x] Give every phone scrolling card the same dimensions across categories.
- [x] Remove Export Batch card labels without changing batch-export functions or Lifetime pricing.
- [x] Verify scrolling, card selection and layout on two phone sizes and desktop; build is clear.

## Lifetime Premium and simple Vercel setup
- [x] Replace customer purchase accounts with $19 lifetime codes, three-device activation and direct checkout; keep all existing tools free.
- [x] Restore signature-verified Stripe webhook and owner-only orders showing name, email, amount, purchase date, code and devices.
- [x] Remove customer sign-up and account navigation; redirect retired URLs without deleting existing users or data.
- [x] Automatically supply public Cloud connection settings; only Stripe secret and webhook signing secret need manual Vercel setup.
- [x] Verify phone and desktop checkout, rejected code, pricing and non-admin lock-out; 412 tests pass and build is clear.
- [x] Owner added both Stripe variables and redeployed Vercel; live endpoint rejects unsigned requests and Stripe destination is active with both events.
- [ ] A real paid purchase and live webhook delivery remain untested; the connected live Stripe key would charge $19.
- [ ] Owner's signed-in order list remains untested; requires the owner to sign in.

## More Lifetime batch exports
- [x] Add local Premium batch ZIP export to 13 additional image tools, preserving free exports.
- [x] Add Unlock Lifetime · $19 by the tool count and rename unlock buttons.
- [x] Update Pricing; verify all 13 new batch ZIP exports on phone and desktop using simulated activation, free downloads, card indicators and Lifetime navigation. All 415 tests pass.
- [x] Add a small Lifetime batch-export indicator on eligible tool cards.

## AdSense review preparation
- [x] Replace draft Privacy Policy and Terms with factual policies for the current site.
- [x] Expand About with accurate purpose, tool workflow and free/Lifetime distinction.
- [x] Add ads.txt using the publisher ID already installed on the site.
- [x] Check the three pages on phone and desktop and verify plain-text ads.txt.
- [x] Cut repeated tool-list text on direct tool pages and make the privacy note accurate about servers; check on phone and desktop.

## Practical tool guides
- [x] Add unique use cases, worked examples, troubleshooting and limitations for 17 curated tools; keep workspaces unchanged.
- [x] Verify all 17 guide pages on phone and desktop, tool switching, server-rendered content and all 418 existing tests.
