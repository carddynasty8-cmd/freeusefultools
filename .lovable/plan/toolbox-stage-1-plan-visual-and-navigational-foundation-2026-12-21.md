# Toolbox — Stage 1 plan (visual and navigational foundation)

## Goal

A polished, frontend-only tools platform: homepage, navigation, five categories, a searchable All Tools directory, one central tool registry, one reusable tool page with a Coming Soon state, a pricing page and an admin dashboard interface. No sign-in, database, payments, AI, backend services or image processing in this stage.

## Three points to confirm

1. **Framework.** The specification asks for Vite + React Router. A web app in this project is built on TanStack Start (React, TypeScript, Vite and Tailwind, with TanStack Router in place of React Router). Everything else in the specification is unaffected: same clean URLs, same folder idea, and it gives each page its own title and description for search engines, which a plain React Router app does not do well. The code can be connected to GitHub. The project stays portable: standard open-source packages only, no Lovable-specific packages or services in the app code, and nothing that ties hosting to Lovable. Moving to Vercel later is a hosting-setting change, not a rewrite; that switch itself is not part of this stage.
2. **Admin dashboard privacy.** With no sign-in in this stage, the admin area cannot be truly private. Proposal: it lives at `/admin`, is not linked from anywhere on the public site, is hidden from search engines, contains only sample layout (no real data, no working actions), and shows a clear notice that access control arrives with the backend stage. It must be locked behind sign-in before the site holds any real data.
3. **Navigation.** The specification's menu lists four categories but the platform has five. Proposal: show all five (Creator Tools included), generated from the category list so the menu never falls out of step.

## Pages and URLs

```text
/                      Homepage
/tools                 All Tools directory (search, category filter, sort)
/category/$slug        Category page (image-tools, design-tools, creator-tools,
                       file-converters, utilities)
/tools/$slug           Tool page (one template for all 45 tools)
/pricing               Pricing (Free, Premium at $7.99/month placeholder)
/about  /contact  /privacy  /terms     Simple footer pages
/admin                 Admin overview
/admin/tools  /admin/categories  /admin/users
/admin/subscriptions  /admin/analytics  /admin/settings
(not found)            Friendly 404 with search and link to All Tools
```

## Architecture

```text
data/categories.ts ──┐
data/tools.ts ───────┼─> lib/registry.ts (lookups, counts, related, search)
types/tool.ts ───────┘            │
                                  ▼
   Navigation · Homepage · Directory · Category pages · Tool pages
   Search dialog · Footer · Admin tables · Sitemap
```

Everything on screen reads from the registry. Adding a tool later means adding one entry; it then appears automatically in the directory, its category pages, search, related tools, tool counts, the admin tables and the sitemap with no other change. Nothing anywhere else lists tools by hand or stores a count; the homepage's popular tools are chosen by popularity rank, and related tools are worked out from shared categories. A test confirms a newly added entry shows up in all of these places.

Each tool entry holds: slug, name, short description, icon, primary category, optional extra categories, popularity rank, search keywords, how-to steps, FAQ, whether it accepts file uploads, and two separate settings:

- **Availability:** coming soon or available. Says whether the tool can be used at all.
- **Access:** free, premium, or free with premium features, plus an optional list of the individual features that need Premium. This lets a tool be available to everyone while, for example, batch processing or high-resolution export is Premium in a later stage.

The homepage's eight popular tools are simply the eight highest popularity ranks in the registry; changing a rank changes the homepage, with no separate list to maintain. The initial ranks put the eight tools named in the specification on top.

"SVG to PNG" is listed under both Design Tools and File Converters. It will be one tool with one page, shown in both categories: 45 unique tools, 46 listings.

## Shared components

- **Layout:** site header (desktop menu, mobile menu, search button), footer, page container, breadcrumbs, admin shell with its own sidebar.
- **Cards:** tool card (icon, name, description, Free/Premium badge, Coming Soon tag), category card (description and live tool count), feature card, pricing card.
- **Directory:** search field, category filter, sort control (A–Z or popularity), responsive grid, empty state.
- **Search:** one global search dialog opened from the header and from the homepage search bar, keyboard friendly, matching name, description, keywords and category.
- **Tool page:** header (breadcrumb, title, description, badges), workspace slot, how-to steps, FAQ, related tools.
- **Common:** section heading, badge, empty state, error state, loading skeleton.

## Tool page and Coming Soon

One template serves every tool. The workspace area is a slot: in this stage it shows a Coming Soon panel for all 45 tools, since none is implemented. No upload areas, settings or buttons that look functional but do nothing.

Each Coming Soon page is a finished product page in its own right: the tool's icon, name and a clear "In development" status, a short description of what it will do, a list of planned capabilities specific to that tool, its Free or Premium label, how it will work in three steps, common questions, related tools, and links onward to the category and All Tools. It should read as an intentional preview of the tool, never as a blank or broken page.

The tool workspace is built now as a set of reusable parts that every future tool shares: workspace frame, upload area (drag and drop plus Browse Files), settings panel, action bar (process and reset), result preview and download control. Each is a self-contained, accessible, mobile-ready piece with no tool-specific logic inside. In this stage they are not shown on any public page, because every tool is Coming Soon and showing them would be a fake interface; they are exercised by tests instead. A later stage builds a tool by composing these parts and registering it against its slug. No individual tool is implemented in this stage.

## Design direction

White background, light-gray surfaces, charcoal text, a single indigo-violet accent, rounded cards with fine borders, restrained hover transitions, no gradients or decorative graphics. Light theme only. A simple wordmark and icon for the temporary "Toolbox" name. All colors, type, corner radius and spacing are defined once as theme tokens and used everywhere, with no one-off colors in pages. The brand name, tagline, logo, contact address and price live in a single brand settings file, so a rename or rebrand is a change in two places: the theme and the brand settings.

Mobile comes first on every screen. The header collapses to a menu drawer; search opens full-screen on phones; tool and category cards reflow from one column up to four; directory filters become a horizontally scrolling row; the admin sidebar becomes a drawer and its tables scroll or stack into cards. Touch targets are comfortably large and nothing scrolls sideways.

## Pricing and admin content

- Pricing: two plans with the specified feature lists and the $7.99/month placeholder. "Free" button goes to All Tools. "Premium" is shown as not yet available (no fake checkout). A clear line that basic tools stay free.
- Privacy Policy and Terms of Service: placeholder text under a prominent "Draft — not yet a final policy" notice at the top of each page, to be replaced with proper policies before launch.
- Admin: seven sections with navigation. Hiding the address and excluding it from search engines is not security, so until sign-in exists the area holds only what is already public (the tool and category lists) and layout previews. Not linked from the header, footer, search or sitemap, and marked as hidden from search engines. No login screen or password prompt of any kind, and nothing sensitive: no real data, no working actions. Manage Tools and Manage Categories show real, read-only tables from the registry. Users, Subscriptions, Analytics and Settings show their intended layout with a "Requires backend — coming in a later stage" notice instead of invented figures.

## Search engines

Unique title, description and social sharing details for every page, including each tool and category page generated from the registry; semantic headings; a sitemap and robots file built from the registry; admin pages excluded.

## Implementation steps

1. Create the web app and set the theme (colors, type, radius, light-only).
2. Types, category list, the full 45-tool registry and registry helpers, with a small test that checks unique slugs, valid categories and correct category counts.
3. Site shell: header, mobile menu, footer, breadcrumbs, 404 and error screens.
4. Shared cards and common pieces.
5. Global search dialog.
6. Homepage: hero with search, popular tools (the eight specified), categories, why Toolbox.
7. All Tools directory and category pages.
8. Tool page template with Coming Soon panel, how-to, FAQ and related tools.
9. Pricing page and the four footer pages.
10. Admin shell and seven sections.
11. Page titles, descriptions, sharing details, sitemap and robots.
12. Check every link, the mobile menu, search and keyboard use in the running app at phone, tablet and desktop sizes, including the admin area.

## Placeholder content to replace later

Brand name and logo, the $7.99 price, the text of About, Privacy Policy and Terms of Service, the contact email address, and per-tool how-to and FAQ text (written generically per tool until each tool is real).

## Technical details

- Stack: TanStack Start, React, TypeScript, Vite, Tailwind, Lucide icons, shadcn-style UI primitives. No extra runtime dependencies beyond these.
- Folders: `src/routes` (file-based routes), `src/components/{layout,navigation,cards,tools,search,admin,common}`, `src/data/{tools,categories}.ts`, `src/lib/registry.ts`, `src/types/tool.ts`, `src/hooks`.
- Directory filter, sort and query are kept in URL search params so filtered views are shareable.
- Tool and category routes resolve the slug through the registry and return a proper not-found for unknown slugs.
- Icons are referenced in the registry as Lucide components; route paths are derived from slugs, never stored twice.
- Per-route `head()` supplies title, description and Open Graph tags; `/admin` routes set `noindex`.
- Workspace parts live in `src/components/tools/workspace/` and take their content and callbacks as props; a slug-to-implementation map (empty in this stage) decides whether the tool page renders a workspace or the Coming Soon panel.
- Registry types: `availability: "coming-soon" | "available"`, `access: "free" | "premium" | "freemium"`, `premiumFeatures?: string[]`.
- No AI of any kind, now or in tool implementations: no AI models, third-party AI APIs or AI-powered services. Recorded as a standing project rule.
- Later stages plug in without restructuring: a tool's implementation is registered against its slug and rendered into the workspace slot; premium gating and admin protection attach to the existing status and route boundaries.

## Strict rules for this stage

- Lovable Cloud is never enabled, initialized or used. No Supabase or any other hosted backend, database, sign-in, storage or paid API service is connected.
- The result is a standalone frontend project: source code in your GitHub repository, no dependency on Lovable hosting or cloud services, no AI functionality or AI APIs, no paid external services, no backend requirement, and a structure suitable for Vercel later.
- No individual tool is built.

## Not in this stage

Sign-in, user accounts, database, payments, AI, backend services, file uploads, any working individual tool, dark theme, Vercel deployment setup. Lovable Cloud is not enabled and the app calls no paid service.
