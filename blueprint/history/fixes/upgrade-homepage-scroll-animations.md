# Fix: Upgrade homepage scroll animations

**Type:** Fix
**Status:** verified
**Branch:** `fix/upgrade-homepage-scroll-animations`

## The problem

The homepage (`/`) currently uses only uniform, basic fade-up reveals (`opacity: 0, y: 20`) and a binary IntersectionObserver toggle on the process timeline. While functional, it lacks the scroll-linked depth, continuous timeline scrubbing, reading progress cue, and editorial pacing expected of a designer-crafted studio website.

## Requirements

Copied verbatim from `TOLULOPEBUILDS_WEBSITE_GUIDE.md` Sections 6.6 and 6.7 and `blueprint/context/decisions.md`:

### From `TOLULOPEBUILDS_WEBSITE_GUIDE.md`

- `Use restrained motion:`
  - `Short transitions for hover/focus.`
  - `Small entrance transitions only where they improve hierarchy.`
  - `No constant animation.`
  - `Respect prefers-reduced-motion.`
  - `Do not make the page depend on animation to reveal essential information.`
- `Target WCAG 2.2 AA where practical:`
  - `Semantic HTML.`
  - `Correct heading hierarchy.`
  - `Visible keyboard focus.`

### From `blueprint/context/decisions.md`

- `[1-7] Compulsory reusable components: Build shared reusable layout, navigation, section, card, button, badge, form, table/list, and state components once and reuse them across all public and admin pages for visual and functional consistency. Avoid one-off duplicated page UI.`
- `[1-7] Styling stack: Follow TOLULOPEBUILDS_WEBSITE_GUIDE.md strictly - do not use Tailwind CSS. Remove the scaffolded Tailwind v4 packages and config in Feature 1 and use Material UI (MUI) primitives with Custom CSS / CSS Modules and centralized theme tokens.`
- `[4a] Motion & visual polish: Add smooth, professional animations across all public pages and enrich visual layout/capability showcases so the site feels polished and complete without inventing clients or metrics.`

## The fix

Build a cohesive, designer-grade scroll choreography layer on top of the already-installed `motion` (`motion/react`) package (zero new dependencies, zero Tailwind, zero raw hex colors, zero copy or DB changes):

1. **Reusable scroll primitives (`components/motion/ScrollPrimitives.tsx`, exported from `components/motion/index.ts`):**
   - `ScrollProgressBar` - fixed `2px` top scroll-progress hairline driven by `useScroll()` + `useSpring()`, styled with `var(--color-primary)`, disabled under `prefers-reduced-motion`.
   - `ParallaxLayer` - scroll-linked vertical parallax wrapper (`useScroll({ target, offset })` + `useTransform` + `useSpring`) that creates subtle depth as the user scrolls and renders static (`y: 0`) under `prefers-reduced-motion`.
   - `EditorialReveal` - refined viewport entrance (`up`, `left`, `right`, or `scale`) with smooth `[0.16, 1, 0.3, 1]` easing, subtle scale/y rise, and `viewport={{ once: true, amount: 0.16 }}` that disables motion under `prefers-reduced-motion`.
   - `ScrollScaleSection` - subtle scroll-scrubbed elevation/scale (`0.97 -> 1`) as featured bands (such as the final CTA banner) enter view.
2. **Homepage scroll choreography (`app/page.tsx` and `components/sections/*`):**
   - Mount `<ScrollProgressBar />` on `/`.
   - Layer the hero visual frame and floating studio chips (`HeroSection.tsx`) with subtle counter-directional `ParallaxLayer` depth on scroll (no constant idle animation).
   - Upgrade `CapabilityStrip`, `ServicesSection`, `WhoWeHelpSection`, `SelectedWorkSection`, and `WhyUsSection` with varied editorial `EditorialReveal` directions, staggered card cadence, and refined `HoverLift` depth.
   - Upgrade `ProcessTimelineSection.tsx` so the timeline connector line scrubs smoothly with real scroll progress (`useScroll` + `useSpring` `scaleX`) while steps reveal sequentially.
   - Wrap `CtaBannerSection.tsx` with `ScrollScaleSection` for an editorial closing reveal.

Must not break:
- Static-first zero-DB rendering of `/`.
- Exact production copy, links, semantic headings, keyboard focus, and `360px` to `1440px` responsive layout (no horizontal overflow from directional reveals).
- `prefers-reduced-motion` compliance (no constant animation, no essential content hidden).

## Build steps

- [x] **Step 1 - Add reusable scroll-linked motion primitives** - Create `components/motion/ScrollPrimitives.tsx` (`ScrollProgressBar`, `ParallaxLayer`, `EditorialReveal`, `ScrollScaleSection`) + `components/motion/ScrollPrimitives.module.css` using `motion/react` (`useScroll`, `useTransform`, `useSpring`, `useReducedMotion`) and theme tokens only, and export them from `components/motion/index.ts`. *Done when:* all four primitives respect `prefers-reduced-motion`, contain zero raw hex colors and zero constant animations, and `pnpm exec tsc --noEmit` + `pnpm lint` pass.
- [x] **Step 2 - Apply editorial scroll choreography across homepage sections and verify** - Wire `ScrollProgressBar` in `app/page.tsx`, add subtle scroll parallax to `HeroSection.tsx`, upgrade `CapabilityStrip.tsx`, `ServicesSection.tsx`, `WhoWeHelpSection.tsx`, `WhyUsSection.tsx`, `ProcessTimelineSection.tsx` (scroll-scrubbed progress line + sequential step reveals), and `CtaBannerSection.tsx` (`ScrollScaleSection`). Verify with `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm build`, and hygiene/secret scans. *Done when:* all homepage sections use the new scroll choreography without horizontal overflow, zero copy/route regressions, `prefers-reduced-motion` renders cleanly without constant motion, and `tsc`, `lint`, `build`, and hygiene scans exit `0`.

## Verify

- `pnpm exec tsc --noEmit`, `pnpm lint`, and `pnpm build` exit `0`.
- Hygiene scans confirm `0` raw hex colors outside `theme/`, `0` Tailwind references, `0` forbidden punctuation characters, and `0` `any` types in changed files.
- Manual visual check on `http://localhost:3000`: scroll slowly from top to bottom on desktop and mobile (`360px`) to confirm the top purple scroll-progress hairline tracks smoothly, hero imagery/chips shift with subtle parallax depth, service/audience/why-us cards reveal with staggered editorial pacing, the "How We Work" progress line fills smoothly with scroll, the CTA banner scales smoothly into view, and enabling OS/browser "Reduce motion" disables all scroll transforms immediately.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":6217,"specSha256":"235fe3a739ced38c27d9452e4aa113dca9aa10a18af6372276293e0984cdf0b5","branch":"refs/heads/fix/upgrade-homepage-scroll-animations","head":"83d921a5a49393ecb6506e068cb56b8d9d61b9de","baseRef":"refs/heads/main","baseCommit":"83d921a5a49393ecb6506e068cb56b8d9d61b9de","sourceTree":"ad663eaa9c74accf30d2c91125f53c5d455b90a1","landing":"local-merge","absentOptional":[]} -->

## Try it now

Run or do:

Start the dev server with `pnpm dev` (or reuse it if already running), open `http://localhost:3000`, and scroll slowly from the hero down through "How We Work" and the final CTA banner (then toggle OS/browser `prefers-reduced-motion: reduce` in DevTools Rendering and scroll again).

Expected:

A `2px` purple reading-progress hairline fills smoothly along the top edge, the hero image and floating studio chips shift with subtle counter-parallax depth (with zero idle bouncing when stationary), service/audience/why-us cards reveal with directional editorial stagger, the "How We Work" timeline connector scrubs smoothly with scroll position, and the closing CTA banner scales smoothly into full focus. With `prefers-reduced-motion: reduce` enabled, the progress bar hides and all sections render statically with full legibility.

This proves:

The scroll-linked homepage choreography and `prefers-reduced-motion` fallback render cleanly on `/` without constant idle animation or horizontal overflow.
