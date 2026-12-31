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

## Current Premium extras
- [x] Add optional Premium batch ZIP export to Image Compressor, Image Resizer, Image Converter modes, Social Media Resizer and JPG to PNG; preserve every free function.
- [x] Add higher limits for image intake, JPG to PNG collections, PDF Compressor, PDF to JPG and PDF Merger; test free and Premium boundaries.
- [x] Show accurate Premium extras and pricing; test phone and desktop, run tests and save.

## Premium ($19 lifetime code)
- [x] Connect the owner's own Stripe account (not Lovable's built-in payments)
- [x] Match how 3D Create Lab sells and checks its lifetime code: checkout, code shown after payment, 3-device limit, Stripe decides if a code is paid
- [x] Premium page at /premium with the buy button and the code box; checked wrong codes, unpaid codes, the device limit and that checkout opens
- [x] Apply the Premium extras (owner let me choose): keep everything free today free; with a code raise PDF limits (size, pages, files per merge), raise Image Compressor, Resizer and Converter limits and the JPG to PNG collection count; add optional image batch ZIP exports; no actual tools are locked
- [x] Switch Premium on for visitors (`brand.premium.onSale`), add it to the menu and Pricing page — only after the extras above exist
- [ ] Live site on Vercel needs these settings before Premium works there: STRIPE_SECRET_KEY, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY — owner's Vercel account
- [ ] A real paid purchase has not been tested: the connected Stripe key is live, so it would charge $19

## Private Premium admin
- [x] Owner-only sign-in for carddynasty8@gmail.com and a protected /admin order dashboard (buyer name, email, payment status, amount, purchase date and lifetime code)
- [x] Owner account exists, email is confirmed and admin role is present
- [ ] Signed-in orders view is unchecked — needs the owner to sign in with their password
- [x] After-payment screen: buyer gets the code, Copy and an Activate on this device button

## Owner sign-in
- [x] Check whether carddynasty8@gmail.com has an account and admin access; simplify owner sign-in without exposing buyer details.

## Premium by customer account (replaces device codes)
- [x] Customers create an account, pay $19 once, and Premium belongs to that account on any device
- [x] Account page showing what they bought: email used, order total, date, name
- [x] Admin: Premium orders (email, total, date, name) and a Customer accounts list
- [x] New accounts can pay right away without confirming their email (owner's choice)
- [x] Checked sign-up, sign-in, account page, checkout opening and admin lock-out on phone and desktop
- [ ] Owner's signed-in admin lists (orders, accounts) are unchecked — needs the owner's password
- [ ] A real paid purchase is untested: the connected Stripe key is live, so it would charge $19
