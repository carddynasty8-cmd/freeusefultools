<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- **Local tools, backend only for Premium.** Tools never call a backend or upload files. Lovable Cloud and Stripe are used solely for Premium checkout, for lifetime-code activation and for the owner-only admin; no other database, auth, storage or paid API. No AI models or AI services, ever. Why: owner lifted the no-backend rule for Premium only; tools must stay on-device and portable.
- **Premium uses lifetime codes.** Public checkout, confirmation and activation live in `src/lib/premium.functions.ts` over `stripe.server.ts`; Stripe must confirm the paid code before activation, with a three-device cap enforced in Cloud. `/api/public/stripe-webhook` verifies signatures and records paid codes idempotently. `PremiumSession` checks only saved codes; free visitors make no backend requests. Public Cloud settings use paired runtime overrides or bundled VITE settings via `cloud-connection.ts`, so Vercel needs only Stripe's secret and webhook signing secret entered manually. Owner reads use `requireCloudAuth` with the generated bearer attacher and a server-side role check. Why: customer accounts were replaced by codes at the owner's request while keeping private orders and simple Vercel setup.
- **Portability.** App code uses only standard open-source packages; no Lovable-specific runtime imports in `src/components`, `src/data`, `src/lib/registry.ts` or routes. Why: future Vercel deployment.
- **Registry is the only source of tools.** `src/data/tools.ts` and `src/data/categories.ts`, read through `src/lib/registry.ts`. Never hard-code a tool list, count or tool URL elsewhere. Why: adding a tool must be a one-entry change.
- **Availability and access are separate fields** on a tool (`availability`, `access`, `premiumFeatures`). Why: a tool can be available while some features are Premium.
- **Working tools** are composed from `src/components/tools/workspace/*` and registered in `src/components/tools/implementations.ts`; unregistered tools render `ComingSoonPanel`. Never render non-working controls. Why: no fake interfaces.
- **Branding** lives in `src/config/brand.ts` and the tokens in `src/styles.css`; components use semantic tokens only. Dark is the default theme (`dark` class on `<html>`, `.dark` tokens); the sidebar toggle switches to the light `:root` tokens and stores the choice in `localStorage`. Why: owner asked for the dark sidebar-and-cards look.
- **Page metadata** goes through `seo()` in `src/lib/seo.ts`.
- **Local PDF and archive processing.** Load PDF.js with its bundled worker, pdf-lib and fflate from browser handlers or effects; never use a remote worker or upload documents. Why: standalone portability and on-device processing.
- **`/admin` is owner-only.** Routes live under `src/routes/_authenticated/` (client-only session gate, redirect to `/auth`); the admin layout checks `has_role(admin)`. Page guards are interface only: private reads go through `src/lib/admin.functions.ts`, which re-checks sign-in and the role, and payment facts come from Stripe, never from database rows. Signed-out visitors on public pages make no backend calls. `__root.tsx` skips the site header and footer for `/admin`. Why: buyer details are private and anonymous callers can write code rows.
- **Fonts.** Text to SVG outlines text with `opentype.js` from `.woff` files bundled through `@fontsource/*` (`?url` imports, loaded in effects). Only Font Pairing loads a remote stylesheet (Google Fonts), and its page says so. Why: outlines must work offline of any font service; pairing previews need the real typefaces.
- **Links between tools in copy** are `[[tool-slug]]` tokens in `src/data/companions.ts` and category `tasks`, rendered by `LinkedText`; never write a tool name or URL into that copy. Why: names and links must follow the registry.
- **Rendered user HTML is sanitized.** Markdown (`marked`) and pasted HTML go through DOMPurify in `src/components/tools/text-tools/markdown.ts` before any `dangerouslySetInnerHTML`; `turndown` is loaded on demand in the browser. Why: visitor text must never run script on the page.
- **Regex execution stays in a terminable browser worker.** Never fall back to running visitor patterns on the UI thread. Why: pathological expressions must time out without freezing the page.
- **Site navigation** is one list, `src/components/navigation/SidebarNav.tsx`, shown in the fixed sidebar at `xl` and in the `MobileNav` sheet below it. Why: the two menus must never drift apart.
- **Live tool browser.** Homepage, directory, categories and direct tool pages use `ToolBrowser`; the selected slug and expanded state live in URL search, and the workspace uses the unchanged registry implementation keyed by slug. Expansion keeps the same mounted workspace. The list and the workspace stay on one screen at every width (a swipeable card strip above the workspace under 900px); selecting a card never hides the list. Why: the three-column interface must retain tool functions, inputs and public URLs.
