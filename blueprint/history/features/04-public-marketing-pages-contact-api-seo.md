# Feature: Public Marketing Pages, Contact API & SEO

**From build-plan:** feature 4
**Build attempt:** 1
**Status:** verified
**Branch:** `feature/public-marketing-pages-contact-api-seo`

## Goal

Build all remaining public marketing routes (`/services`, `/services/[slug]`, `/solutions`, `/work`, `/work/[slug]`, `/about`, `/privacy`, `/terms`, `/contact`, and branded `not-found`), implement the validated, rate-limited `POST /api/contact` enquiry endpoint persisting to CloudHike Postgres, and configure full public SEO (`metadata`, Open Graph, `sitemap.xml`, `robots.txt`, and admin `noindex` rules) using shared reusable components, production copy, and live Postgres reads with honest empty states.

## Design reference

- Design system tokens & controls: [design-system.png](file:///c:/Users/oreofe/Desktop/TolulopeBuilds/website/blueprint/reference/design-system.png)
- Homepage & studio visual language: [home.png](file:///c:/Users/oreofe/Desktop/TolulopeBuilds/website/blueprint/reference/home.png) and [Tolulopebuilds Digital Solutions Showcase.png](file:///c:/Users/oreofe/Desktop/TolulopeBuilds/website/blueprint/reference/Tolulopebuilds%20Digital%20Solutions%20Showcase.png)
- Approved Feature 4 prototypes: [services.html](file:///c:/Users/oreofe/Desktop/TolulopeBuilds/website/prototypes/services.html), [service-detail.html](file:///c:/Users/oreofe/Desktop/TolulopeBuilds/website/prototypes/service-detail.html), [solutions.html](file:///c:/Users/oreofe/Desktop/TolulopeBuilds/website/prototypes/solutions.html), and [theme.css](file:///c:/Users/oreofe/Desktop/TolulopeBuilds/website/prototypes/theme.css) (discard `prototypes/` at `/complete` per Blueprint rules)
- **Missing dedicated page screenshots:** `/work`, `/work/[slug]`, `/about`, `/contact`, `/privacy`, and `/terms` do not yet have standalone PNGs in `blueprint/reference/` (see Open Questions #1 before starting `/implement`).

## Requirements

Copied verbatim from `TOLULOPEBUILDS_WEBSITE_GUIDE.md` and `blueprint/context/decisions.md`:

### From `TOLULOPEBUILDS_WEBSITE_GUIDE.md` Sections 4.2 to 4.7

- `Do not publish fixed prices yet. The owner can add pricing later after validating scope and demand.`
- `Use one reusable page template driven by service data.`
- `Project categories:` `Websites`, `Web applications`, `Mobile applications`, `AI and automation`
- `Project type: Client project / Concept project / Internal project.`
- `Do not invent a client, client quote, business result, or performance statistic. If a project is a concept, say so clearly.`
- `Do not fabricate a company history, team size, office address, certifications, or awards. The owner can supply additional biography details later.`
- `Intro: “Tell us a little about your project. Share what you want to build or improve, and we’ll review your enquiry.”`
- Contact form fields:

| Field | Type | Required |
|---|---|---|
| Full name | Text | Yes |
| Work email | Email | Yes |
| Company / organisation | Text | No |
| Country | Text or select | Yes |
| Service needed | Select | Yes |
| Approximate budget | Select | No |
| Project description | Textarea | Yes |
| Desired timeline | Select or text | No |
| How did you hear about us? | Select | No |

- `Service options:`
  - `Business website`
  - `Website redesign`
  - `Website and business automation`
  - `AI assistant / chatbot`
  - `Web application`
  - `Mobile application`
  - `Other / Not sure yet`
- `Budget options should be editable and should not force the visitor to disclose a budget. Use sensible ranges only after the owner approves the exact currency/ranges. Support international visitors; do not assume every visitor uses naira.`
- `After successful submission:` `“Thank you for reaching out. Your project enquiry has been received. We’ll review the details and get back to you.”`
- `Add an optional WhatsApp contact link only if a real number is configured. The form remains the primary lead capture method.`

### From `TOLULOPEBUILDS_WEBSITE_GUIDE.md` Section 10, 11, 13 & 15

- `1. Parse request body safely.`
- `2. Validate using Zod.`
- `3. Reject invalid or oversized input.`
- `4. Check honeypot field.`
- `5. Apply rate limiting.`
- `6. Normalise email and trim text.`
- `7. Insert enquiry using parameterised query/ORM.`
- `8. Return a safe success response.`
- `9. Trigger optional notification after successful persistence.`
- `10. If notification fails, log a redacted error and keep the saved enquiry.`
- `11. Return a friendly temporary-unavailable response if the database cannot be reached.`
- `Unique title and meta description per public page.`
- `Noindex admin and login pages.`
- `Do not expose private dashboard URLs in the sitemap.`
- `No projects: “No projects have been published yet.”`
- `Failed load: “We couldn’t load this information. Please try again.”`

### From `blueprint/context/decisions.md`

- `[1-7] Compulsory design references: Every page and interface build must use reference images stored in blueprint/reference/. If a reference image for a target page or screen is missing from blueprint/reference/, stop and request it from the owner before building UI from prose alone.`
- `[1-7] Compulsory reusable components: Build shared reusable layout, navigation, section, card, button, badge, form, table/list, and state components once and reuse them across all public and admin pages for visual and functional consistency. Avoid one-off duplicated page UI.`
- `[1-7] Production-only content and data (no placeholders, no mockup data): Never ship placeholder copy (lorem ipsum, TBD markers, or stub legal pages) and never use mockup, fake, or dummy datasets (no invented concept/demo project fixtures or fake enquiries). All pages must use complete production studio copy and live CloudHike Postgres queries with honest empty states when zero records exist.`
- `[1-7] Styling stack: Follow TOLULOPEBUILDS_WEBSITE_GUIDE.md strictly - do not use Tailwind CSS. Remove the scaffolded Tailwind v4 packages and config in Feature 1 and use Material UI (MUI) primitives with Custom CSS / CSS Modules and centralized theme tokens.`
- `[4] Visual references for remaining Feature 4 public pages: Build /work, /work/[slug], /about, /contact, /privacy, and /terms from our locked blueprint/reference/design-system.png, blueprint/reference/home.png, and approved prototypes/ visual system using shared components.`
- `[4, 5] Contact form budget field: Do not put money or budget ranges on the public /contact enquiry form ("Dont put money").`

## In scope

- **Dependency:** Install `zod` via `pnpm add zod` (required by Section 7.1 and Section 10 for server-side validation; no React Hook Form needed since controlled state + shared `components/forms/*` primitives + Zod is smaller and cleaner).
- **Shared reusable UI components:**
  - `components/layout/PageHero.tsx` + `.module.css` (shared editorial page header with optional breadcrumb, eyebrow, `h1`, description, and optional action buttons)
  - `components/ui/FaqAccordion.tsx` + `.module.css` (accessible `<details>`/`<summary>` FAQ list matching `prototypes/service-detail.html`)
  - Branded `app/not-found.tsx` using `PublicShell`, `Section`, `StateView`, and `AppButton`.
- **Services & Solutions routes (matching `prototypes/`):**
  - `app/services/page.tsx` - live `getVisibleServices()` inside `<Suspense>`, deliverables, use cases, "Not sure what you need?" CTA band, zero fixed prices, honest loading/empty/error states.
  - `app/services/[slug]/page.tsx` - single reusable data-driven template calling `getServiceBySlug(slug)` + related published projects via `getPublishedProjects`, rendering outcome-led hero, problems solved, deliverables, audience fit, `ProcessTimelineSection`, related work (with honest empty state), practical FAQs, and `CtaBannerSection`. Calls `notFound()` when hidden or missing.
  - `app/solutions/page.tsx` - quick anchor jump bar (`Businesses`, `Schools & Education`, `NGOs & Foundations`, `Startups & Founders`) and 4 alternating editorial sections with real challenges, practical examples, likely benefits, links to matching services, and CTAs.
  - Structured studio metadata for service-detail editorial sections (problems solved, audience fit, FAQs keyed by official service slug) in `lib/config/services.ts` (real production copy, never fake metrics).
- **Our Work, About & Legal routes:**
  - `app/work/page.tsx` - category filter (`All`, `Websites`, `Web applications`, `Mobile applications`, `AI and automation`) reading live published Postgres `projects` inside `<Suspense>`, displaying `ProjectCard`s with honest `Client project` / `Concept project` / `Internal project` badges, or honest `StateView` empty state `"No projects have been published yet."` when `0` rows.
  - `app/work/[slug]/page.tsx` - reads `getPublishedProjectBySlug(slug)` (calls `notFound()` if unpublished or missing), displays type badge, overview, details, gallery images (validated URLs via `next/image` or safe img fallback), technologies badges, and `CtaBannerSection`.
  - `app/about/page.tsx` - complete production studio copy explaining Tolulopebuilds, the founder-led model, practical problem-first approach, and how projects are handled (zero fabricated history, team size, office address, certifications, or awards).
  - `app/privacy/page.tsx` and `app/terms/page.tsx` - complete, plain-language production Privacy Policy (explaining actual enquiry form data handling, Postgres storage, no selling of data, how to request removal) and Website Terms (no invented legal guarantees; flagged for owner legal sign-off before launch).
- **Contact page & Enquiry API:**
  - `lib/config/contact.ts` - exact 7 service options from Section 4.7, timeline options, and referral source options (no money/budget field per owner decision).
  - `lib/validation/contact.ts` - Zod schema enforcing required fields, trimmed strings, normalised lowercase email, length limits, allowed service option, optional timeline/referral fields, and hidden honeypot field (no budget field).
  - `lib/security/rate-limit.ts` - bounded in-memory sliding-window IP rate limiter (for example `5` requests per `15` minutes per IP, with max-entry cleanup so memory stays bounded; returns `429` + `Retry-After`).
  - `lib/email/notify.ts` - optional non-blocking owner notification hook called only after successful Postgres insert (no-op when no email provider is configured; catches and logs redacted error on failure without rolling back the saved row).
  - `app/api/contact/route.ts` - `POST /api/contact` implementing all 11 Section 10 steps: body size cap (`<= 16 KB` -> `413`), safe JSON parsing (`400`), rate limit (`429`), honeypot detection (returns `200` without inserting into Postgres), Zod validation (`400` with field errors), Drizzle insert into `enquiries` returning only `{ id }` (never `admin_notes`; `budgetRange` stored as `null`), non-blocking notification hook, `201` with exact Section 4.7 success copy, `503` on `isDatabaseUnavailableError`, redacted `500` on unexpected errors.
  - `components/forms/ContactForm.tsx` + `.module.css` - client form reusing `FormField`, `SelectField`, `TextAreaField`, `AppButton`, and `StateView` with client-side validation, double-submit prevention, hidden honeypot input (`aria-hidden="true"`, `tabIndex={-1}`, `autoComplete="off"`), loading/success/error/disabled states, and exact Section 4.7 intro and success copy (omitting any money/budget input per owner decision).
  - `app/contact/page.tsx` - renders `PageHero`, `ContactForm`, and an optional WhatsApp contact card/link **only** when a valid `WHATSAPP_NUMBER` is configured via `getPublicSiteSettings()` / `getPublicSiteConfig()`.
- **Public SEO & Technical Foundations:**
  - `lib/seo/metadata.ts` - shared helper building unique page `Metadata` (title, description, Open Graph, canonical URL when `NEXT_PUBLIC_SITE_URL` is configured).
  - `app/robots.ts` - allows public pages, disallows `/admin`, `/admin/`, `/api/`, links sitemap when site URL is configured.
  - `app/sitemap.ts` - returns all public static routes plus live visible `/services/[slug]` and live published `/work/[slug]` (graceful fallback to static routes if DB is unreachable; never exposes `/admin/*`).
  - `app/admin/layout.tsx` - minimal metadata-only layout setting `robots: { index: false, follow: false }` so admin/login routes are `noindex` before Feature 5 builds admin screens.
- **Opportunistic fix for open P3 `F-08`:** Update `effectiveLimit` in `lib/db/queries/public.ts` (`Math.trunc(options.limit) >= 1`) so fractional positive limits fall back to `MAX_PUBLIC_PROJECTS_LIMIT` instead of `LIMIT 0`, and mark `F-08` `fixed` in `blueprint/context/findings.md` for independent review closure.

## Out of scope

- Admin login UI, CloudHike Auth deployment, `/admin` dashboard pages, or `/api/admin/*` endpoints (Features 5 and 6).
- Configuring a third-party email provider or sending live emails (notification hook is ready as an optional non-blocking seam when a verified domain/provider is configured later).
- Public file uploads, blog/CMS, newsletter forms, online payments, or public AI chatbot.
- Adding fake/mockup projects or dummy enquiries to Postgres.

## Build loop

Build one small step at a time. Follow `workflow.stepReview` in `blueprint/config.json`: `feature` produces one review packet after all steps (no per-step pause; `workflow.checkpointCommits` is `disabled`). Because Feature 4 introduces an untrusted public write API (`POST /api/contact`) with validation, rate limiting, and Postgres persistence, `qualityGates.regular.independentReview` (`when-sensitive`) will select an independent review before `/complete`. `/complete` creates the final commit and discards consumed `prototypes/`.

## Build steps

- [x] **Step 1 - Install Zod, fix `F-08`, and build shared PageHero, FaqAccordion, and SEO helper** - Install `zod` via `pnpm add zod`. Fix `F-08` in `lib/db/queries/public.ts` (`Math.trunc(options.limit) >= 1`) and mark `F-08` `fixed` in `blueprint/context/findings.md`. Create `components/layout/PageHero.tsx` + `.module.css`, `components/ui/FaqAccordion.tsx` + `.module.css`, `lib/seo/metadata.ts`, and `app/not-found.tsx`. Export new components from barrel indexes. *Done when:* `zod` is installed, `F-08` guard rejects fractional `< 1` truncation to `0`, zero raw hex values exist outside `theme/`, and `pnpm exec tsc --noEmit` + `pnpm lint` pass.
- [x] **Step 2 - Build `/services`, `/services/[slug]`, and `/solutions` pages** - Create `lib/config/services.ts` (editorial problems-solved, audience-fit, and FAQ metadata keyed by official service slug), `app/services/page.tsx` (live `getVisibleServices()` inside `<Suspense>`, deliverables, use cases, "Not sure what you need?" CTA, zero fixed prices), `app/services/[slug]/page.tsx` (reusable data-driven template with live service + related published projects + honest empty state + `FaqAccordion` + `ProcessTimelineSection` + `CtaBannerSection` + `notFound()`), and `app/solutions/page.tsx` (anchor jump bar + 4 audience sections linking to services). *Done when:* all 3 routes match `prototypes/services.html`, `service-detail.html`, and `solutions.html`, use shared components and unique metadata, handle DB outage via `StateView`, and pass `tsc` + `lint`.
- [x] **Step 3 - Build `/work`, `/work/[slug]`, `/about`, `/privacy`, and `/terms` pages** - Create `app/work/page.tsx` (category filter for `Websites`, `Web applications`, `Mobile applications`, `AI and automation`, live `getPublishedProjects()` inside `<Suspense>`, honest empty state `"No projects have been published yet."`), `app/work/[slug]/page.tsx` (published project detail with honest type badge, overview, deliverables/technologies/gallery, `notFound()` for unpublished/missing slugs), `app/about/page.tsx` (grounded founder-led studio copy, zero fabricated claims), and complete production `app/privacy/page.tsx` and `app/terms/page.tsx`. *Done when:* every route uses `PublicShell`, `PageHero`, shared UI primitives, unique SEO metadata, zero placeholder text, zero mockup projects, and passes `tsc` + `lint`.
- [x] **Step 4 - Implement `POST /api/contact`, validation, rate limiting, and `/contact` page** - Create `lib/config/contact.ts` (exact 7 service options, timeline options, referral source options; no budget/money options), `lib/validation/contact.ts` (Zod schema + body limit), `lib/security/rate-limit.ts` (bounded IP sliding-window limiter), `lib/email/notify.ts` (optional non-blocking hook), `app/api/contact/route.ts` (all 11 Section 10 steps), `components/forms/ContactForm.tsx` + `.module.css` (all 8 non-budget fields, honeypot, client validation, double-submit prevention, loading/success/error states, exact Section 4.7 copy), and `app/contact/page.tsx` (with conditional WhatsApp link only when configured). *Done when:* `POST /api/contact` rejects invalid JSON (`400`), oversized bodies (`413`), Zod-invalid payloads (`400`), and rate-limited bursts (`429`), handles honeypot cleanly without DB insert, persists valid enquiries into CloudHike Postgres and returns `201` with exact success text, returns `503` on DB outage without false success, and passes `tsc` + `lint`.
- [x] **Step 5 - Add `app/robots.ts`, `app/sitemap.ts`, admin `noindex` layout, and verify everything** - Create `app/robots.ts`, `app/sitemap.ts` (static public routes + live visible services + live published projects, never `/admin/*`), and `app/admin/layout.tsx` (`robots: { index: false, follow: false }`). Run `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm build`, raw-hex scan, Tailwind scan, forbidden-punctuation scan, and `.next/static/` secret scan. Verify live `POST /api/contact` validation/honeypot/rate-limit/Postgres round-trip (cleaning up any test enquiry row or verifying with invalid/honeypot checks without leaving test junk in Postgres!). *Done when:* `tsc`, `lint`, and `build` exit `0` with all public routes + `/api/contact` + `/robots.txt` + `/sitemap.xml` present in build output, `.next/static/` has `0` secret leaks, and `enquiries` has `0` leftover test rows.
- [x] **Step 6 - Repair independent review findings (`F-09` through `F-13`)** - Harden `getClientIpKey()` in `lib/security/rate-limit.ts` to prefer platform-authoritative IP headers (`x-nf-client-connection-ip`, `cf-connecting-ip`, `x-real-ip`, rightmost `x-vercel-forwarded-for`, rightmost `x-forwarded-for`); deduplicate per-request `getServiceBySlug` and `getPublishedProjectBySlug` queries with React `cache()` and support multi-category filtering; share `sanitizeImageSrc` (rejecting `/\`) and safe external HTTPS rendering across `ProjectCard` and `/work/[slug]`; allow clearing optional `SelectField` controls when `required` is `false`; extract shared `lib/config/projects.ts` constants, guard production `sitemap.ts` when `NEXT_PUBLIC_SITE_URL` is unset, URL-encode sitemap slugs, omit canonical `path` in DB-error metadata fallbacks, and include both `"Web applications"` and `"Mobile applications"` for `web-mobile-applications`. *Done when:* `F-09` through `F-13` are marked `fixed` in `blueprint/context/findings.md` and `tsc`, `lint`, `build`, and hygiene/secret scans exit `0`.

## Files / areas

- Modify: `package.json`, `pnpm-lock.yaml`, `lib/config/site.ts`, `lib/db/queries/public.ts` (`F-08`, `F-10`, `F-13`), `blueprint/context/findings.md`, `components/layout/index.ts`, `components/ui/index.ts`, `components/ui/ProjectCard.tsx`, `components/ui/ProjectCard.module.css`, `components/forms/index.ts`, `components/forms/SelectField.tsx`, `components/navigation/SiteHeader.tsx` (wrap `usePathname()` in `<Suspense>` for Next.js 16 dynamic route prerendering)
- Create:
  - `components/layout/PageHero.tsx`, `PageHero.module.css`
  - `components/ui/FaqAccordion.tsx`, `FaqAccordion.module.css`
  - `components/forms/ContactForm.tsx`, `ContactForm.module.css`
  - `lib/config/services.ts`, `lib/config/contact.ts`, `lib/config/projects.ts`
  - `lib/validation/contact.ts`
  - `lib/security/rate-limit.ts`
  - `lib/email/notify.ts`
  - `lib/seo/metadata.ts`
  - `app/not-found.tsx`
  - `app/services/page.tsx`, `app/services/services.module.css`
  - `app/services/[slug]/page.tsx`, `app/services/[slug]/service-detail.module.css`
  - `app/solutions/page.tsx`, `app/solutions/solutions.module.css`
  - `app/work/page.tsx`, `app/work/work.module.css`
  - `app/work/[slug]/page.tsx`, `app/work/[slug]/project-detail.module.css`
  - `app/about/page.tsx`, `app/about/about.module.css`
  - `app/privacy/page.tsx`, `app/terms/page.tsx`, `app/privacy/legal.module.css`
  - `app/contact/page.tsx`, `app/contact/contact.module.css`
  - `app/api/contact/route.ts`
  - `app/robots.ts`, `app/sitemap.ts`
  - `app/admin/layout.tsx`

## Data / contracts

- **`POST /api/contact` request JSON:**
  - `fullName` (required string, trimmed, 2 to 120 chars)
  - `email` (required valid email, trimmed, normalised lowercase, <= 254 chars)
  - `company` (optional string, <= 160 chars)
  - `country` (required string, trimmed, 2 to 100 chars)
  - `service` (required enum matching the exact 7 guide options)
  - `projectDescription` (required string, trimmed, 20 to 5000 chars)
  - `timeline` (optional string, <= 120 chars)
  - `referralSource` (optional string, <= 120 chars)
  - `website` (hidden honeypot, optional string; non-empty discards silently without DB insert)
- **`POST /api/contact` responses:**
  - `201`: `{ success: true, message: "Thank you for reaching out. Your project enquiry has been received. We’ll review the details and get back to you." }`
  - `400`: `{ success: false, error: string, fieldErrors?: Record<string, string> }`
  - `413`: `{ success: false, error: "Request is too large." }`
  - `429`: `{ success: false, error: "Too many enquiries submitted recently. Please wait a few minutes and try again." }` with `Retry-After` header
  - `503`: `{ success: false, error: DATABASE_UNAVAILABLE_MESSAGE }`
  - `500`: `{ success: false, error: "We couldn't submit your enquiry right now. Please try again." }`
- **Rate limit:** `5` requests per `15` minutes per client IP (platform-authoritative `x-nf-client-connection-ip` / `cf-connecting-ip` / `x-real-ip` / rightmost `x-vercel-forwarded-for` / rightmost `x-forwarded-for` / fallback key), bounded in-memory map (max `2000` keys with expired-entry pruning).
- **Database persistence:** Inserts directly into CloudHike Postgres `enquiries` with `status: "new"` (never accepts client-supplied `status` or `adminNotes`).

## Testing

- **No unit test runner is configured yet** in `AGENTS.md`.
- Verification relies on:
  - `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm build`
  - Raw-hex scan outside `theme/`, Tailwind/Geist scan, `.next/static/` secret scan
  - Live route & API checks (when running `pnpm start` / `pnpm dev`): verify every public page renders without errors, hidden/missing slugs return `404`, `/robots.txt` blocks `/admin`, `/sitemap.xml` excludes `/admin/*`, and `POST /api/contact` enforces Zod validation, size limit, honeypot, rate limiting, and Postgres persistence cleanly without leaving dummy rows behind.
  - Independent review (`when-sensitive`) before `/complete`.

## Notes for the AI

- Keep `<Suspense>` around every async DB Server Component so Next.js 16 `cacheComponents: true` prerenders cleanly without build errors.
- On `app/work/page.tsx`, pass category filters via `searchParams` inside a `<Suspense>` child component (under `cacheComponents: true`, reading `searchParams` must stay inside `<Suspense>`!).
- Never echo `.env.local` values or raw Postgres errors in responses or logs.
- Never seed fake projects or leave dummy test enquiries in CloudHike Postgres.
- Remember `prototypes/` is consumed by Feature 4 and will be discarded at `/complete`.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":23751,"specSha256":"2e083b6454ae57a454843c46de7bc3c6c256bba4bdcecd778127abebe72bd3ad","branch":"refs/heads/feature/public-marketing-pages-contact-api-seo","head":"dcacc9d76a3ab3f80ecbaf74dfcb2b214dc10083","baseRef":"refs/heads/main","baseCommit":"053ec0d22c1768081826c2f374cafa33a8bf2a89","sourceTree":"896363864f4778f52d7b1e989d080cba362099b5","landing":"local-merge","absentOptional":[]} -->

## Findings

### 04/F-08 [P3] closed - Fractional positive limit truncates to LIMIT 0 in getPublishedProjects

**File:** lib/db/queries/public.ts:146
**Found:** 2026-12-25 by /audit independent current (scope: current; lens: quality)
**Why it matters:** `effectiveLimit` checks `options.limit > 0` before calling `Math.trunc(options.limit)`. If a caller passes a fractional value in `(0, 1)` (for example `0.5`), `Math.trunc(0.5)` evaluates to `0`, causing Drizzle to emit `LIMIT 0` and return an empty array instead of falling back to `MAX_PUBLIC_PROJECTS_LIMIT`.
**Suggested fix:** Check `Math.trunc(options.limit) >= 1` (or `options.limit >= 1`) before applying `Math.min(Math.trunc(options.limit), MAX_PUBLIC_PROJECTS_LIMIT)`, falling back to `MAX_PUBLIC_PROJECTS_LIMIT` otherwise.
**Resolution:** Fixed in `lib/db/queries/public.ts:146-153` by computing `truncatedLimit = Math.trunc(options.limit)` and checking `truncatedLimit >= 1` before clamping to `MAX_PUBLIC_PROJECTS_LIMIT`. Re-examined during independent audit of `91fc42db9ef96b04c227a3c394aba48d4bd9c121`: fractional values in `(0, 1)`, non-positive values, and non-finite inputs now safely fall back to `MAX_PUBLIC_PROJECTS_LIMIT` with no new defect introduced. Closed 2026-12-25.

### 04/F-09 [P1] closed - Rate limiter trusts client-spoofable leftmost X-Forwarded-For header

**File:** lib/security/rate-limit.ts:80
**Found:** 2026-12-25 by /audit independent current (scope: current; lens: security)
**Why it matters:** `getClientIpKey()` checks `x-forwarded-for` first and returns `forwardedFor.split(",")[0]` (the leftmost hop). On reverse proxies that append the real client IP to the right while preserving client-supplied headers (including Netlify, the primary candidate host in `blueprint/context/project-overview.md`, as well as Cloudflare, AWS ALB, and standard Nginx `proxy_add_x_forwarded_for` setups) or on direct Node deployments, an unauthenticated caller can send a fresh `X-Forwarded-For` header on every `POST /api/contact` request to bypass the 5-requests/15-minute rate limit, insert unlimited spam rows into CloudHike Postgres `enquiries` (500 MB free-tier storage), trigger webhook notifications if enabled, and evict legitimately rate-limited keys from the 2,000-entry FIFO map (`lib/security/rate-limit.ts:51-54`). Because `lib/security/rate-limit.ts` is the shared rate-limiter module, future admin login rate limiting in Feature 5 would inherit the same bypass.
**Suggested fix:** Check platform-authoritative single-IP headers first (`x-nf-client-connection-ip`, `cf-connecting-ip`, `x-vercel-forwarded-for`, `x-real-ip`), and when falling back to `x-forwarded-for`, read the rightmost non-empty proxy-appended hop (`hops[hops.length - 1]`) instead of the client-controlled leftmost hop. Document the expected trusted-proxy header behavior for the final deployment host.
**Resolution:** Fixed in `lib/security/rate-limit.ts` by checking `x-nf-client-connection-ip`, `cf-connecting-ip`, `x-real-ip`, and rightmost `x-vercel-forwarded-for` before falling back to the rightmost non-empty `x-forwarded-for` hop (`hops[hops.length - 1]`). Re-examined during independent audit of `dcacc9d76a3ab3f80ecbaf74dfcb2b214dc10083`: header precedence and rightmost-hop parsing prevent leftmost `X-Forwarded-For` spoofing behind append-only proxies with no new defect introduced. Closed 2026-12-25.

### 04/F-10 [P2] closed - Duplicate Postgres queries per request on service and project detail pages

**File:** app/services/[slug]/page.tsx:38
**Found:** 2026-12-25 by /audit independent current (scope: current; lens: performance)
**Why it matters:** On `/services/[slug]`, both `generateMetadata` (`app/services/[slug]/page.tsx:38`) and `ServiceDetailContent` (`app/services/[slug]/page.tsx:72`) call `getServiceBySlug(slug)`. Likewise on `/work/[slug]`, both `generateMetadata` (`app/work/[slug]/page.tsx:45`) and `ProjectDetailContent` (`app/work/[slug]/page.tsx:79`) call `getPublishedProjectBySlug(slug)`. Because Drizzle/`pg` calls are not automatically memoized like `fetch`, every request to these dynamic detail routes executes two identical CloudHike Postgres round-trips against the shared `max: 5` connection pool.
**Suggested fix:** Wrap `getServiceBySlug` and `getPublishedProjectBySlug` (or page-level per-request loaders) in `cache()` from `"react"` so `generateMetadata` and the page Server Component reuse a single query per request.
**Resolution:** Fixed in `lib/db/queries/public.ts` by wrapping both `getServiceBySlug` and `getPublishedProjectBySlug` with React `cache()` so `generateMetadata` and page Server Components share a single Postgres round-trip per request. Re-examined during independent audit of `dcacc9d76a3ab3f80ecbaf74dfcb2b214dc10083`: both `generateMetadata` and page Server Components invoke the same cached loaders with identical `slug` arguments with no new defect introduced. Closed 2026-12-25.

### 04/F-11 [P2] closed - ProjectCard passes unvalidated coverImageUrl to next/image without remotePatterns

**File:** components/ui/ProjectCard.tsx:29
**Found:** 2026-12-25 by /audit independent current (scope: current; lens: quality)
**Why it matters:** `app/work/[slug]/page.tsx:31-38` explicitly validates `coverImageUrl` with `sanitizeImageSrc` (allowing local `/...` paths and `https://` URLs) and renders `<img>`, whereas the new `app/work/page.tsx:136` and `app/services/[slug]/page.tsx:218` render `ProjectCard`, which passes raw `project.coverImageUrl` directly into `next/image` `<Image>` while `next.config.ts:3-6` configures no `images.remotePatterns`. Once any published project uses an external `https://` cover image URL (or a malformed URL), `/work` and `/services/[slug]` will throw an unhandled `next/image` runtime error while `/work/[slug]` renders normally.
**Suggested fix:** Extract `sanitizeImageSrc` (also rejecting `/\` protocol-relative variants) into a shared helper used by both `ProjectCard` and `app/work/[slug]/page.tsx`, and either configure `images.remotePatterns` in `next.config.ts` or use a consistent safe rendering path for external HTTPS URLs so listing cards and detail pages behave identically.
**Resolution:** Fixed by adding shared `sanitizeImageSrc()` (rejecting `//` and `/\`) in `lib/config/site.ts`, adopting it in both `components/ui/ProjectCard.tsx` and `app/work/[slug]/page.tsx`, and rendering `next/image` only for validated local `/` paths while safely rendering external HTTPS cover images with `<img>` so listing cards never throw without `remotePatterns`. Re-examined during independent audit of `dcacc9d76a3ab3f80ecbaf74dfcb2b214dc10083`: both listing cards and detail pages use the shared sanitizer and avoid unconfigured `next/image` remote hosts with no new defect introduced. Closed 2026-12-25.

### 04/F-12 [P3] closed - Optional SelectField inputs on /contact cannot be cleared once selected

**File:** components/forms/ContactForm.tsx:328
**Found:** 2026-12-25 by /audit independent current (scope: current; lens: quality)
**Why it matters:** `Desired timeline` and `How did you hear about us?` are optional selects on `/contact`, but `components/forms/SelectField.tsx:99` renders `<MenuItem value="" disabled>` unconditionally. Once a visitor selects an option in either optional field, they cannot clear it back to empty without reloading the page and losing all form inputs.
**Suggested fix:** Disable the empty placeholder `MenuItem` in `components/forms/SelectField.tsx` only when `required` is `true` so optional select controls can be reset to empty.
**Resolution:** Fixed in `components/forms/SelectField.tsx` by setting `disabled={required}` on the empty placeholder `MenuItem` so optional selects can be reset to empty. Re-examined during independent audit of `dcacc9d76a3ab3f80ecbaf74dfcb2b214dc10083`: required `service` keeps the empty placeholder disabled while optional `timeline` and `referralSource` can now be cleared to `""` with no new defect introduced. Closed 2026-12-25.

### 04/F-13 [P3] closed - Minor App Router, SEO, and service-category hygiene gaps on public routes

**File:** app/work/page.tsx:26
**Found:** 2026-12-25 by /audit independent current (scope: current; lens: quality)
**Why it matters:** Four small consistency and hygiene issues appear across the new public routes: (1) `app/work/page.tsx:26` exports an unused non-route constant `PROJECT_CATEGORIES` from a Next.js App Router `page.tsx` module, and `PROJECT_TYPE_LABELS` is duplicated in `app/work/[slug]/page.tsx:21` and `components/ui/ProjectCard.tsx:10`; (2) `app/sitemap.ts:20` falls back to `"http://localhost:3000"` when `NEXT_PUBLIC_SITE_URL` is unset (emitting localhost URLs if deployed without that variable) and interpolates slugs without `encodeURIComponent`; (3) `app/services/[slug]/page.tsx:54` and `app/work/[slug]/page.tsx:62` emit canonical `path` values using the raw decoded `slug` inside the DB-error `catch` block; and (4) `lib/config/services.ts:130` maps `web-mobile-applications` only to `"Web applications"`, excluding `"Mobile applications"` from related work on `/services/web-mobile-applications`.
**Suggested fix:** Move shared project constants (`PROJECT_CATEGORIES`, `PROJECT_TYPE_LABELS`) to a `lib/config/` module and remove the non-route export from `app/work/page.tsx`, return `[]` in `app/sitemap.ts` in production when `NEXT_PUBLIC_SITE_URL` is unset (and URL-encode dynamic slugs), omit `path` in DB-error metadata fallbacks, and support multiple related categories for `web-mobile-applications`.
**Resolution:** Fixed by moving `PROJECT_CATEGORIES` and `PROJECT_TYPE_LABELS` into `lib/config/projects.ts` (removing the non-route export from `app/work/page.tsx` and deduplicating `ProjectCard`/`app/work/[slug]/page.tsx`), returning `[]` in `app/sitemap.ts` in production when `NEXT_PUBLIC_SITE_URL` is unset with `encodeURIComponent` on dynamic slugs, omitting canonical `path` in DB-error `generateMetadata` fallbacks, and supporting `relatedCategories` so `web-mobile-applications` queries both `"Web applications"` and `"Mobile applications"`. Re-examined during independent audit of `dcacc9d76a3ab3f80ecbaf74dfcb2b214dc10083`: all four hygiene items are resolved with no new defect introduced. Closed 2026-12-25.

## Independent review

**Status:** passed
**Target commit:** dcacc9d76a3ab3f80ecbaf74dfcb2b214dc10083
**Base commit:** 053ec0d22c1768081826c2f374cafa33a8bf2a89
**Base ref:** main
**Spec hash:** 2e083b6454ae57a454843c46de7bc3c6c256bba4bdcecd778127abebe72bd3ad
**Prepared by:** antigravity
**Builder model:** unknown (runtime did not expose exact model)
**Requested reviewer:** antigravity
**Requested model:** runtime default (exact model not known until reviewer starts)
**Requested execution:** automatic
**Requested at:** 2026-12-25T16:45:06.174Z
**Workflow:** regular
**Check required:** no

**Reviewer adapter:** antigravity
**Reviewer model:** unknown (runtime did not expose exact model)
**Reviewer context:** fresh subagent
**Actual execution:** automatic
**Reviewed at:** 2026-12-25T16:46:10.929Z
**Scope:** current
**Lenses:** quality, security, performance, tests
**Verdict:** passed
**Check result:** not-required

## Handoff

Review the active spec and the complete `053ec0d22c1768081826c2f374cafa33a8bf2a89..dcacc9d76a3ab3f80ecbaf74dfcb2b214dc10083` delta in a fresh
session or isolated subagent without the builder conversation. Run all Audit lenses from scratch.
Run Check when required above. Do not edit product code, accept findings, or
reuse the existing findings as the review scope.

## Commands

- `pnpm exec tsc --noEmit`: pass
- `pnpm lint`: pass
- `pnpm build`: pass
- Static hygiene scans (`git grep` for raw hex, em dashes, Tailwind, `TODO`/`TBD`/`lorem ipsum`, `any`): pass (0 matches across `app/`, `components/`, `lib/`)
- Unit test command: unavailable (no unit test runner configured in `AGENTS.md`)
- Browser test command: unavailable (no browser test runner configured in `AGENTS.md`)

## Evidence

- Verified `HEAD` (`dcacc9d76a3ab3f80ecbaf74dfcb2b214dc10083`), merge base with `main` (`053ec0d22c1768081826c2f374cafa33a8bf2a89`), and SHA-256 of `blueprint/context/current-feature.md` (`2e083b6454ae57a454843c46de7bc3c6c256bba4bdcecd778127abebe72bd3ad`).
- Reviewed the full `053ec0d22c1768081826c2f374cafa33a8bf2a89..dcacc9d76a3ab3f80ecbaf74dfcb2b214dc10083` delta across quality, security, performance, and tests, including `app/api/contact/route.ts`, `lib/security/rate-limit.ts`, `lib/validation/contact.ts`, `lib/email/notify.ts`, `lib/db/queries/public.ts`, `lib/seo/metadata.ts`, `lib/config/site.ts`, `lib/config/services.ts`, `lib/config/projects.ts`, `lib/config/contact.ts`, `components/forms/ContactForm.tsx`, `components/forms/SelectField.tsx`, `components/ui/ProjectCard.tsx`, `components/ui/FaqAccordion.tsx`, `components/layout/PageHero.tsx`, `components/navigation/SiteHeader.tsx`, and all new public, SEO, and admin layout routes.
- Confirmed `F-09` through `F-13` are repaired without regressions and moved all five from `fixed` to `closed` in `blueprint/context/findings.md` (`F-08` remains `closed`).
- `pnpm build` succeeded in Next.js 16.5.3 (Turbopack) with all 16 static/partial-prerender routes plus dynamic `/api/contact`, `/robots.txt`, and `/sitemap.xml`.

## Findings

- `F-09` [P1] closed (`lib/security/rate-limit.ts`)
- `F-10` [P2] closed (`lib/db/queries/public.ts`, `app/services/[slug]/page.tsx`, `app/work/[slug]/page.tsx`)
- `F-11` [P2] closed (`components/ui/ProjectCard.tsx`, `lib/config/site.ts`, `app/work/[slug]/page.tsx`)
- `F-12` [P3] closed (`components/forms/SelectField.tsx`)
- `F-13` [P3] closed (`app/work/page.tsx`, `lib/config/projects.ts`, `app/sitemap.ts`, `app/services/[slug]/page.tsx`, `app/work/[slug]/page.tsx`, `lib/config/services.ts`)
- New findings: `None`

## Remaining risk

- Unit test runner unavailable: no unit test command is configured in `AGENTS.md`, so pure logic modules (`lib/validation/contact.ts`, `lib/security/rate-limit.ts`, `lib/seo/metadata.ts`, and `lib/config/site.ts` sanitizers) lack automated unit tests.
- Browser test runner unavailable: no browser test command is configured in `AGENTS.md`, and `/check` was not required for this pass.
- In-memory rate limiter scope: `SlidingWindowRateLimiter` in `lib/security/rate-limit.ts` is per-process/per-instance (appropriate for single-instance v1); if deployed to multi-instance serverless hosting, consider a shared store if strict global enforcement is needed.
- Reviewer model identity: `unknown (runtime did not expose exact model)` is recorded because the subagent runtime did not expose its exact model identifier.
- PostgreSQL `pg` SSL mode deprecation warning emitted during `pnpm build` (`sslmode=verify-full` recommended before `pg` v9.0.0).

## Try it now

Run or do:

Start the dev server with `pnpm dev`, then open `http://localhost:3000/contact`, `http://localhost:3000/services`, `http://localhost:3000/solutions`, and `http://localhost:3000/work`.

Expected:

- `/services` shows the 4 official studio services from CloudHike Postgres with no fixed prices.
- `/solutions` shows the 4 audience sections with anchor jump pills linking to matching services.
- `/work` shows the category filter pills and the honest empty state `"No projects have been published yet."` when zero published projects exist.
- `/contact` displays the 8-field enquiry form (with no money/budget field) and submits to `POST /api/contact` with validation, honeypot, and rate limiting.

This proves:

The public marketing routes and enquiry form load and connect to the live CloudHike Postgres data layer with honest empty states.
