# Feature: Public Site Visual Upgrade, Motion, Static-First Architecture, Mobile Fixes & SEO

**From build-plan:** feature 4a
**Build attempt:** 1
**Status:** verified
**Branch:** `feature/public-site-visual-upgrade-motion-static-first-architecture-mobile-fixes-seo`

## Goal

Upgrade the entire public Tolulopebuilds website to fix mobile navigation and `/contact` ergonomics, eliminate unnecessary CloudHike Postgres queries on public marketing pages (keeping Postgres strictly for Enquiries, Admin Auth/Audit, and Published Projects), add high-quality fast-loading local imagery (`public/images/`) plus the Tolulopebuilds brand logo favicon while removing all default Next.js starter assets, enrich empty-feeling pages with real imagery and honest editorial showcases, add smooth professional `motion` animations across every page, and elevate SEO with `metadataBase`, dynamic Open Graph/Twitter images, manifest/icons, and JSON-LD structured data.

## Design reference

- Design system tokens & controls: [design-system.png](file:///c:/Users/oreofe/Desktop/TolulopeBuilds/website/blueprint/reference/design-system.png)
- Homepage & studio visual language: [home.png](file:///c:/Users/oreofe/Desktop/TolulopeBuilds/website/blueprint/reference/home.png) and [Tolulopebuilds Digital Solutions Showcase.png](file:///c:/Users/oreofe/Desktop/TolulopeBuilds/website/blueprint/reference/Tolulopebuilds%20Digital%20Solutions%20Showcase.png)
- Recorded visual authorization: [decisions.md](file:///c:/Users/oreofe/Desktop/TolulopeBuilds/website/blueprint/context/decisions.md) (`[4]`, `[4a, 7]`, `[4a]`)

## Requirements

Copied verbatim from `TOLULOPEBUILDS_WEBSITE_GUIDE.md` and `blueprint/context/decisions.md`:

### From `TOLULOPEBUILDS_WEBSITE_GUIDE.md`

- `Do not publish fixed prices yet. The owner can add pricing later after validating scope and demand.`
- `Do not invent a client, client quote, business result, or performance statistic. If a project is a concept, say so clearly.`
- `Do not fabricate a company history, team size, office address, certifications, or awards. The owner can supply additional biography details later.`
- `Unique title and meta description per public page.`
- `Noindex admin and login pages.`
- `Do not expose private dashboard URLs in the sitemap.`
- `No projects: “No projects have been published yet.”`

### From `blueprint/context/decisions.md`

- `[1-7] Compulsory design references: Every page and interface build must use reference images stored in blueprint/reference/. If a reference image for a target page or screen is missing from blueprint/reference/, stop and request it from the owner before building UI from prose alone.`
- `[1-7] Compulsory reusable components: Build shared reusable layout, navigation, section, card, button, badge, form, table/list, and state components once and reuse them across all public and admin pages for visual and functional consistency. Avoid one-off duplicated page UI.`
- `[1-7] Production-only content and data (no placeholders, no mockup data): Never ship placeholder copy (lorem ipsum, TBD markers, or stub legal pages) and never use mockup, fake, or dummy datasets (no invented concept/demo project fixtures or fake enquiries). All pages must use complete production studio copy and live CloudHike Postgres queries with honest empty states when zero records exist.`
- `[1-7] Styling stack: Follow TOLULOPEBUILDS_WEBSITE_GUIDE.md strictly - do not use Tailwind CSS. Remove the scaffolded Tailwind v4 packages and config in Feature 1 and use Material UI (MUI) primitives with Custom CSS / CSS Modules and centralized theme tokens.`
- `[4] Visual references for remaining Feature 4 public pages: Build /work, /work/[slug], /about, /contact, /privacy, and /terms from our locked blueprint/reference/design-system.png, blueprint/reference/home.png, and approved prototypes/ visual system using shared components.`
- `[4, 5] Contact form budget field: Do not put money or budget ranges on the public /contact enquiry form ("Dont put money").`
- `[4a, 5, 6, 7] Strict database boundary: Use CloudHike Postgres only for Enquiries, Admin Auth/Audit, and Published Projects. Public marketing pages, services, and public studio config must be static code/config with zero unnecessary DB calls on page load.`
- `[4a, 7] Imagery, favicon, and boilerplate cleanup: Provide high-quality, fast-loading optimized images in public/images/ across the public site, use the Tolulopebuilds site logo for the favicon and app icons, and remove all default Next.js images/assets from the project.`
- `[4a] Motion & visual polish: Add smooth, professional animations across all public pages and enrich visual layout/capability showcases so the site feels polished and complete without inventing clients or metrics.`

## In scope

- **Dependency:** Install `motion` via `pnpm add motion` for React 19 smooth animations (`motion/react` with `<MotionConfig reducedMotion="user">`).
- **Boilerplate asset removal & Tolulopebuilds brand favicon/icons:**
  - Delete default Next.js assets: `public/file.svg`, `public/globe.svg`, `public/next.svg`, `public/vercel.svg`, `public/window.svg`, and `app/favicon.ico`.
  - Add `app/icon.svg` using the Tolulopebuilds folded `"T"` brand mark (`#6554D9` + `#BD7BFF` on clean `#FFFFFF` rounded badge).
  - Add `app/apple-icon.tsx` (`180x180` via `next/og` `ImageResponse`) and `app/manifest.ts` (`Tolulopebuilds`, `theme_color: "#6554D9"`, `background_color: "#FFFFFF"`).
- **High-quality, fast-loading local imagery (`public/images/`):**
  - Generate (via `image-generator`) or save optimized, lightweight high-resolution studio images into `public/images/` (target WebP/JPEG/PNG optimized for fast LCP, rendered through `next/image` with explicit `sizes`, `priority` on hero LCP, lazy loading below the fold):
    - `hero-studio` (homepage hero)
    - `audience-businesses`, `audience-schools`, `audience-ngos`, `audience-startups` (homepage Who We Help + `/solutions`)
    - `studio-workspace` (homepage Why Us + `/about`)
    - `services-craft` (`/services` + `/contact` editorial visual)
- **Mobile navigation & `/contact` mobile fixes:**
  - Refactor `components/navigation/SiteHeader.tsx` and `components/navigation/MobileNav.tsx`:
    - Keep `mobileOpen` state and the hamburger trigger **outside `<Suspense>`** so tapping the hamburger button works immediately on every mobile viewport (`360px`+) without ever hitting a non-interactive fallback button.
    - Isolate `usePathname()` into a lightweight active-link wrapper inside `<Suspense>`.
    - Replace the MUI `Drawer` portal in `MobileNav.tsx` with a smooth, accessible `motion` slide-out drawer (`role="dialog"`, `aria-modal="true"`, Escape key dismissal, backdrop click dismissal, focus return, body scroll lock) tested across mobile widths.
  - Refactor `app/contact/page.tsx`, `components/forms/ContactForm.tsx`, `components/forms/ContactForm.module.css`, and `components/forms/SelectField.tsx`:
    - Remove `getPublicSiteSettings()` Postgres query from `app/contact/page.tsx` (read `getPublicSiteConfig()` statically so the form renders immediately with zero DB `<Suspense>` loading blocker).
    - Replace `left: -9999px` on `.honeypot` with clip-safe visually hidden CSS inside a `position: relative; overflow: hidden` form container so mobile viewports never suffer horizontal overflow/zoom glitches.
    - Use clean mobile-friendly select ergonomics (`SelectField` with `disableScrollLock` / responsive menu width or native select option) and responsive mobile card padding + stacked full-width submit CTA at `< 640px`.
- **Static-first DB boundary (zero unnecessary Postgres calls):**
  - Consolidate the 4 official studio services (`business-websites`, `website-business-automation`, `ai-solutions`, `web-mobile-applications`) as complete static records (`STATIC_SERVICES`, `getStaticServices()`, `getStaticServiceBySlug(slug)`) in `lib/config/services.ts`.
  - Switch `components/sections/ServicesSection.tsx`, `app/page.tsx`, `app/services/page.tsx`, `app/services/[slug]/page.tsx` (with `generateStaticParams()`), and `app/contact/page.tsx` off Postgres service/settings reads so all marketing pages prerender statically (`○`) with instant loads and zero DB sleep spinners.
  - Keep CloudHike Postgres reads strictly on published `projects` (`/work`, `/work/[slug]`, optional dynamic `SelectedWorkSection` on `/` that renders `null` when 0 projects exist so the homepage never displays an empty inbox box, and optional related work on `/services/[slug]` that renders cleanly without empty noise) and `POST /api/contact` writes (`enquiries`).
  - Update `app/sitemap.ts` to read the 4 static service slugs from `lib/config/services.ts` and query Postgres only for published `/work/[slug]` projects.
- **Smooth professional motion system (`components/motion/`):**
  - Create `components/motion/MotionProvider.tsx` (`<MotionConfig reducedMotion="user">`) wired into `components/layout/ThemeRegistry.tsx`.
  - Create `components/motion/MotionPrimitives.tsx` (`FadeIn`, `StaggerGroup`, `StaggerItem`, `HoverCard`, `AnimatedAccent`) using GPU-composited `transform`/`opacity` spring/ease curves.
  - Upgrade `components/ui/ScrollReveal.tsx` (or replace usages cleanly) and apply cohesive, restrained, smooth motion across **every public page** (`/`, `/services`, `/services/[slug]`, `/solutions`, `/work`, `/work/[slug]`, `/about`, `/contact`, `/privacy`, `/terms`): choreographed hero entrance, staggered section/card reveals, smooth interactive hover elevation, animated process timeline progression, smooth FAQ disclosure, and subtle ambient depth on hero and CTA bands.
- **Visual richness & eliminating the empty feel (honestly):**
  - Wire real `public/images/` photography into `HeroSection`, `WhoWeHelpSection`, `WhyUsSection`, `app/services/page.tsx`, `app/solutions/page.tsx`, `app/about/page.tsx`, and `app/contact/page.tsx`.
  - Add an honest **What We Build / Studio Capability Highlights** visual showcase on `/` (replacing the empty-feeling gap when 0 client projects are published) and richer split editorial layouts on `/services`, `/solutions`, `/about`, and `/contact` without inventing clients, quotes, or fake metrics.
- **Top-notch Production SEO:**
  - Upgrade `app/layout.tsx` and `lib/seo/metadata.ts` with `metadataBase`, `title.template` (`"%s | Tolulopebuilds"`), `keywords`, `authors`, `creator`, `openGraph`, and `twitter` (`card: "summary_large_image"`).
  - Create `app/opengraph-image.tsx` and `app/twitter-image.tsx` (`1200x630` branded `ImageResponse` cards).
  - Create `lib/seo/structured-data.ts` and `components/seo/JsonLd.tsx` (XSS-safe `<script type="application/ld+json">`) emitting `Organization`, `ProfessionalService`, and `WebSite` JSON-LD on `/`, `Service` + `FAQPage` + `BreadcrumbList` on `/services/[slug]`, and `BreadcrumbList` on `/services`, `/solutions`, `/work`, `/about`, and `/contact`.

## Out of scope

- Admin login, CloudHike Auth deployment, `/admin` dashboard pages, or `/api/admin/*` endpoints (Features 5 and 6).
- Modifying Postgres table schemas or dropping `services` / `site_settings` tables (keep Feature 2 migration intact with zero destructive changes).
- Changing `POST /api/contact` security/validation/rate-limit contract (keep Feature 4's verified API intact).
- Fabricating client projects, client testimonials, logos, or fake business statistics.

## Build loop

Build one small step at a time. Follow `workflow.stepReview` in `blueprint/config.json`: `feature` produces one review packet after all steps (`workflow.checkpointCommits` is `disabled`). Feature 4a touches broad public UI, navigation, SEO JSON-LD, and motion components without adding new auth/DB write endpoints; check `when-sensitive` carefully at completion (if unusually broad changes select independent review, follow the normal checkpoint + automatic review flow). `/complete` creates the final commit and lands via `local-merge`.

## Build steps

- [x] **Step 1 - Install `motion`, remove Next.js boilerplate assets, and add brand logo favicon/icons & manifest** - Run `pnpm add motion`. Delete `public/file.svg`, `public/globe.svg`, `public/next.svg`, `public/vercel.svg`, `public/window.svg`, and `app/favicon.ico`. Create `app/icon.svg` (Tolulopebuilds folded `"T"` logo), `app/apple-icon.tsx`, `app/manifest.ts`, `components/motion/MotionProvider.tsx`, `components/motion/MotionPrimitives.tsx`, `components/motion/index.ts`, and wire `MotionProvider` into `components/layout/ThemeRegistry.tsx`. *Done when:* `motion` is installed, zero default Next.js assets remain in `public/` or `app/favicon.ico`, brand icon/manifest compile cleanly, and `tsc` + `lint` pass.
- [x] **Step 2 - Generate/optimize fast-loading local imagery in `public/images/`** - Generate or save cohesive, light-and-purple-compatible, high-resolution, fast-loading images into `public/images/` (`hero-studio`, `audience-businesses`, `audience-schools`, `audience-ngos`, `audience-startups`, `studio-workspace`, `services-craft`) with lightweight file sizes ready for `next/image` WebP/AVIF delivery. *Done when:* all 7 local image files exist in `public/images/`, are non-empty optimized raster images, and are ready for `next/image` with zero external hotlinks.
- [x] **Step 3 - Fix mobile hamburger navigation and `/contact` mobile ergonomics** - Refactor `components/navigation/SiteHeader.tsx` and `components/navigation/MobileNav.tsx` so the hamburger trigger and `mobileOpen` state live outside `<Suspense>` (isolating `usePathname()` to active-link styling only) with a smooth, accessible `motion` slide-out drawer. Refactor `app/contact/page.tsx` (static `getPublicSiteConfig()`, zero DB read on load), `components/forms/ContactForm.tsx` + `.module.css` (clip-safe honeypot, responsive mobile spacing, full-width stacked mobile submit CTA), and `components/forms/SelectField.tsx` (clean mobile touch menu ergonomics). *Done when:* mobile hamburger trigger is interactive immediately outside `<Suspense>`, `/contact` renders with zero DB loading spinner and zero horizontal overflow on `360px`+, and `tsc` + `lint` pass.
- [x] **Step 4 - Switch marketing pages to static-first architecture & upgrade visuals + motion across all pages** - Consolidate the 4 official services as static data in `lib/config/services.ts`. Update `app/page.tsx`, `HeroSection`, `CapabilityStrip`, `ServicesSection`, `WhoWeHelpSection`, `SelectedWorkSection` (hide empty box on `/` when 0 published projects exist), `WhyUsSection`, `ProcessTimelineSection`, `CtaBannerSection`, `PageHero`, `FaqAccordion`, `app/services/page.tsx`, `app/services/[slug]/page.tsx` (`generateStaticParams()`), `app/solutions/page.tsx`, `app/about/page.tsx`, `app/work/page.tsx`, `app/work/[slug]/page.tsx`, `app/privacy/page.tsx`, and `app/terms/page.tsx` to use real `public/images/` photography, richer visual layouts, zero unnecessary DB queries, and smooth `motion` animations across every page. *Done when:* `/`, `/services`, `/services/[slug]`, `/solutions`, `/about`, `/contact`, `/privacy`, and `/terms` execute zero DB reads for static services/settings, every major section displays real imagery or polished visual structure, and `tsc` + `lint` pass.
- [x] **Step 5 - Upgrade production SEO (`metadataBase`, OG/Twitter images, JSON-LD) and run full verification** - Update `app/layout.tsx`, `lib/seo/metadata.ts`, and `app/sitemap.ts` (static services + dynamic published projects only). Create `app/opengraph-image.tsx`, `app/twitter-image.tsx`, `lib/seo/structured-data.ts`, and `components/seo/JsonLd.tsx`, wiring JSON-LD (`Organization`, `ProfessionalService`, `WebSite`, `Service`, `FAQPage`, `BreadcrumbList`) into the corresponding public pages. Run `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm build`, raw-hex scan, Tailwind scan, forbidden-punctuation scan, Next.js-asset-cleanup check, and `.next/static/` secret scan. *Done when:* `tsc`, `lint`, and `build` exit `0`, static marketing routes prerender cleanly (`○` / `●`), `/opengraph-image`, `/twitter-image`, `/icon.svg`, `/apple-icon`, `/manifest.webmanifest`, `/robots.txt`, and `/sitemap.xml` are present in build output, and all hygiene/secret scans report `0` issues.

## Files / areas

- Delete: `public/file.svg`, `public/globe.svg`, `public/next.svg`, `public/vercel.svg`, `public/window.svg`, `app/favicon.ico`
- Modify: `package.json`, `pnpm-lock.yaml`, `app/layout.tsx`, `app/page.tsx`, `app/sitemap.ts`, `app/services/page.tsx`, `app/services/[slug]/page.tsx`, `app/solutions/page.tsx`, `app/about/page.tsx`, `app/contact/page.tsx`, `app/work/page.tsx`, `app/work/[slug]/page.tsx`, `app/privacy/page.tsx`, `app/terms/page.tsx`, `components/layout/ThemeRegistry.tsx`, `components/layout/PageHero.tsx`, `components/navigation/SiteHeader.tsx`, `components/navigation/SiteHeader.module.css`, `components/navigation/MobileNav.tsx`, `components/forms/ContactForm.tsx`, `components/forms/ContactForm.module.css`, `components/forms/SelectField.tsx`, `components/ui/ScrollReveal.tsx`, `components/ui/FaqAccordion.tsx`, `components/sections/HeroSection.tsx`, `components/sections/CapabilityStrip.tsx`, `components/sections/ServicesSection.tsx`, `components/sections/WhoWeHelpSection.tsx`, `components/sections/SelectedWorkSection.tsx`, `components/sections/WhyUsSection.tsx`, `components/sections/ProcessTimelineSection.tsx`, `components/sections/CtaBannerSection.tsx`, `lib/config/services.ts`, `lib/seo/metadata.ts`
- Create:
  - `public/images/*` (7 optimized local studio/editorial images)
  - `app/icon.svg`, `app/apple-icon.tsx`, `app/manifest.ts`
  - `app/opengraph-image.tsx`, `app/twitter-image.tsx`
  - `components/motion/MotionProvider.tsx`, `components/motion/MotionPrimitives.tsx`, `components/motion/index.ts`
  - `components/seo/JsonLd.tsx`
  - `lib/seo/structured-data.ts`

## Data / contracts

- **Static vs DB boundary:**
  - **Static (zero DB queries):** `/services` (4 official services), `/services/[slug]` (service copy, deliverables, problems, FAQs), `/solutions`, `/about`, `/contact` (page render + env-backed public studio config), `/privacy`, `/terms`, homepage hero/services/who-we-help/why-us/process/CTA.
  - **CloudHike Postgres (live only where necessary):** `POST /api/contact` (`enquiries` insert), `/work` & `/work/[slug]` (`projects` published reads), optional `SelectedWorkSection` on `/` (hides gracefully when 0 published projects exist), and Admin routes in Features 5 and 6.
- **JSON-LD safety contract:** `JsonLd` escapes `<` as `\u003c` inside `JSON.stringify` before rendering `<script type="application/ld+json">` so no untrusted string can ever break out of the script tag.
- **Motion accessibility contract:** Global `<MotionConfig reducedMotion="user">` guarantees users with `prefers-reduced-motion: reduce` get instant, non-animated transitions automatically.

## Testing

- **No unit test runner is configured yet** in `AGENTS.md`.
- Verification relies on:
  - `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm build`
  - Hygiene & security scans: `0` raw hex outside `theme/`, `0` Tailwind/Geist references, `0` forbidden punctuation, `0` secret leaks in `.next/static/`, `0` leftover Next.js starter SVGs/favicon.
  - Build route table verification: confirming static prerendering (`○` / `●`) on marketing routes plus `/icon.svg`, `/apple-icon`, `/manifest.webmanifest`, `/opengraph-image`, `/twitter-image`, `/robots.txt`, and `/sitemap.xml`.

## Notes for the AI

- Keep `next/image` `sizes` accurate and mark only the above-the-fold Hero image `priority` so LCP stays fast and below-the-fold images lazy-load cleanly.
- Never scatter raw hex values outside `theme/` (note: Next.js `app/icon.svg`, `app/apple-icon.tsx`, `app/opengraph-image.tsx`, `app/twitter-image.tsx`, and `app/manifest.ts` run outside CSS custom properties / in `next/og` Satori, so centralize their palette constants cleanly or document their exact token match to `theme/tokens.css`).
- Do not break `POST /api/contact` or any existing Feature 4 API contract.
- Keep `blueprint/build-plan.md` line endings LF so `project-overview.md` normalized SHA-256 fingerprint stays valid.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":20145,"specSha256":"33339a53fe18b2dd551a6508e4774864578d3a32503b861a1579185a89cc3c68","branch":"refs/heads/feature/public-site-visual-upgrade-motion-static-first-architecture-mobile-fixes-seo","head":"0c1557bef427346b0f772ae3c24a1ef936f04955","baseRef":"refs/heads/main","baseCommit":"0c1557bef427346b0f772ae3c24a1ef936f04955","sourceTree":"c09b2879f23825127f9f32667cea364349d89e1a","landing":"local-merge","absentOptional":[]} -->

## Try it now

Run or do:

Start the dev server with `pnpm dev`, open `http://localhost:3000` in a mobile viewport (`375px` width), tap the top-right hamburger menu button, then navigate to `/services`, `/solutions`, `/about`, and `/contact`.

Expected:

- The mobile navigation drawer slides open smoothly on tap, closes via backdrop/close button/Escape, and the browser tab displays the Tolulopebuilds purple `"T"` logo favicon.
- Every major page loads immediately with zero DB loading spinners, displays crisp photography from `public/images/`, and animates smoothly on load and scroll.
- `/contact` renders the full 8-field form immediately without horizontal overflow or mobile select clipping.

This proves:

Mobile navigation, `/contact` mobile ergonomics, static-first rendering, real imagery, brand favicon, and smooth page motion work together across the public site.
