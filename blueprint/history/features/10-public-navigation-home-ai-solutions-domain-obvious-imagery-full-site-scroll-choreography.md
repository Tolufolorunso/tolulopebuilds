# Feature: Public Navigation (Home + AI Solutions), Domain-Obvious Imagery & Full-Site Scroll Choreography

**From build-plan:** feature 10
**Build attempt:** 1
**Branch:** feature/public-navigation-home-ai-solutions-domain-obvious-imagery-full-site-scroll-choreography
**Status:** verified

## Goal

Update the public navigation to lead with `Home` and `AI Solutions` alongside `Services`, `Solutions`, `Our Work`, `About`, `Contact`, and `Start a Project`; replace generic office imagery with unmistakable sector visuals (including a clear school/classroom environment for Schools & Education and community field outreach for NGOs) plus 4 dedicated service visuals across `/services` and `/services/[slug]`; add a flagship light-first "Practical AI for Everyday Operations" showcase on `/`; and bring cohesive scroll-linked motion to all public pages **except** `/privacy` and `/terms`, respecting `prefers-reduced-motion`.

## Design reference

- `blueprint/reference/design-system.png` and `blueprint/reference/home.png` (locked light-first white/lavender surfaces, `#17152B` ink, restrained `#6554D9` purple accent, `Inter` font).
- Reuse existing shared layout, UI, navigation, and motion components (`PageHero`, `Section`, `SectionHeader`, `SurfaceCard`, `AppButton`, `ScrollProgressBar`, `ParallaxLayer`, `EditorialReveal`, `ScrollScaleSection`, `StaggerGroup`, `StaggerItem`, `HoverLift`). No Tailwind CSS.

## Requirements

Exact lines copied from `blueprint/build-plan.md` and `blueprint/context/project-overview.md`:

- `Update public navigation to Home, AI Solutions, Services, Solutions, Our Work, About, Contact + Start a Project; replace generic office images in public/images/ with unmistakable sector visuals (including an obvious school/classroom environment for Schools & Education and field outreach for NGOs) plus 4 dedicated service visuals on /services and /services/[slug]; add a flagship "Practical AI for Everyday Operations" workflow showcase on /; and bring full scroll-linked motion (ScrollProgressBar, hero entrances, directional EditorialReveal, StaggerGroup, ParallaxLayer, ScrollScaleSection) to all public pages except /privacy and /terms while respecting prefers-reduced-motion.` (build-plan item 10)
- `Public top nav: Home, AI Solutions, Services, Solutions, Our Work, About, Contact + Start a Project button.` (project-overview UI/UX)
- `Light-first, editorial studio visual system (#FFFFFF / #F7F6FB surfaces, #17152B ink, restrained #6554D9 purple accent, Inter font) with scroll-linked choreography across all public pages except /privacy and /terms (prefers-reduced-motion compliant), domain-obvious audience and service imagery in public/images/, WCAG 2.2 AA accessibility (including drawer Tab/Shift+Tab focus trapping), and shared component reuse.` (project-overview UI/UX)
- `Avoid generic AI cliches ("revolutionising the future", "cutting-edge solutions", "one-stop solution", "unlock your potential", robot stock art, or glowing neon dark-mode tropes). Show AI through concrete, grounded business workflows.` (project-plan Brand voice and honesty rules)
- `Never fabricate clients, testimonials, client logos, reviews, revenue or performance metrics, company history, awards, office addresses, placeholder social links, or fake phone numbers.` (project-plan Brand voice and honesty rules)

Applicable recorded decisions from `blueprint/context/decisions.md`:

- `[1-7] Compulsory design references: Every page and interface build must use reference images stored in blueprint/reference/. If a reference image for a target page or screen is missing from blueprint/reference/, stop and request it from the owner before building UI from prose alone.`
- `[1-7] Compulsory reusable components: Build shared reusable layout, navigation, section, card, button, badge, form, table/list, and state components once and reuse them across all public and admin pages for visual and functional consistency. Avoid one-off duplicated page UI.`
- `[1-7] Styling stack: Follow TOLULOPEBUILDS_WEBSITE_GUIDE.md strictly - do not use Tailwind CSS. Remove the scaffolded Tailwind v4 packages and config in Feature 1 and use Material UI (MUI) primitives with Custom CSS / CSS Modules and centralized theme tokens.`
- `[4a, 7] Imagery, favicon, and boilerplate cleanup: Provide high-quality, fast-loading optimized images in public/images/ across the public site, use the Tolulopebuilds site logo for the favicon and app icons, and remove all default Next.js images/assets from the project.`
- `[4a] Motion & visual polish: Add smooth, professional animations across all public pages and enrich visual layout/capability showcases so the site feels polished and complete without inventing clients or metrics.`

## In scope

- Updating `MAIN_NAV_LINKS` in `lib/config/site.ts` to `Home` (`/`), `AI Solutions` (`/services/ai-solutions`), `Services` (`/services`), `Solutions` (`/solutions`), `Our Work` (`/work`), `About` (`/about`), `Contact` (`/contact`), plus `Start a Project` button.
- Refining active-link matching in `components/navigation/SiteHeader.tsx` (and `MobileNav.tsx` if needed) so `/services/ai-solutions` highlights `AI Solutions` only (not both `AI Solutions` and `Services`), and ensuring the desktop nav breakpoint/spacing in `components/navigation/SiteHeader.module.css` keeps all 7 links + logo + `Start a Project` button on one clean row without wrapping or overflowing across desktop widths (using mobile drawer below the desktop threshold).
- Avoiding duplicate `AI Solutions` link clutter in `SiteFooter.tsx` `Company` vs `Services` columns (keep `Home`, `Services`, `Solutions`, `Our Work`, `About`, `Contact` in `Company` and all 4 services including `AI Solutions` in `Services`).
- Replacing generic audience photos in `public/images/` (`audience-schools.jpg`, `audience-ngos.jpg`) and adding 4 dedicated service visuals (`service-websites.jpg`, `service-automation.jpg`, `service-ai-solutions.jpg`, `service-web-mobile-apps.jpg`), generated via `image-generator` in a cohesive bright light-first editorial photography style (no robot stock art, no neon dark-mode visuals, no baked-in unreadable text), optimized and rendered with `next/image` and accurate `alt` descriptions.
- Updating `lib/config/services.ts`, `app/services/page.tsx` (displaying each service's dedicated visual on its card), `app/services/[slug]/page.tsx`, `components/sections/WhoWeHelpSection.tsx`, and `app/solutions/page.tsx` to use the new domain-obvious images and accurate `alt` copy.
- Creating `components/sections/AiOperationsSection.tsx` and `AiOperationsSection.module.css` ("Practical AI for Everyday Operations") showcasing 4 concrete, honest workflow examples on `/` (light-first surfaces, zero fake client metrics/logos, clear links to `/services/ai-solutions` and `/contact?service=AI%20assistant%20%2F%20chatbot`), exported from `components/sections/index.ts` and mounted on `app/page.tsx`.
- Adding `animate?: boolean` (default `true`) to `components/layout/PageHero.tsx` using `StaggerGroup`/`StaggerItem` when enabled, keeping `/privacy` and `/terms` completely static (`animate={false}`, removing `<ScrollReveal>` from `app/privacy/page.tsx` and `app/terms/page.tsx`, zero `<ScrollProgressBar />`).
- Adding `<ScrollProgressBar />`, directional `EditorialReveal`, `StaggerGroup`/`StaggerItem`, `ParallaxLayer` on visual media frames, and `ScrollScaleSection` on closing/helper bands across `/services`, `/services/[slug]`, `/solutions`, `/work`, `/work/[slug]`, `/about`, and `/contact` (all honoring `prefers-reduced-motion` via existing motion hooks).

## Out of scope

- Interactive Gemini `AiSolutionFinder` widget or `/api/ai/solution-finder` endpoint (Feature 11).
- Admin `/admin/prospects` prospecting studio or `prospects` table migration (Feature 12).
- Any changes to `/admin/*` screens, Supabase auth, Storage, Postgres schema, or Resend email.
- Adding animations to `/privacy` or `/terms` (explicitly excluded).
- Fabricated metrics, client logos, testimonials, case studies, or stock robot/neon AI imagery.
- Replacing `hero-studio.jpg`, `services-craft.jpg`, `studio-workspace.jpg`, `audience-businesses.jpg`, or `audience-startups.jpg` unless visually inconsistent or generic during inspection.
- Fixing unrelated open P3 findings `F-04` to `F-07`.

## Build loop

Per `blueprint/config.json`:
- `workflow.stepReview`: `feature` (implement all ordered steps cleanly on the feature branch, verify each step, and present one complete review packet before `/complete`).
- `workflow.checkpointCommits`: `disabled` (no automatic per-step commits; `/complete` creates the final work commit).

## Build steps

- [x] **Step 1: Update public navigation (`Home`, `AI Solutions`) and responsive header/footer behavior**
  - Update `MAIN_NAV_LINKS` in `lib/config/site.ts` to exact order: `Home` (`/`), `AI Solutions` (`/services/ai-solutions`), `Services` (`/services`), `Solutions` (`/solutions`), `Our Work` (`/work`), `About` (`/about`), `Contact` (`/contact`).
  - Update active-state matching in `components/navigation/SiteHeader.tsx` (and check `components/navigation/MobileNav.tsx`) so:
    - `/` matches only `Home`.
    - `/services/ai-solutions` matches only `AI Solutions` (not `Services`).
    - `/services` and other `/services/[slug]` pages match `Services`.
  - Tune `components/navigation/SiteHeader.module.css` (`white-space: nowrap`, balanced padding/font size, and raising the desktop nav media breakpoint so all 7 links + brand logo + `Start a Project` never wrap or collide; below that breakpoint the accessible mobile drawer handles navigation).
  - Update `components/navigation/SiteFooter.tsx` so the `Company` column excludes the duplicate `/services/ai-solutions` link (which already lives under `Services`).
  - *Done when:* Desktop top nav renders `Home`, `AI Solutions`, `Services`, `Solutions`, `Our Work`, `About`, `Contact` + `Start a Project` on one clean row with no wrapping or horizontal overflow; `/services/ai-solutions` highlights only `AI Solutions`; `/services/business-websites` highlights `Services`; `/` highlights `Home`; mobile drawer renders all 7 links cleanly with existing focus trapping; and `SiteFooter` does not duplicate `AI Solutions`.

- [x] **Step 2: Generate and wire domain-obvious sector and service imagery**
  - Generate crisp, bright, light-first editorial images using the `image-generator` subagent (no robot stock art, no neon dark-mode visuals, no baked-in text/logos) and save optimized files under `public/images/`:
    - `public/images/audience-schools.jpg` (replace generic office scene with an unmistakable bright school classroom / teacher helping students at desks with books and laptops)
    - `public/images/audience-ngos.jpg` (replace generic office scene with an unmistakable community outreach / field NGO team working with community members outdoors or in a bright community hall)
    - `public/images/service-websites.jpg` (dedicated visual for Business Websites: clean light desk showing a modern responsive business website layout on laptop and phone)
    - `public/images/service-automation.jpg` (dedicated visual for Website and Business Automation: organized bright operations team desk with workflow dashboard/tablet and calm collaborative workspace)
    - `public/images/service-ai-solutions.jpg` (dedicated visual for AI Solutions: calm sunlit studio workspace showing grounded practical document and assistant workflow on a laptop screen, zero robots/neon)
    - `public/images/service-web-mobile-apps.jpg` (dedicated visual for Web and Mobile Applications: founder/engineer workspace with clean web portal on monitor and mobile app preview on phone)
  - Update `lib/config/services.ts` so each of the 4 services points to its own dedicated `imageSrc` and accurate `imageAlt`.
  - Update `app/services/page.tsx` and `app/services/services.module.css` to display each service's dedicated visual cleanly inside its card (`next/image` with responsive `sizes` and consistent aspect ratio).
  - Update `alt` copy in `components/sections/WhoWeHelpSection.tsx` and `app/solutions/page.tsx` so every image description matches the real depicted environment honestly.
  - *Done when:* `public/images/audience-schools.jpg`, `audience-ngos.jpg`, `service-websites.jpg`, `service-automation.jpg`, `service-ai-solutions.jpg`, and `service-web-mobile-apps.jpg` all exist, load with HTTP `200`, are distinct files (no reused service image paths across the 4 services), have zero robot/neon tropes, and render cleanly via `next/image` on `/`, `/services`, `/services/[slug]`, and `/solutions`.

- [x] **Step 3: Add flagship "Practical AI for Everyday Operations" showcase on `/`**
  - Create `components/sections/AiOperationsSection.tsx` and `components/sections/AiOperationsSection.module.css` using centralized CSS tokens (`#FFFFFF` / `#F7F6FB` surfaces, `#17152B` ink, `#6554D9` accent, zero Tailwind).
  - Present 4 concrete, grounded business workflows with clean `lucide-react` icons (no fabricated client metrics, percentages, testimonials, or fake logos):
    1. Inbound enquiry triage (capturing, categorizing, and routing project or admissions requests)
    2. Knowledge-grounded FAQ assistants (answering routine questions from approved company or school policies with human handoff)
    3. Document summarisation & intake (turning lengthy PDFs or forms into concise structured summaries for staff review)
    4. Draft replies with human approval (preparing personalised email or WhatsApp follow-ups reviewed before sending)
  - Include a featured calm visual column or panel showing `public/images/service-ai-solutions.jpg` with `ParallaxLayer`, directional `EditorialReveal`, `StaggerGroup`/`StaggerItem`, `HoverLift`, and CTAs pointing to `/services/ai-solutions` (`Explore AI Solutions`) and `/contact?service=AI%20assistant%20%2F%20chatbot` (`Discuss an AI Workflow`).
  - Export `AiOperationsSection` from `components/sections/index.ts` and mount it prominently on `app/page.tsx` right after `ServicesSection`.
  - *Done when:* `/` renders `"Practical AI for Everyday Operations"` with 4 concrete workflow cards, light-first styling, zero AI hype cliches or invented metrics, working links to `/services/ai-solutions` and `/contact?service=AI%20assistant%20%2F%20chatbot`, and smooth scroll-linked animation.

- [x] **Step 4: Roll out cohesive scroll choreography to all public pages except `/privacy` and `/terms`**
  - Update `components/layout/PageHero.tsx` to accept `animate?: boolean` (default `true`). When `true`, choreograph breadcrumb/eyebrow/title/description/actions using `StaggerGroup immediate` + `StaggerItem`; when `false`, render pure static markup with zero motion wrappers.
  - Strictly exclude legal pages: update `app/privacy/page.tsx` and `app/terms/page.tsx` to pass `animate={false}` to `PageHero`, remove `<ScrollReveal>`, and confirm zero `<ScrollProgressBar />` or motion imports on either route.
  - Add `<ScrollProgressBar />`, directional `EditorialReveal` (`up`, `left`, `right`, `scale`), `StaggerGroup`/`StaggerItem`, `ParallaxLayer` on visual media frames (without breaking aspect-ratio containers or `overflow: hidden`), and `ScrollScaleSection` on closing/helper bands across:
    - `app/services/page.tsx`
    - `app/services/[slug]/page.tsx`
    - `app/solutions/page.tsx`
    - `app/work/page.tsx`
    - `app/work/[slug]/page.tsx`
    - `app/about/page.tsx`
    - `app/contact/page.tsx`
  - Preserve full `prefers-reduced-motion` support (via existing `useReducedMotion()` guards in `components/motion/ScrollPrimitives.tsx` and `MotionPrimitives.tsx`) and never obscure essential content behind permanently hidden `opacity: 0` states.
  - *Done when:* `/`, `/services`, `/services/[slug]`, `/solutions`, `/work`, `/work/[slug]`, `/about`, and `/contact` all mount `<ScrollProgressBar />` and scroll-linked choreography (`EditorialReveal`, `ParallaxLayer`, `ScrollScaleSection`, hero entrance), while `/privacy` and `/terms` have zero motion wrappers or scroll progress bars.

- [x] **Step 5: Verify build, routes, imagery, motion boundaries, and visual checks**
  - Run `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm build`, and `pnpm audit --prod`.
  - Verify against a local production server (via temporary Node `.mjs` check in scratch dir, killed in `finally`):
    - Every public route (`/`, `/services`, `/services/business-websites`, `/services/website-business-automation`, `/services/ai-solutions`, `/services/web-mobile-applications`, `/solutions`, `/work`, `/about`, `/contact`, `/privacy`, `/terms`) returns HTTP `200`.
    - All 7 nav labels (`Home`, `AI Solutions`, `Services`, `Solutions`, `Our Work`, `About`, `Contact`) + `Start a Project` appear in HTML in order.
    - All 6 new/replaced image assets return HTTP `200` with valid image content-types and reasonable file sizes.
    - Zero motion/progress-bar markup leaks into `/privacy` and `/terms` source files (and no banned punctuation or Tailwind classes introduced).
    - If Chrome DevTools remote debugging is available, capture browser visual QA across `360px`, `768px`, `1024px`, `1280px`, and `1440px` checking header single-row layout, new images, `AiOperationsSection`, and scroll smoothness; otherwise report unavailable honestly under `verification.uiEvidence: "when-available"`.
  - *Done when:* All static gates and live route/asset checks pass cleanly, image quality and file sizes are confirmed, `/privacy` and `/terms` remain strictly unanimated, and zero unrelated files or secrets are touched.

## Files / areas

- Updated: `lib/config/site.ts`
- Updated: `components/navigation/SiteHeader.tsx`
- Updated: `components/navigation/SiteHeader.module.css`
- Updated: `components/navigation/MobileNav.tsx` (if active-state matching needs exact match alignment)
- Updated: `components/navigation/SiteFooter.tsx`
- Updated/New: `public/images/audience-schools.jpg`, `public/images/audience-ngos.jpg`, `public/images/service-websites.jpg`, `public/images/service-automation.jpg`, `public/images/service-ai-solutions.jpg`, `public/images/service-web-mobile-apps.jpg`
- Updated: `lib/config/services.ts`
- New: `components/sections/AiOperationsSection.tsx`
- New: `components/sections/AiOperationsSection.module.css`
- Updated: `components/sections/index.ts`
- Updated: `components/sections/WhoWeHelpSection.tsx`
- Updated: `components/layout/PageHero.tsx`
- Updated: `app/page.tsx`
- Updated: `app/services/page.tsx`, `app/services/services.module.css`
- Updated: `app/services/[slug]/page.tsx`, `app/services/[slug]/service-detail.module.css` (only if parallax wrapper needs styling)
- Updated: `app/solutions/page.tsx`
- Updated: `app/work/page.tsx`
- Updated: `app/work/[slug]/page.tsx`
- Updated: `app/about/page.tsx`
- Updated: `app/contact/page.tsx`
- Updated: `app/privacy/page.tsx`
- Updated: `app/terms/page.tsx`

## Data / contracts

- No database, auth, API, or environment variable changes.
- Navigation contract: `MAIN_NAV_LINKS` exact order `Home` (`/`), `AI Solutions` (`/services/ai-solutions`), `Services` (`/services`), `Solutions` (`/solutions`), `Our Work` (`/work`), `About` (`/about`), `Contact` (`/contact`), `primaryCta`: `Start a Project` (`/contact`).
- `StaticServiceRecord.imageSrc` maps 1:1 to 4 distinct images under `/images/service-*.jpg`.
- `PageHeroProps` adds optional `animate?: boolean` (default `true`).

## Testing

- No unit test runner or browser test runner is configured in `AGENTS.md`.
- Static gates: `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm build`, `pnpm audit --prod`.
- Route/asset/HTML verification script against built production server (all public routes `200`, nav link order, image HTTP `200` + content-type/size checks, legal-page motion exclusion check).
- Browser visual QA across `360px` to `1440px` when Chrome DevTools debugging is available; otherwise reported honestly as unavailable.

## Notes for the AI

- When generating images with `image-generator`, explicitly request bright daylight/light-first editorial photography matching the existing studio warmth (`#FFFFFF` / `#F7F6FB` compatible), with zero robot stock art, zero glowing neon/dark-mode tropes, and zero text overlays inside the generated artwork. Copy/save generated images into `public/images/` as clean `.jpg` or `.webp` files and verify they are reasonably sized (well optimized for `next/image`).
- Check `MobileNav.tsx` active-link logic too so `/services/ai-solutions` highlights `AI Solutions` only (not `Services`) on both desktop and mobile.
- Keep `/privacy` and `/terms` completely free of scroll progress bars, hero entrance animations, and `ScrollReveal` wrappers.
- Never use em dashes (U+2014), en dashes (U+2013), or ellipsis characters (U+2026) in copy, comments, or commit messages.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":20795,"specSha256":"1206e1f941775ad35b96666dcef1c3055e9f1d863d92e8992b49884ceeb9447b","branch":"refs/heads/feature/public-navigation-home-ai-solutions-domain-obvious-imagery-full-site-scroll-choreography","head":"29ad1e6e45474b7eeb9ea564a85c705577700e4f","baseRef":"refs/heads/main","baseCommit":"29ad1e6e45474b7eeb9ea564a85c705577700e4f","sourceTree":"3efb7241c1ca4b0e65103101842a86dffbfff592","landing":"local-merge","absentOptional":[]} -->

## Try it now

1. Run `pnpm dev` and open `http://localhost:3000`.
2. Confirm the top bar shows `Home`, `AI Solutions`, `Services`, `Solutions`, `Our Work`, `About`, `Contact`, and `Start a Project` on one clean row on desktop (collapsing to the mobile drawer below `1120px`).
3. Scroll `/` to inspect **Practical AI for Everyday Operations**, the new **Schools & Education** classroom photo, and the new **NGOs & Foundations** outreach photo.
4. Visit `/services`, `/services/ai-solutions`, `/solutions`, `/about`, and `/contact` to confirm the scroll progress bar, hero entrances, parallax frames, and all 4 dedicated service images.
5. Visit `/privacy` and `/terms` to confirm both legal pages remain calm and unanimated.
