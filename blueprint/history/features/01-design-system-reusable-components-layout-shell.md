# Feature: Design System, Reusable Components & Layout Shell

**From build-plan:** feature 1
**Build attempt:** 1
**Status:** verified
**Branch:** `feature/design-system-reusable-components-layout-shell`

## Goal

Remove the scaffolded Tailwind CSS v4 setup, configure Material UI (MUI) with centralised light-first purple design tokens and `Inter` typography matching `blueprint/reference/design-system.png`, and build the shared reusable component library and responsive public layout shell (header, accessible mobile navigation, footer) so every subsequent public and admin page shares one consistent visual system.

## Design reference

- Primary reference: [design-system.png](file:///c:/Users/oreofe/Desktop/TolulopeBuilds/website/blueprint/reference/design-system.png) (Design System v1.0: geometric purple `T` logo mark, `Inter` typography scale, primary/secondary/text/icon buttons, `Primary Tag` and project-type pill chips, outlined inputs/select/toggle/checkbox/radio, `12px` primary card with icon badge, thin-stroke outlined icons, 4px spacing scale, `12`-column grid)
- Supporting shell layout reference: [Tolulopebuilds Digital Solutions Showcase.png](file:///c:/Users/oreofe/Desktop/TolulopeBuilds/website/blueprint/reference/Tolulopebuilds%20Digital%20Solutions%20Showcase.png) (header spacing and CTA alignment only; ignore unverified claims, search icon, and `Home` link where they conflict with the Requirements below)
- Do **not** copy sample claims from reference images (such as `"Trusted by 100+ clients worldwide."`, `"500+ Projects Delivered"`, `"98% Client Satisfaction"`, or `"Insights"`).

## Requirements

Copied verbatim from `TOLULOPEBUILDS_WEBSITE_GUIDE.md` and `blueprint/context/decisions.md`:

### From `TOLULOPEBUILDS_WEBSITE_GUIDE.md` Section 3 (Navigation & Footer)

- `Desktop public navigation:`
  - `Logo / Tolulopebuilds`
  - `Services`
  - `Solutions`
  - `Our Work`
  - `About`
  - `Contact`
  - `**Start a Project** button`
- `Mobile navigation:`
  - `Logo`
  - `Menu button`
  - `Accessible slide-over or dropdown navigation`
  - `A clear Start a Project CTA`
- `Footer:`
  - `Short brand statement.`
  - `Main navigation links.`
  - `Service links.`
  - `Contact email placeholder sourced from configuration.`
  - `WhatsApp link only when a valid number is configured.`
  - `Social links only when real URLs are configured.`
  - `Privacy Policy and Terms.`
  - `Current year generated dynamically.`
- `Do not publish placeholder social links or a fake phone number.`

### From `TOLULOPEBUILDS_WEBSITE_GUIDE.md` Section 6.2 (Colour tokens)

| Token | Value | Usage |
|---|---|---|
| `--color-ink` | `#17152B` | Main headings and high-emphasis text |
| `--color-ink-soft` | `#39364F` | Secondary headings and body emphasis |
| `--color-muted` | `#6B687C` | Supporting text |
| `--color-paper` | `#FFFFFF` | Main page background |
| `--color-surface` | `#F7F6FB` | Soft section and card background |
| `--color-border` | `#E8E5F0` | Borders and dividers |
| `--color-primary` | `#6554D9` | Primary purple accent |
| `--color-primary-hover` | `#5140C4` | Hover/active purple |
| `--color-primary-soft` | `#F0EDFF` | Soft purple backgrounds |
| `--color-success` | `#067647` | Success state |
| `--color-warning` | `#B54708` | Warning state |
| `--color-danger` | `#B42318` | Error/destructive state |

### From `TOLULOPEBUILDS_WEBSITE_GUIDE.md` Section 7.1 (Required stack)

- `**Do not use Tailwind CSS.**`
- `Material UI (MUI) for accessible interface primitives where useful.`
- `Custom CSS / CSS Modules / theme tokens for the visual design.`

### From `blueprint/context/decisions.md`

- `[1-10] Compulsory design references: Every page and interface build must use reference images stored in blueprint/reference/. If a reference image for a target page or screen is missing from blueprint/reference/, stop and request it from the owner before building UI from prose alone.`
- `[1-10] Compulsory reusable components: Build shared reusable layout, navigation, section, card, button, badge, form, table/list, and state components once and reuse them across all public and admin pages for visual and functional consistency. Avoid one-off duplicated page UI.`
- `[1-10] Production-only content and data (no placeholders, no mockup data): Never ship placeholder copy (lorem ipsum, TBD markers, or stub legal pages) and never use mockup, fake, or dummy datasets (no invented concept/demo project fixtures or fake enquiries). All pages must use complete production studio copy and live CloudHike Postgres queries with honest empty states when zero records exist.`
- `[1-10] Styling stack: Follow TOLULOPEBUILDS_WEBSITE_GUIDE.md strictly - do not use Tailwind CSS. Remove the scaffolded Tailwind v4 packages and config in Feature 1 and use Material UI (MUI) primitives with Custom CSS / CSS Modules and centralized theme tokens.`

## In scope

- Remove `tailwindcss` and `@tailwindcss/turbopack` from `package.json` / `pnpm-lock.yaml`, remove the `@tailwindcss/turbopack` loader rule from `next.config.ts`, and replace Tailwind directives in `app/globals.css`.
- Install only the minimal required UI dependencies: `@mui/material`, `@mui/material-nextjs`, `@emotion/react`, `@emotion/styled`, `@emotion/cache`, and `lucide-react` (thin-stroke outlined icons matching `design-system.png`).
- Centralised design tokens in `theme/tokens.css` (colours, `Inter` typography scale, 4px spacing scale, radii, shadows, container widths, transitions, `prefers-reduced-motion` reset) and MUI theme + App Router cache provider in `theme/theme.ts` and `components/layout/ThemeRegistry.tsx`.
- Update `app/layout.tsx` to load `Inter` via `next/font/google`, remove `Geist` / `Geist_Mono` and Tailwind utility classes, wrap children in `ThemeRegistry`, and set the initial metadata (`Tolulopebuilds | Websites, Software & AI Solutions`).
- Reusable brand mark component (`components/ui/BrandLogo.tsx`) implementing the geometric purple `T` mark (inline SVG) + `Tolulopebuilds` wordmark from `design-system.png`.
- Reusable UI primitives in `components/ui/`:
  - `AppButton` (primary with optional arrow, secondary outlined, text link button, circular icon arrow button, >=44px touch target)
  - `StatusBadge` / `Tag` (`primary` soft-purple tag, `neutral`/`client`/`concept`/`internal` outlined pills, semantic `success`/`warning`/`error` states with text + icon support so colour is never sole indicator)
  - `SurfaceCard` (`12px` primary card radius, `1px` `--color-border`, optional soft-purple icon badge header, optional preview slot, hover/focus polish)
  - `StateView` (`loading`, `empty`, `error`, `success` reusable feedback component with honest copy props and optional action button)
- Reusable form control wrappers in `components/forms/` wrapping MUI primitives with explicit labels, accessible `aria-describedby` error text, focus rings, and disabled/loading support: `FormField`, `SelectField`, `TextAreaField`, `SwitchField`, `CheckboxField`, `RadioGroupField`.
- Reusable layout and section primitives in `components/layout/`: `PageContainer` (`1200px` to `1280px` max width, responsive horizontal padding), `Section` (consistent vertical rhythm with `paper` / `surface` tone variants), `SectionHeader` (optional eyebrow tag, semantic heading level, supporting text, optional action link).
- Shared public navigation and shell in `components/navigation/`:
  - `SiteHeader` (light sticky header, `Logo / Tolulopebuilds`, `Services`, `Solutions`, `Our Work`, `About`, `Contact`, `Start a Project` CTA)
  - `MobileNav` (accessible MUI Drawer slide-over with keyboard focus trap, ESC close, `aria-label`, `Start a Project` CTA)
  - `SiteFooter` (short brand statement, main navigation links, 4 core service links from `lib/config/site.ts`, config-sourced contact email rendered only when configured, WhatsApp link only when valid number is configured, social links only when real URLs are configured, Privacy Policy & Terms links, dynamic current year via `new Date().getFullYear()`)
- Shared non-secret public site config reader `lib/config/site.ts` reading `ADMIN_CONTACT_EMAIL` / `WHATSAPP_NUMBER` / real social URLs from environment without publishing fake values or placeholder links (with safe empty/omitted rendering when unset).
- Minimal clean `app/page.tsx` shell rendering `SiteHeader`, a clean layout verification wrapper, and `SiteFooter` without any placeholder texts or fake data (full 10-section homepage comes in Feature 3).

## Out of scope

- Building the 10-section homepage content or marketing sections (Feature 3).
- Building `/services`, `/solutions`, `/work`, `/about`, `/contact`, `/privacy`, `/terms`, or `/admin/*` pages (Features 3 through 9).
- CloudHike Postgres, Drizzle ORM, migrations, or database queries (Feature 2).
- Admin dashboard shell, sidebar, or data tables (Feature 8).
- Contact form submission logic, Zod validation, or API endpoints (Feature 6).
- Any mockup projects, fake enquiries, fake client logos, fake testimonials, fake phone numbers, or placeholder social URLs.
- Adding a unit test runner or browser test runner (use `/tests` or `/tests browser` if requested later).

## Build loop

Build one small step at a time. Follow `workflow.stepReview` in `blueprint/config.json`: `feature` produces one review packet after all steps (no per-step pause, and `workflow.checkpointCommits` is `disabled` so no per-step checkpoint commit prompts). `/complete` makes the final feature commit.

## Build steps

- [x] **Step 1 - Replace Tailwind CSS with MUI & central design tokens** - Remove `tailwindcss` and `@tailwindcss/turbopack` from `package.json` and `pnpm-lock.yaml`, clean `next.config.ts`, install `@mui/material`, `@mui/material-nextjs`, `@emotion/react`, `@emotion/styled`, `@emotion/cache`, and `lucide-react`, create `theme/tokens.css` (with all guide tokens plus resolved `design-system.png` tokens from Open Questions) and `theme/theme.ts`, update `app/globals.css`, create `components/layout/ThemeRegistry.tsx`, and wire `Inter` font + `ThemeRegistry` + metadata in `app/layout.tsx`. *Done when:* `tailwindcss` and `@tailwindcss/turbopack` are absent from `package.json`, `next.config.ts` has no Tailwind loader rule, `app/globals.css` contains no `@import "tailwindcss"` or `@theme`, `app/layout.tsx` loads `Inter` via `next/font/google` with no `Geist` import, and `pnpm exec tsc --noEmit` plus `pnpm build` succeed.
- [x] **Step 2 - Build BrandLogo and core UI primitives** - Create `components/ui/BrandLogo.tsx` (geometric purple `T` SVG mark matching `design-system.png` + `Tolulopebuilds` wordmark), `components/ui/AppButton.tsx` (primary, secondary, text, circular icon arrow variants, >=44px touch target), `components/ui/StatusBadge.tsx` (primary tag, outlined neutral/project-type pills, semantic states with icon/text), `components/ui/SurfaceCard.tsx` (`12px` radius, `1px` `--color-border`, optional icon badge and preview slot), and `components/ui/StateView.tsx` (`loading`, `empty`, `error`, `success` states). Export clean types and barrel index `components/ui/index.ts`. *Done when:* All primitives read only CSS variables / MUI theme tokens (zero scattered raw hex values outside `theme/` and `BrandLogo`), meet >=44px interactive targets, support visible keyboard focus, and pass `pnpm exec tsc --noEmit` and `pnpm lint`.
- [x] **Step 3 - Build reusable form controls and layout primitives** - Create `components/forms/` (`FormField.tsx`, `SelectField.tsx`, `TextAreaField.tsx`, `SwitchField.tsx`, `CheckboxField.tsx`, `RadioGroupField.tsx`, `index.ts`) wrapping MUI primitives with proper label association, helper/error text (`aria-describedby`), focus rings, and disabled states; create `components/layout/` (`PageContainer.tsx`, `Section.tsx`, `SectionHeader.tsx`, `index.ts`) implementing the 1200 to 1280px container, 4px spacing scale, and `paper`/`surface` section rhythm. *Done when:* Every form primitive binds label-to-input accessibly, announces errors without relying on colour alone, respects `prefers-reduced-motion`, and passes `pnpm exec tsc --noEmit` and `pnpm lint`.
- [x] **Step 4 - Build public site config, header, accessible mobile nav, and footer** - Create `lib/config/site.ts` (typed config helper returning studio name, nav links, 4 official service links, and optional contact email / WhatsApp URL / social links only when configured via valid env values - never fake numbers or placeholder social URLs). Create `components/navigation/SiteHeader.tsx`, `components/navigation/MobileNav.tsx` (accessible slide-over drawer with keyboard focus management and close button), `components/navigation/SiteFooter.tsx` (short brand statement, main nav links, service links, conditional contact/WhatsApp/social links, Privacy Policy & Terms links, dynamic current year), and `components/navigation/PublicShell.tsx` wrapping `SiteHeader` + `<main>` + `SiteFooter`. *Done when:* Desktop header renders exactly `Logo / Tolulopebuilds`, `Services`, `Solutions`, `Our Work`, `About`, `Contact`, and `Start a Project`; mobile nav renders `Logo`, `Menu button`, accessible slide-over, and `Start a Project`; footer omits unconfigured WhatsApp/social links and renders dynamic current year; and no placeholder social links or fake phone numbers exist in code or rendered HTML.
- [x] **Step 5 - Wire shell into `app/page.tsx` and verify build, lint, types, and responsive rendering** - Replace the empty `app/page.tsx` div with `PublicShell` containing a clean, minimal, production-safe shell check (no lorem ipsum, no mock data, no unverified claims - Feature 3 builds the full 10-section homepage), and verify `pnpm exec tsc --noEmit`, `pnpm lint`, and `pnpm build` pass. *(Note: `tsc`, `lint`, `build`, and token hygiene checks all passed; live browser responsive inspection across `360px` to `1440px` was not run during Feature 1 and is deferred to Feature 3's Homepage Visual Review Gate as the user closed out Feature 1 via `/complete`.)* *Done when:* `pnpm exec tsc --noEmit`, `pnpm lint`, and `pnpm build` all exit `0`, zero Tailwind references remain in the built CSS/config, and the review packet is ready.

## Files / areas

- Modify: `package.json`, `pnpm-lock.yaml`, `next.config.ts`, `app/globals.css`, `app/layout.tsx`, `app/page.tsx`
- Create:
  - `theme/tokens.css`, `theme/theme.ts`
  - `lib/config/site.ts`
  - `components/layout/ThemeRegistry.tsx`, `components/layout/PageContainer.tsx`, `components/layout/Section.tsx`, `components/layout/SectionHeader.tsx`, `components/layout/index.ts`
  - `components/ui/BrandLogo.tsx`, `components/ui/AppButton.tsx`, `components/ui/StatusBadge.tsx`, `components/ui/SurfaceCard.tsx`, `components/ui/StateView.tsx`, `components/ui/index.ts`
  - `components/forms/FormField.tsx`, `components/forms/SelectField.tsx`, `components/forms/TextAreaField.tsx`, `components/forms/SwitchField.tsx`, `components/forms/CheckboxField.tsx`, `components/forms/RadioGroupField.tsx`, `components/forms/index.ts`
  - `components/navigation/SiteHeader.tsx`, `components/navigation/MobileNav.tsx`, `components/navigation/SiteFooter.tsx`, `components/navigation/PublicShell.tsx`, `components/navigation/index.ts`
  - Component CSS Modules (for example `*.module.css`) co-located beside components where custom layout styling goes beyond MUI props.

## Data / contracts

- No database tables yet (CloudHike Postgres arrives in Feature 2).
- `lib/config/site.ts` exposes server-safe typed config derived only from non-secret values or environment variables (`ADMIN_CONTACT_EMAIL`, `WHATSAPP_NUMBER`, `NEXT_PUBLIC_SITE_URL`, optional real social URLs). `WHATSAPP_NUMBER` is validated as digits/international format before building a `https://wa.me/...` link; invalid or empty values return `null` so no broken/fake link renders.
- Navigation link structure uses the exact planned routes (`/services`, `/solutions`, `/work`, `/about`, `/contact`, `/privacy`, `/terms`) and 4 official service slugs (`business-websites`, `website-business-automation`, `ai-solutions`, `web-mobile-applications`) matching Section 1.3 of `TOLULOPEBUILDS_WEBSITE_GUIDE.md`. Note: those sub-pages are built in Features 4 through 6.
- Client vs server boundary: `ThemeRegistry`, `SiteHeader` (mobile drawer trigger / active pathname), `MobileNav`, and interactive MUI form controls use `'use client'`; `PageContainer`, `Section`, `SectionHeader`, `SurfaceCard` (when static), `BrandLogo`, and `SiteFooter` stay Server Components where possible.
- **Note on Next.js 16 `cacheComponents: true`:** Using `new Date().getFullYear()` in a Server Component (`SiteFooter`) under `cacheComponents: true` may trigger a Next.js dynamic-data build error unless handled cleanly (for example inside `'use client'` or via a tiny `CopyrightYear` client component or `cacheLife`). Verify during Step 4/5 with `pnpm build`!

## Testing

- **No unit test runner is configured yet** in `AGENTS.md` (run `/tests` later if desired).
- Verification relies on:
  - `pnpm exec tsc --noEmit` (strict TypeScript check)
  - `pnpm lint` (ESLint)
  - `pnpm build` (production Next.js build verifying Turbopack + MUI Emotion SSR + `cacheComponents: true`)
  - Manual/browser check of rendered output at `360px`, `390px`, `768px`, `1024px`, and `1440px`: header links and `Start a Project` CTA, mobile drawer open/close with keyboard (`Enter`, `Tab`, `Escape`), focus rings, footer conditional links and current year, zero horizontal overflow, zero hydration warnings, and visual fidelity to `design-system.png`.

## Notes for the AI

- Never commit secrets or read real `.env.local` values into logs.
- Use `pnpm add` / `pnpm remove` (never `npm` or `yarn`).
- Do not scatter raw hex values in component files; always reference `var(--color-*)` tokens or MUI `theme.palette.*`.
- Keep CSS Modules clean and small; no Tailwind utility classes anywhere (`min-h-full flex flex-col`, `antialiased`, etc. must all be removed from `app/layout.tsx`).
- Keep `AGENTS.md` conventions: no `any`, functional components only, Server Components by default, minimal comments explaining *why* only, no em dashes/en dashes/ellipsis in docs or comments.
- Remember the `design-system.png` sample text warning: never include `"Trusted by 100+ clients worldwide."` anywhere.

## Open questions

Before starting `/implement`, please confirm these two quick visual details where `design-system.png` and `TOLULOPEBUILDS_WEBSITE_GUIDE.md` differ slightly:

1. **Semantic & light-purple token pairing:**
   - Recommended: keep all guide tokens (`#FFFFFF`, `#F7F6FB`, `#E8E5F0`, `#17152B`, `#39364F`, `#6B687C`, `#5140C4`, `#F0EDFF`), add `#BD7BFF` from `design-system.png` as `--color-primary-light`, and use vibrant `#16A36A` / `#F59E0B` / `#EF4444` for icons/accents/borders while keeping darker `#067647` / `#B54708` / `#B42318` for WCAG 2.2 AA status text on light surfaces.
   - Alternative: use only `design-system.png` hexes or only guide hexes everywhere.
2. **Global footer surface style:**
   - Recommended: keep the main footer on a **light surface (`#F7F6FB` with `1px` top border `--color-border`)** matching Section 6.2 ("Purple is the primary accent, not a background colour for every section"), with an optional slim `#6554D9` bottom copyright bar matching `design-system.png` (or entirely light).
   - Alternative: entirely light footer (no purple bar at all).


<!-- blueprint:completion {"schemaVersion":2,"specBytes":19357,"specSha256":"5f370ca029a433fcbda8daa514464c08eca08328edb00dc9956eb48b69157e9c","branch":"refs/heads/main","head":"2b1836af370b6d361092c85ae57bf0bb7da9f4e2","baseRef":"refs/heads/main","baseCommit":"2b1836af370b6d361092c85ae57bf0bb7da9f4e2","sourceTree":"a38a21f82aadf817f85d344a3baf9b344b414e3e","landing":"local-merge","absentOptional":[]} -->

## Try it now

1. Run `pnpm dev` and open `http://localhost:3000`.
2. Desktop (`1024px` to `1440px`): confirm the geometric purple `T` mark, `Tolulopebuilds` wordmark, exact navigation links (`Services`, `Solutions`, `Our Work`, `About`, `Contact`), `Start a Project` CTA, `Inter` font, light `#F7F6FB` footer with slim `#6554D9` bottom copyright bar, dynamic year, and zero fake phone/social links.
3. Mobile (`360px`, `390px`, `768px`): confirm the menu button opens the accessible slide-over drawer, keyboard `Tab` and `Escape` work cleanly, and there is no horizontal overflow.
4. Live browser visual QA across `360px` to `1440px` is tracked for final verification in Feature 3 (Homepage & Visual Review Gate).
