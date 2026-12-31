# Current work
- [x] Keep neutral category headings in All tools only; remove coloured group accents and repeated category headings in filtered views.
- [x] Add category tabs to The Toolbox sorting page; check categories with both sorting options on phone and desktop.
- [x] Improve phone category touch targets and scrolling; verify swipe, arrow controls, selection, and desktop layout.
- [x] Apply the chosen #2 privacy note throughout the site and check phone layouts.
- [x] Emphasize tool category headings with subtle distinct colour accents; check both themes.
- [x] Replace the listing layout with a shared middle tool browser and live right-hand workspace.
- [x] Apply the layout to the homepage, directory, categories and direct tool pages without changing tool functions or metadata.
- [x] Check desktop and phone navigation, tool switching, search, image and PDF downloads, restart scrolling, light theme and input-preserving full-width mode; open all 88 direct tool pages and eight categories at both sizes.
- [x] Run all 371 tests and check the latest build result; save the changes.
- [x] Phone and tablet: keep the tool list on screen and swap the working tool in place when a card is tapped; check on phone, tablet and desktop.
- [x] Fix mobile header layout so the hamburger menu button stays inside the screen and clickable in Chrome across all phone widths.
- [x] Add "freeusefultools.com" in small letters under the top Toolbox logo only (not inside the hamburger menu).
- [x] Verify the header search icon button opens search cleanly on tap and click in Chrome (at top of page and after scrolling).
- [x] Page failed to load in Chrome ("This page didn't load"): reload once automatically before showing the error screen

## Premium ($19 lifetime code)
- [x] Connect the owner's own Stripe account (not Lovable's built-in payments)
- [x] Match how 3D Create Lab sells and checks its lifetime code: checkout, code shown after payment, 3-device limit, Stripe decides if a code is paid
- [x] Premium page at /premium with the buy button and the code box; checked wrong codes, unpaid codes, the device limit and that checkout opens
- [ ] Apply the Premium extras (owner let me choose): keep everything free today free; with a code raise PDF limits (size, pages, files per merge), raise image size and batch counts in the multi-photo tools; mark future new tools Premium-only
- [ ] Switch Premium on for visitors (`brand.premium.onSale`), add it to the menu and Pricing page — only after the extras above exist
- [ ] Live site on Vercel needs these settings before Premium works there: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY — owner's Vercel account
- [ ] Stripe webhook to /api/public/stripe-webhook (records a purchase if the buyer closes the tab) — needs the signing secret from the owner's Stripe account
- [ ] A real paid purchase has not been tested: the connected Stripe key is live, so it would charge $19

## Private Premium admin
- [x] Owner-only sign-in for carddynasty8@gmail.com and a protected /admin order dashboard (buyer name, email, payment status, amount, purchase date and lifetime code)
- [ ] Owner creates the account at /auth and confirms the email; the signed-in orders view is unchecked until then
- [x] After-payment screen: buyer gets the code, Copy and an Activate on this device button
