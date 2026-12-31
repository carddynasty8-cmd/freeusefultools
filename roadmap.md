# Current work

## Lifetime Premium and simple Vercel setup
- [x] Replace customer purchase accounts with $19 lifetime codes, three-device activation and direct checkout; keep all existing tools free.
- [x] Restore signature-verified Stripe webhook and owner-only orders showing name, email, amount, purchase date, code and devices.
- [x] Remove customer sign-up and account navigation; redirect retired URLs without deleting existing users or data.
- [x] Automatically supply public Cloud connection settings; only Stripe secret and webhook signing secret need manual Vercel setup.
- [x] Verify phone and desktop checkout, rejected code, pricing and non-admin lock-out; 412 tests pass and build is clear.
- [ ] Owner must redeploy Vercel, configure `/api/public/stripe-webhook` for checkout.session.completed and checkout.session.async_payment_succeeded, and add STRIPE_WEBHOOK_SECRET (not currently saved in Lovable).
- [ ] A real paid purchase and live webhook delivery remain untested; the connected live Stripe key would charge $19.
- [ ] Owner's signed-in order list remains untested; requires the owner to sign in.
