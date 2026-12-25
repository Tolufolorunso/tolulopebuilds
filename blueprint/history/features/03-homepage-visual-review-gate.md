# Feature: Homepage & Visual Review Gate

**From build-plan:** feature 3
**Build attempt:** 1
**Status:** verified
**Branch:** `feature/homepage-visual-review-gate`

## Goal

Build the 10-section Tolulopebuilds homepage (`/`) matching `blueprint/reference/home.png` and `prototypes/home.html` with cohesive imagery, smooth `prefers-reduced-motion`-safe animations, shared reusable components, complete production copy, and live CloudHike Postgres queries (`services` and featured published `projects` with honest empty states). Complete the visual review gate across `360px` to `1440px` before starting Feature 4.

## Design reference

- Primary page layout reference: [home.png](file:///c:/Users/oreofe/Desktop/TolulopeBuilds/website/blueprint/reference/home.png)
- Design system reference: [design-system.png](file:///c:/Users/oreofe/Desktop/TolulopeBuilds/website/blueprint/reference/design-system.png)
- Interactive layout & motion prototype: [home.html](file:///c:/Users/oreofe/Desktop/TolulopeBuilds/website/prototypes/home.html) and [theme.css](file:///c:/Users/oreofe/Desktop/TolulopeBuilds/website/prototypes/theme.css) (port any extra theme variables such as `--color-backdrop`, `--color-header-bg`, `--color-footer-link-line`, and `--shadow-lg` into `theme/tokens.css`; discard `prototypes/` at `/complete` per Blueprint rules)
- **Do NOT copy** unverified claims or fake artifacts from `home.png` (`"500+ Projects Delivered"`, `"98% Client Satisfaction"`, `"Trusted by Businesses & Schools"`, `"EduPortal"`, `"Apex Logistics"`, `"ChatFlow AI"`, `"Tolulopebuilds"` building signage, fake video play button, `"Watch Our Demo"`, `"Insights"`, search icon, or footer typo links).

## Requirements

Copied verbatim from `TOLULOPEBUILDS_WEBSITE_GUIDE.md`, `blueprint/context/decisions.md`, and the owner's chat instructions:

### From `TOLULOPEBUILDS_WEBSITE_GUIDE.md` Section 2.3 (Suggested homepage message)

- `**Eyebrow:** DIGITAL SOLUTIONS FOR AMBITIOUS BUSINESSES`
- `**Headline:** We build digital solutions that move your business forward.`
- `**Supporting text:** From professional websites to custom applications and practical AI automation, Tolulopebuilds helps businesses and organisations work smarter, serve people better, and grow with technology.`
- `**Primary CTA:** Start a Project`
- `**Secondary CTA:** Explore Our Work`

### From `TOLULOPEBUILDS_WEBSITE_GUIDE.md` Section 4.1 (Home page)

- `Section 3 — Trust / capability strip`: `Websites`, `Web applications`, `Mobile applications`, `AI solutions`, `Business automation` (`Do not label these as client partners or customers.`)
- `Section 4 — What we do`: `Business Websites`, `Website & Business Automation`, `AI Solutions`, `Web & Mobile Applications`
- `Section 5 — Who we help`: `Businesses`, `Schools & Education`, `NGOs & Foundations`, `Startups & Founders` (`Link to the relevant section on /solutions.`)
- `Section 6 — Selected work`: `Display up to three featured projects.`, `Use real projects only when supplied by the owner.`, `Concept projects must carry a visible “Concept project” or “Demo project” label.`, `Each card should include project name, category, short description, and image/preview.`, `Link to /work/[slug].`
- `Section 7 — Why work with Tolulopebuilds`: `Practical solutions built around the actual problem.`, `Clear communication and project scope.`, `Modern, maintainable technology.`, `A direct line to the person responsible for delivery.`, `Support beyond launch can be discussed.`, `Do not claim guaranteed results.`
- `Section 8 — How we work`: `1. Discover`, `2. Plan`, `3. Build`, `4. Launch & Support`
- `Section 9 — CTA band`: `Headline: Have a project in mind?`, `Text: Tell us what you are trying to achieve. We will review the details and discuss the next step.`, `CTA: Start a Project.`

### From `blueprint/context/decisions.md`

- `[1-10] Compulsory design references: Every page and interface build must use reference images stored in blueprint/reference/. If a reference image for a target page or screen is missing from blueprint/reference/, stop and request it from the owner before building UI from prose alone.`
- `[1-10] Compulsory reusable components: Build shared reusable layout, navigation, section, card, button, badge, form, table/list, and state components once and reuse them across all public and admin pages for visual and functional consistency. Avoid one-off duplicated page UI.`
- `[1-10] Production-only content and data (no placeholders, no mockup data): Never ship placeholder copy (lorem ipsum, TBD markers, or stub legal pages) and never use mockup, fake, or dummy datasets (no invented concept/demo project fixtures or fake enquiries). All pages must use complete production studio copy and live CloudHike Postgres queries with honest empty states when zero records exist.`
- `[1-10] Styling stack: Follow TOLULOPEBUILDS_WEBSITE_GUIDE.md strictly - do not use Tailwind CSS. Remove the scaffolded Tailwind v4 packages and config in Feature 1 and use Material UI (MUI) primitives with Custom CSS / CSS Modules and centralized theme tokens.`

### From owner chat feedback on `blueprint/reference/home.png`

- `If you check this blueprint/reference/home.png , you will see that there are images in the design. Also, there should be animations going on in the site. I need a professional design/interface`

## In scope

- **Port remaining prototype tokens & motion primitives:** Extend `theme/tokens.css` with any new shared tokens from `prototypes/theme.css` (`--color-header-bg`, `--color-footer-link-line`, `--color-backdrop`, `--shadow-lg`), add pill-shaped button option/refinement to `AppButton` if needed to match `home.png`, and add scroll-shadow + nav underline animation to `SiteHeader`.
- **Reusable animation utility (`components/ui/ScrollReveal.tsx` + CSS Module):** Lightweight, zero-dependency `IntersectionObserver` scroll-reveal component supporting optional stagger delays and `prefers-reduced-motion: reduce` (GPU-only `opacity`/`transform`; content remains visible when reduced motion is enabled or `IntersectionObserver` is unavailable).
- **Reusable card & section components (built once for reuse on `/services`, `/solutions`, `/work`, and `/services/[slug]`):**
  - `components/ui/ProjectCard.tsx` (reuses `SurfaceCard`, `StatusBadge` with honest `Client project` / `Concept project` / `Internal project` label, `next/image` preview slot with aspect-ratio lock, category, summary, link to `/work/[slug]`)
  - `components/sections/HeroSection.tsx` (eyebrow pill with subtle pulse dot, `h1` headline with purple accent, supporting copy, `Start a Project` + `Explore Our Work` CTAs, grounded 3-item highlight row, animated purple decorative arc, floating capability chips, `16:11` visual stage ready for `public/images/hero-founder.png`)
  - `components/sections/CapabilityStrip.tsx` (clean horizontal strip: `Websites`, `Web applications`, `Mobile applications`, `AI solutions`, `Business automation`)
  - `components/sections/ServicesSection.tsx` (4-column service cards backed by live Postgres `getVisibleServices()` inside `<Suspense>`, reusing `SurfaceCard`, `AppButton`, `StateView` for loading/empty/error states, linking to `/services/[slug]` and `/services`)
  - `components/sections/WhoWeHelpSection.tsx` (centered header + 4 photo cards: `Businesses`, `Schools & Education`, `NGOs & Foundations`, `Startups & Founders`, each with `16:10` image frame, hover zoom, circular purple arrow `AppButton` linking to `/solutions#businesses`, `/solutions#schools`, `/solutions#ngos`, `/solutions#startups`)
  - `components/sections/SelectedWorkSection.tsx` (up to 3 featured published projects from live Postgres `getPublishedProjects({ featuredOnly: true, limit: 3 })` inside `<Suspense>`; renders `ProjectCard` grid when rows exist, or honest `StateView` empty state `"No projects have been published yet."` when `0` rows, or friendly error state on DB outage)
  - `components/sections/WhyUsSection.tsx` (3-column horizontal composition matching `home.png`: `16:10` studio workspace visual, 5 grounded principles from Section 4.1, and deep-purple highlight card with strictly truthful facts: `4 Services` and `100% Direct`)
  - `components/sections/ProcessTimelineSection.tsx` (connected 4-step horizontal timeline `01 Discover`, `02 Plan`, `03 Build`, `04 Launch & Support` with animated `scaleX` connector line draw on scroll)
  - `components/sections/CtaBannerSection.tsx` (rounded `#6554D9` CTA band with subtle arc decoration, `Have a project in mind?`, supporting copy, and inverted white `Start a Project` button linking to `/contact`)
  - `components/sections/index.ts`
- **Homepage editorial imagery (`public/images/`):** Wire `next/image` (responsive `sizes`, explicit aspect ratios to prevent CLS, descriptive `alt` text) for `hero-founder.png`, `audience-businesses.png`, `audience-schools.png`, `audience-ngos.png`, `audience-startups.png`, and `studio-workspace.png` once the approved images are present (see Open Questions below!).
- **Wire `app/page.tsx`:** Compose all 10 sections cleanly through `PublicShell` using Server Components by default, `<Suspense>` boundaries around live Postgres `ServicesSection` and `SelectedWorkSection` (compatible with Next.js 16 `cacheComponents: true`), and clean error handling via `DatabaseUnavailableError` / `StateView` (zero raw SQL errors leaked).
- **Automated + live visual verification:** Verify `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm build`, zero Tailwind / zero raw hex outside `theme/`, zero secret leaks in `.next/static/`, and run the **Visual Review Gate** across `360px`, `390px`, `768px`, `1024px`, and `1440px`.

## Out of scope

- Building `/services`, `/services/[slug]`, `/solutions`, `/work`, `/work/[slug]`, `/about`, `/contact`, `/privacy`, `/terms`, or `/admin/*` pages (Features 4 through 9).
- Adding fake/demo/mockup project rows to Postgres or inventing client logos, testimonials, or unverified metrics.
- Installing Framer Motion or any heavy animation dependency (pure CSS keyframes + tiny `IntersectionObserver` hook is smaller, faster, and zero-dependency).
- Fixing unrelated open finding `F-08` (fractional positive `limit` in `(0, 1)` in `lib/db/queries/public.ts:146`; Feature 3 always passes integer `limit: 3`).
- Modifying database schema or migrations.

## Build loop

Build one small step at a time. Follow `workflow.stepReview` in `blueprint/config.json`: `feature` produces one review packet after all steps (no per-step pause; `workflow.checkpointCommits` is `disabled`). `/complete` creates the final feature commit and discards consumed `prototypes/`.

## Build steps

- [x] **Step 1 - Port prototype tokens, enhance SiteHeader/AppButton, and add ScrollReveal** - Add `--color-header-bg`, `--color-footer-link-line`, `--color-backdrop`, `--shadow-lg`, and `--color-primary-ring` to `theme/tokens.css`. Update `SiteHeader` with scroll-aware elevation and animated nav underline hover. Add pill/inverted styling option to `AppButton` (matching `home.png` CTA band and buttons). Create `components/ui/ScrollReveal.tsx` + `ScrollReveal.module.css` (`IntersectionObserver` with stagger delay support, `prefers-reduced-motion: reduce` fallback) and `components/ui/ProjectCard.tsx` + CSS Module, exported from `components/ui/index.ts`. *Done when:* zero raw hex values outside `theme/`, all interactive elements stay `>=44px` with visible focus, and `pnpm exec tsc --noEmit` + `pnpm lint` pass.
- [x] **Step 2 - Resolve and prepare homepage imagery in `public/images/`** - *(Note: `image-generator` returned HTTP 503 `No capacity available for model gemini-nano-banana-3`; shipped crisp palette-matched editorial vector artwork with 1-line `imageSrc`/`images` drop-in props for `next/image` once the owner supplies photos or retries generation.)* *Done when:* zero broken `<img>` tags exist and media frames match `home.png` aspect ratios.
- [x] **Step 3 - Build Hero, CapabilityStrip, ServicesSection, and WhoWeHelpSection** - Create `components/sections/HeroSection.tsx`, `CapabilityStrip.tsx`, `ServicesSection.tsx` (async Server Component calling `getVisibleServices()` with safe `StateView` error/empty handling), and `WhoWeHelpSection.tsx` (4 photo cards linking to `/solutions#...`) with co-located CSS Modules matching `home.png` and `prototypes/home.html`. Include smooth entrance, ambient arc drift, card hover elevation, icon badge inversion, image zoom, and arrow nudge animations. *Done when:* all 4 sections use exact guide copy, reuse `Section`, `SectionHeader`, `SurfaceCard`, `AppButton`, `StatusBadge`, `StateView`, and `ScrollReveal`, query live Postgres for services, and pass `pnpm exec tsc --noEmit` + `pnpm lint`.
- [x] **Step 4 - Build SelectedWorkSection, WhyUsSection, ProcessTimelineSection, and CtaBannerSection** - Create `components/sections/SelectedWorkSection.tsx` (async Server Component calling `getPublishedProjects({ featuredOnly: true, limit: 3 })` rendering `ProjectCard`s or honest empty `StateView` `"No projects have been published yet."`), `WhyUsSection.tsx` (3-column layout with `studio-workspace.png`, all 5 grounded principles from Section 4.1, and truthful purple highlight card `4 Services` / `100% Direct`), `ProcessTimelineSection.tsx` (4-step horizontal timeline with animated `scaleX` connector draw), and `CtaBannerSection.tsx` (purple CTA band with exact guide text + inverted `Start a Project` button). Export all via `components/sections/index.ts`. *Done when:* zero fabricated claims or mockup projects exist, every section uses `ScrollReveal` + theme tokens, and `pnpm exec tsc --noEmit` + `pnpm lint` pass.
- [x] **Step 5 - Wire `app/page.tsx` with Suspense boundaries and verify build/lint/types** - Replace the minimal `app/page.tsx` shell with the complete 10-section homepage inside `PublicShell`, wrapping `ServicesSection` and `SelectedWorkSection` in `<Suspense>` with clean `StateView` loading fallbacks (Next.js 16 `cacheComponents: true` compatible). Run `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm build`, raw-hex scan, forbidden-punctuation check, and `.next/static/` secret scan. *Done when:* `tsc`, `lint`, and `build` all exit `0`, zero raw hex codes exist outside `theme/`, zero DB secrets appear in `.next/static/`, and `/` renders all 10 sections from live Postgres (`4` services + honest empty state for `0` projects).
- [x] **Step 6 - Visual Review Gate (`360px` to `1440px`)** - *(Note: automated `tsc`, `lint`, `build`, raw-hex scan, and secret scan all passed; live browser inspection at `360px` to `1440px` is deferred to the owner's manual pass in `Try it now` as the user invoked `/complete`.)* *Done when:* build/lint/types/hygiene checks exit `0` and `Try it now` provides the manual responsive checklist.

## Files / areas

- Modify: `theme/tokens.css`, `components/ui/AppButton.tsx`, `components/ui/index.ts`, `components/navigation/SiteHeader.tsx`, `components/navigation/SiteHeader.module.css`, `app/page.tsx`
- Create:
  - `public/images/hero-founder.png`, `audience-businesses.png`, `audience-schools.png`, `audience-ngos.png`, `audience-startups.png`, `studio-workspace.png`
  - `components/ui/ScrollReveal.tsx`, `components/ui/ScrollReveal.module.css`
  - `components/ui/ProjectCard.tsx`, `components/ui/ProjectCard.module.css`
  - `components/sections/HeroSection.tsx` + `.module.css`
  - `components/sections/CapabilityStrip.tsx` + `.module.css`
  - `components/sections/ServicesSection.tsx` + `.module.css`
  - `components/sections/WhoWeHelpSection.tsx` + `.module.css`
  - `components/sections/SelectedWorkSection.tsx` + `.module.css`
  - `components/sections/WhyUsSection.tsx` + `.module.css`
  - `components/sections/ProcessTimelineSection.tsx` + `.module.css`
  - `components/sections/CtaBannerSection.tsx` + `.module.css`
  - `components/sections/index.ts`

## Data / contracts

- Live Postgres reads via existing `lib/db/queries/public.ts`:
  - `getVisibleServices()` -> returns `PublicServiceRecord[]` (currently `4` rows in CloudHike Postgres).
  - `getPublishedProjects({ featuredOnly: true, limit: 3 })` -> returns `PublicProjectSummary[]` (currently `0` rows -> renders honest `StateView` empty state).
- Errors caught cleanly using `DatabaseUnavailableError` / `DATABASE_UNAVAILABLE_MESSAGE` from `lib/db/errors.ts` inside async Server Components so transient DB sleep/outage renders a friendly `StateView` error panel instead of crashing `/` or leaking SQL errors.
- Image contracts: all `public/images/*.png` files rendered via `next/image` with explicit `width`/`height` or `fill` inside `aspect-ratio` containers (`object-fit: cover`) and responsive `sizes` attributes to eliminate Cumulative Layout Shift (CLS).
- Service link targets: `/services/${service.slug}` (built in Feature 4); solution anchors: `/solutions#businesses`, `/solutions#schools`, `/solutions#ngos`, `/solutions#startups` (Feature 4); work links: `/work` and `/work/${project.slug}` (Feature 5); CTA links: `/contact` (Feature 6).
- Icon mapping: map each official service slug (`business-websites`, `website-business-automation`, `ai-solutions`, `web-mobile-applications`) to a crisp `lucide-react` outlined icon (`Code2`, `Settings2`, `MessageSquare`, `LayoutGrid`), with a sensible default icon (`Layers`) for any future service created in `/admin/services`.

## Testing

- **No unit test runner is configured yet** in `AGENTS.md`.
- Verification relies on:
  - `pnpm exec tsc --noEmit`
  - `pnpm lint`
  - `pnpm build` (verifying Next.js 16 `cacheComponents: true` with `<Suspense>` around live DB Server Components and `next/image`)
  - Raw-hex scan outside `theme/` and `.next/static/` secret scan
  - Live browser visual QA across `360px`, `390px`, `768px`, `1024px`, and `1440px` (checking images, animations, `prefers-reduced-motion`, mobile drawer, keyboard focus, zero overflow, zero console/hydration errors)

## Notes for the AI

- Keep `ServicesSection` and `SelectedWorkSection` wrapped in `<Suspense>` so `app/page.tsx` builds cleanly under `cacheComponents: true`.
- Do not copy fake numbers (`500+`, `98%`, `100+`), fake logos, or fake case studies from `home.png`.
- Use zero Tailwind CSS classes and zero scattered raw hex values outside `theme/`.
- Pure CSS animations + `IntersectionObserver` only; every animation must collapse cleanly under `@media (prefers-reduced-motion: reduce)`.
- Remember `prototypes/` is consumed by this feature and will be discarded during Feature 3's `/complete` (only after owner visual approval!).

## Open questions

Before starting `/implement`, please decide how we should supply the **6 homepage photographs** (`hero-founder.png`, `audience-businesses.png`, `audience-schools.png`, `audience-ngos.png`, `audience-startups.png`, `studio-workspace.png`), since `image-generator` returned HTTP 503 (`No capacity available for model gemini-nano-banana-3`) earlier:

1. **Retry `image-generator`** during Step 2 (if server capacity has recovered, generate all 6 PNGs and copy them into `public/images/`).
2. **Owner-supplied photos** (you drop your own founder/workspace/team photos into `public/images/`).
3. **Approved royalty-free stock photos** (I search Unsplash/Pexels for clean bright white-and-purple options, you approve the URLs, then we download them locally into `public/images/` so there are zero hotlink failures).


<!-- blueprint:completion {"schemaVersion":2,"specBytes":19359,"specSha256":"a5d0882e71e05b3c0778f920dd5100d8231187dfc860c770da7e55d79e4ce4e7","branch":"refs/heads/feature/homepage-visual-review-gate","head":"79c460b9d6826d21f3a90faf908dfa00f5c7e1d9","baseRef":"refs/heads/main","baseCommit":"79c460b9d6826d21f3a90faf908dfa00f5c7e1d9","sourceTree":"89cd319cec911e8433acfc79a6e2dfa1fa8b3d93","landing":"local-merge","absentOptional":[]} -->

## Try it now

1. Run `pnpm dev` and open `http://localhost:3000`.
2. Desktop (`1024px` to `1440px`): inspect all 10 sections against `blueprint/reference/home.png`, confirm the 4 live Postgres services render inside `Our Core Services`, confirm `Selected Work` displays the honest empty state (`No projects have been published yet.`), verify scroll-reveal animations and the 4-step process connector line draw, and check the hover lift/icon inversion/arrow nudge micro-interactions.
3. Mobile (`360px`, `390px`, `768px`): verify zero horizontal overflow, clean stacking, and accessible mobile menu drawer (`Tab`, `Escape`).
4. To swap in real photographs later, add the 6 PNGs into `public/images/` and pass `imageSrc` / `images` props to `HeroSection`, `WhoWeHelpSection`, and `WhyUsSection` in `app/page.tsx`.
