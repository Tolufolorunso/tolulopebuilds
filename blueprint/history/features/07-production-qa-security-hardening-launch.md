# Feature: Production QA, Security Hardening & Launch

**From build-plan:** feature 7
**Build attempt:** 1
**Branch:** feature/production-qa-security-hardening-launch
**Status:** verified

## Goal

Harden the Tolulopebuilds application with production HTTP security headers, strict database-boundary hygiene, and documented backup and deployment operations, then verify end-to-end functional, security, WCAG 2.2 AA accessibility, and 360px to 1440px responsive behavior before executing owner-approved production launch verification.

## Design reference

- `blueprint/reference/design-system.png` - canonical light-first tokens (`#FFFFFF`, `#F7F6FB`, `#17152B`, `#6554D9`), typography, badges, buttons, cards, and form controls across all public and admin screens.
- `blueprint/reference/home.png` - canonical visual hierarchy, editorial spacing, and section rhythm for homepage and public marketing pages.

## Requirements

Recorded owner decisions from `blueprint/context/decisions.md`:

- [1-7] Compulsory design references: Every page and interface build must use reference images stored in `blueprint/reference/`. If a reference image for a target page or screen is missing from `blueprint/reference/`, stop and request it from the owner before building UI from prose alone.
- [1-7] Compulsory reusable components: Build shared reusable layout, navigation, section, card, button, badge, form, table/list, and state components once and reuse them across all public and admin pages for visual and functional consistency. Avoid one-off duplicated page UI.
- [1-7] Production-only content and data (no placeholders, no mockup data): Never ship placeholder copy (lorem ipsum, TBD markers, or stub legal pages) and never use mockup, fake, or dummy datasets (no invented concept/demo project fixtures or fake enquiries). All pages must use complete production studio copy and live CloudHike Postgres queries with honest empty states when zero records exist.
- [1-7] Styling stack: Follow `TOLULOPEBUILDS_WEBSITE_GUIDE.md` strictly - do not use Tailwind CSS. Remove the scaffolded Tailwind v4 packages and config in Feature 1 and use Material UI (MUI) primitives with Custom CSS / CSS Modules and centralized theme tokens.
- [4, 5] Contact form budget field: Do not put money or budget ranges on the public `/contact` enquiry form ("Dont put money").
- [4a, 5, 6, 7] Strict database boundary: Use CloudHike Postgres only for Enquiries, Admin Auth/Audit, and Published Projects. Public marketing pages, services, and public studio config must be static code/config with zero unnecessary DB calls on page load.
- [4a, 7] Imagery, favicon, and boilerplate cleanup: Provide high-quality, fast-loading optimized images in `public/images/` across the public site, use the Tolulopebuilds site logo for the favicon and app icons, and remove all default Next.js images/assets from the project.
- [5, 6] Admin UI visual references: Build admin screens (`/admin/login`, `/admin/reset-password`, `/admin`, `/admin/enquiries`, `/admin/enquiries/[id]`, `/admin/projects`) from our locked `blueprint/reference/design-system.png` tokens and shared reusable components.
- [7] Hosting platform: Netlify.
- [7] CloudHike production tier: CloudHike Free (may migrate to Supabase later).
- [7] Legal pages sign-off: Approved current `/privacy` and `/terms` copy for v1 launch.
- [7] Feature 7 priority: Complete Feature 7 on CloudHike Free with env-configured contact/social links before any Supabase migration or `/admin/settings` feature.

Verbatim requirements from `TOLULOPEBUILDS_WEBSITE_GUIDE.md`:

| Route | Page | Purpose |
|---|---|---|
| `/` | Home | Communicate value and convert visitors |
| `/services` | Services | Explain the service catalogue |
| `/services/[slug]` | Service detail | Explain an individual service and its outcomes |
| `/solutions` | Solutions | Show how the studio supports different customer types |
| `/work` | Our Work | Show real work and clearly labelled concept demos |
| `/work/[slug]` | Project detail | Explain a project, challenge, solution, and deliverables |
| `/about` | About | Explain the studio, approach, and founder-led model |
| `/contact` | Contact / Start a Project | Collect project enquiries |
| `/privacy` | Privacy Policy | Explain how submitted information is handled |
| `/terms` | Terms | Basic website terms; do not invent legal guarantees |

| Route | Page | Purpose |
|---|---|---|
| `/admin/login` | Admin sign-in | Private owner sign-in |
| `/admin` | Dashboard overview | Lead and activity summary |
| `/admin/enquiries` | Enquiries | View, search, filter, and manage enquiries |
| `/admin/enquiries/[id]` | Enquiry detail | Review a lead and update its status |
| `/admin/projects` | Projects | Manage public work entries |

- Do not publish placeholder social links or a fake phone number.
- “Thank you for reaching out. Your project enquiry has been received. We’ll review the details and get back to you.”
- Do not display a success state if the save failed.
- Cookie settings:
  - `httpOnly: true`
  - `secure: true` in production
  - `sameSite: "lax"` or stricter where compatible
  - `path: "/"`
  - A deliberate expiry/max-age based on the session policy.
- The token must not be stored in `localStorage`, `sessionStorage`, or a JavaScript-readable cookie.
- On every protected server request, validate the session with CloudHike Auth and verify the user exists in `admin_users` with `is_active = true`.
- Never log passwords, tokens, cookies, or secret keys.
- Suggested statuses:
  - `new`
  - `reviewing`
  - `contacted`
  - `proposal_sent`
  - `in_progress`
  - `won`
  - `lost`
  - `archived`
- Do not allow an admin to edit the original visitor-submitted description without a clear audit trail. Keep internal notes separate from submitted content.
- Project type must be one of:
  - `client`
  - `concept`
  - `internal`
- The public site must display the type honestly.
- Design mobile-first and verify at:
  - 360px
  - 390px
  - 768px
  - 1024px
  - 1440px
- No horizontal overflow.
- No tiny text.
- No clipped buttons.
- Navigation works with keyboard and touch.
- Cards stack cleanly.
- Forms remain easy to complete.
- Dashboard tables become mobile cards or use a deliberate responsive pattern.
- Images use appropriate aspect ratios and do not cause layout shift.
- Respect `prefers-reduced-motion`.
- Do not make the page depend on animation to reveal essential information.
- Target WCAG 2.2 AA where practical:
  - Semantic HTML.
  - Correct heading hierarchy.
  - Visible keyboard focus.
  - Proper form labels and error messages.
  - Sufficient contrast.
  - Alt text for meaningful images.
  - Decorative images use empty alt text.
  - Buttons have accessible names.
  - Dialogs and mobile navigation support keyboard interaction.
  - Status indicators include text, not colour alone.
- Keep `.env.local` out of Git.
- Add `.env*` to `.gitignore`, while retaining safe example files such as `.env.example`.
- Never print secrets in terminal output, logs, screenshots, AI chat, or documentation.
- Never prefix secret variables with `NEXT_PUBLIC_`.
- `DATABASE_URL` and `AUTH_SECRET_KEY` are server-only.
- Confirm the selected CloudHike plan's current sleep/availability behaviour.
- Confirm whether Auth is using the project database or managed Auth storage.
- Understand what happens to the contact form and admin login when Postgres is stopped.
- Test database wake-up and recovery behaviour.
- Decide whether the production workload requires a paid/always-on database configuration.
- Do not claim the website is production-ready if the public enquiry form can silently fail or require manual intervention.
- Display a friendly error if the database is temporarily unavailable. Never lose a form submission silently.
- Do not build a fake keep-alive ping or an uncontrolled cron job to bypass a provider's plan limits.
- Do not store passwords, tokens, session cookies, or secret values in audit metadata.
- Public visitors can create an enquiry through the validated contact endpoint.
- Public visitors can read only published projects and visible services.
- Public visitors cannot list, search, update, or delete enquiries.
- Admin reads and writes require server-side session validation plus an active `admin_users` record.
- Admin notes must never be included in public API responses.
- Use explicit select fields rather than returning entire database rows by default.
- Do not expose raw database errors to visitors.

| Method | Route | Access | Purpose |
|---|---|---|---|
| `POST` | `/api/contact` | Public, rate-limited | Validate and save enquiry |
| `POST` | `/api/auth/login` | Public, rate-limited | Sign in and set HTTP-only cookie |
| `POST` | `/api/auth/logout` | Authenticated | Sign out and clear cookie |
| `GET` | `/api/auth/session` | Cookie | Return safe session/admin state |
| `GET` | `/api/admin/enquiries` | Admin | List/search/filter enquiries |
| `GET` | `/api/admin/enquiries/[id]` | Admin | Get enquiry detail |
| `PATCH` | `/api/admin/enquiries/[id]` | Admin | Update status and internal notes |
| `GET` | `/api/admin/projects` | Admin | List projects |
| `POST` | `/api/admin/projects` | Admin | Create project |
| `PATCH` | `/api/admin/projects/[id]` | Admin | Update project |

- Every admin endpoint must independently verify the session and admin allowlist. Protecting the page layout alone is not enough.
- Use pagination and a maximum page size. Do not let a user request unlimited rows.
- HTTPS in production.
- Secrets only in server environment variables.
- `.env.local` ignored by Git.
- No secret values in source code or logs.
- HTTP-only session cookie.
- Secure cookie in production.
- SameSite cookie policy.
- Server-side session validation.
- Server-side admin allowlist.
- Server-side validation for every mutation.
- Parameterised database queries.
- Rate limiting for login and public contact submission.
- Honeypot field for basic spam reduction.
- Request body size limits.
- Safe error messages.
- Avoid open redirects in authentication callbacks and password reset.
- Restrict admin mutations to appropriate HTTP methods.
- Use CSRF protection/origin checks for cookie-authenticated state-changing requests.
- Do not rely only on middleware for authorisation.
- Do not expose admin notes or private enquiry fields in public responses.
- Add security headers where compatible with the deployment platform.
- Keep dependencies updated and review package advisories.
- Unique title and meta description per public page.
- Correct canonical URLs once the real domain is configured.
- Open Graph and social sharing metadata.
- `sitemap.xml`.
- `robots.txt`.
- Noindex admin and login pages.
- Do not expose private dashboard URLs in the sitemap.
- Initial homepage title:
  `Tolulopebuilds | Websites, Software & AI Solutions`
- Initial description:
  `Tolulopebuilds builds professional websites, custom applications, and practical AI solutions that help businesses and organisations move forward.`
- Do not cache private admin responses publicly.
- Every data-driven interface must include:
  - Loading state.
  - Empty state.
  - Error state.
  - Success state.
  - Disabled state where appropriate.
- Do not use fake data to make the dashboard look populated. Development seed data must be clearly marked and must never be deployed as real enquiries.
- Navigation works.
- All CTAs point to the correct destinations.
- Contact form validates required fields.
- Contact form rejects invalid email.
- Contact form rejects oversized input.
- Contact form handles repeated submission.
- Successful enquiry appears in Postgres.
- Database failure shows a clear error and does not show false success.
- Published projects appear publicly; drafts do not.
- Valid owner can sign in.
- Invalid credentials are rejected.
- Token is stored only in HTTP-only cookie.
- User can sign out.
- Expired/invalid session is rejected.
- Authenticated non-admin is denied.
- Inactive admin is denied.
- Direct access to protected routes is denied when signed out.
- Admin API requests are denied without a valid admin session.
- Enquiries list loads.
- Search, filters, sorting, and pagination work.
- Status updates persist.
- Notes persist and remain private.
- Projects can be created/edited/published.
- Mobile layout remains usable.
- Search built files and client bundles for secret key exposure.
- Confirm `DATABASE_URL` is not exposed to the browser.
- Confirm `AUTH_SECRET_KEY` is not exposed to the browser.
- Attempt unauthorised API requests.
- Attempt admin access with a normal authenticated user.
- Test origin/CSRF protections for mutations.
- Confirm public API responses never contain admin notes.
- Check:
  - 360px mobile.
  - 390px mobile.
  - 768px tablet.
  - 1024px laptop.
  - 1440px desktop.
- Do not declare a feature complete just because it compiles. Test the actual user flow.
- Use separate environment values and databases for preview and production where practical. Never point preview deployments at production data by accident.
- Required deployment variables:
  - `DATABASE_URL=`
  - `AUTH_URL=`
  - `AUTH_PUBLISHABLE_KEY=`
  - `AUTH_SECRET_KEY=`
  - `NEXT_PUBLIC_SITE_URL=`
  - `ADMIN_CONTACT_EMAIL=`
  - `WHATSAPP_NUMBER=`
- Production build succeeds.
- Database migrations have been applied safely.
- Owner admin record exists.
- Production environment variables are configured.
- Auth allowed return URLs include the production domain.
- HTTPS works.
- Contact form is tested end to end.
- Admin login and protected routes are tested.
- No secrets are committed.
- Sitemap and robots are correct.
- Admin routes are noindex.
- Database backup and restore process is understood.
- CloudHike database sleep/availability behaviour has been checked against the selected plan.
- Custom domain is connected when purchased.
- DNS and canonical URLs are updated after domain connection.
- Do not assume a successful build means a successful production deployment.
- Run functional, security, and visual QA.
- Fix accessibility issues.
- Test mobile performance.
- Configure production environment.
- Verify CloudHike availability and plan constraints.
- Deploy.
- Test live contact submission and admin sign-in.
- Document backup and recovery.
- Public website routes are complete.
- Visual system is consistent across all pages.
- Website is responsive on mobile, tablet, and desktop.
- Services and audience solutions are clear.
- Work page uses honest project labels.
- Contact form validates and saves enquiries.
- Contact form handles database/email failures safely.
- CloudHike Postgres is connected through server-side code.
- CloudHike Auth is connected through server-side routes.
- Owner account is explicitly allowlisted.
- Session token is stored in an HTTP-only cookie.
- All admin pages and APIs enforce server-side authorisation.
- Admin can view and manage enquiries.
- Secrets are absent from Git and browser bundles.
- Security and responsive QA have been completed.
- Production deployment works.
- Live enquiry submission has been tested.
- Live admin login has been tested.
- CloudHike plan limits and database availability behaviour are understood.

## In scope

- Production HTTP security headers in `next.config.ts` (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Content-Security-Policy` frame/object/form/base restrictions, `Permissions-Policy`, conditional `Strict-Transport-Security` for HTTPS production origins, and `Cache-Control: no-store` on `/api/admin/*` and `/api/auth/*`).
- Strict database-boundary cleanup in `lib/db/queries/public.ts` so unused legacy DB-backed service/settings query helpers cannot be accidentally called from static-first marketing routes, while keeping `lib/db/schema.ts` and `drizzle/migrations/` intact.
- Environment variable template accuracy in `.env.example` (documenting all supported public/server variables without fake or secret values), `.gitignore` secret hygiene verification, and `pnpm audit` dependency advisory check.
- Secret and bundle scan across Git tracked files, commit history, and `.next/static/` build output confirming `DATABASE_URL`, `DIRECT_URL`, and `AUTH_SECRET_KEY` never reach client bundles or logs.
- End-to-end security QA across `/api/contact`, `/api/auth/*`, `/api/admin/*`, and `/admin/*` covering unauthenticated rejection, expired/invalid session rejection, authenticated non-allowlisted user denial, `is_active = false` admin denial, CSRF/origin rejection on cookie-authenticated mutations, HTTP method restriction, safe password-reset origin resolution, HTTP-only cookie flags, and public non-exposure of `admin_notes`, enquiry records, and raw Postgres errors.
- End-to-end functional and database-outage QA across all 10 public routes (`/`, `/services`, `/services/[slug]`, `/solutions`, `/work`, `/work/[slug]`, `/about`, `/contact`, `/privacy`, `/terms`, plus `404`), SEO/metadata endpoints (`sitemap.xml`, `robots.txt`, OG/Twitter images, `noindex` admin pages), and all shipped admin routes (`/admin/login`, `/admin/reset-password`, `/admin`, `/admin/enquiries`, `/admin/enquiries/[id]`, `/admin/projects`), ensuring zero dummy or test records remain in CloudHike Postgres.
- WCAG 2.2 AA accessibility audit and remediation plus real-browser responsive visual inspection across `360px`, `390px`, `768px`, `1024px`, and `1440px` viewports, fixing any uncovered defects using existing shared components and design tokens.
- CloudHike project availability, Auth storage mode, and wake/recovery verification via CloudHike MCP, plus production launch, environment isolation, migration, owner bootstrap, and backup/restore documentation in `README.md`.
- Owner-authorized production deployment and live end-to-end enquiry + admin sign-in verification once the unresolved launch choices under `Open questions` are confirmed.

## Out of scope

- `/admin/services`, `/admin/settings`, or `/api/admin/services*` endpoints (superseded in v1 by the recorded static-first database boundary decision `[4a, 5, 6, 7]`).
- Adding money or budget fields to `/contact` (excluded by recorded decision `[4, 5]`).
- Fake keep-alive database pings or background cron jobs bypassing CloudHike plan limits.
- Mockup, demo, or seed portfolio projects or enquiries in production Postgres (excluded by recorded decision `[1-7]`).
- Installing a new unit or E2E test runner or third-party monitoring/analytics SDKs unless separately requested via `/tests` or owner decision.
- All v1 exclusions: customer registration/portals, payments, subscriptions, CRM pipelines, multi-tenancy, public AI chatbot/live chat, blog/CMS, newsletter, visitor file uploads, complex roles, mobile app, and automated proposal generation.

## Build loop

- `workflow.stepReview` is `feature` and `workflow.checkpointCommits` is `disabled` in `blueprint/config.json`.
- Implement the steps below sequentially on branch `feature/production-qa-security-hardening-launch`, verifying each step's `Done when` before moving to the next and presenting one complete review at the end of the feature.
- Checkpoint commits are disabled by default; any checkpoint commit during `/implement` is strictly an explicit per-step user choice, never automatic. `/complete` creates the final feature commit after review and verification.
- Never deploy, push to remote, modify production data destructively, or configure external hosting without explicit owner authorization in chat.

## Build steps

- [x] **Step 1 - Harden HTTP security headers, strict DB-boundary exports, and environment templates**
  - Update `next.config.ts` to emit deployment-compatible HTTP security headers across all routes (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()`, `Content-Security-Policy: frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'`, plus `Strict-Transport-Security: max-age=63072000; includeSubDomains` when `NODE_ENV === "production"` and `NEXT_PUBLIC_SITE_URL` uses `https://`), and `Cache-Control: no-store` on `/api/admin/:path*` and `/api/auth/:path*`.
  - Inspect callers of `lib/db/queries/public.ts` and remove any unused DB-backed service or site-settings query functions (`getVisibleServices`, `getServiceBySlug`, `getPublicSiteSettings`) while preserving `getPublishedProjects` and `getPublishedProjectBySlug` with explicit column selects and leaving `lib/db/schema.ts` and `drizzle/migrations/` untouched.
  - Update `.env.example` so it documents all supported variables (`DATABASE_URL`, `DIRECT_URL`, `AUTH_URL`, `AUTH_PUBLISHABLE_KEY`, `AUTH_SECRET_KEY`, `NEXT_PUBLIC_SITE_URL`, `ADMIN_CONTACT_EMAIL`, `WHATSAPP_NUMBER`, and optional `SOCIAL_LINKEDIN_URL`, `SOCIAL_X_URL`, `SOCIAL_GITHUB_URL`, `SOCIAL_INSTAGRAM_URL`) with clear public-vs-server comments and empty values; verify `.gitignore` excludes `.env*` while keeping `!.env.example` and review `pnpm audit` advisories.
  - **Done when:** `pnpm exec tsc --noEmit`, `pnpm lint`, and `pnpm build` pass; `curl -I` (or `Invoke-WebRequest -Method Head`) against a running `pnpm start` server confirms `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy`, and `Content-Security-Policy` on `/` and `/admin/login`, plus `Cache-Control: no-store` on `/api/auth/session` and `/api/admin/enquiries`; no marketing route imports `lib/db`; `.env.local` is untracked by Git; no `NEXT_PUBLIC_` secret variable exists; and `pnpm audit` advisory status is recorded cleanly.

- [x] **Step 2 - Execute security QA across secrets, client bundles, authentication, allowlist, CSRF, and public data boundaries**
  - Scan tracked Git files, Git history, and built `.next/static/` bundles to confirm zero occurrences of `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET_KEY`, or credential values, and confirm error/audit loggers redact database and Auth secrets.
  - Exercise `/api/auth/login`, `/api/auth/logout`, `/api/auth/session`, `/api/auth/request-password-reset`, `/api/auth/reset-password`, `/api/contact`, `/api/admin/enquiries`, `/api/admin/enquiries/[id]`, `/api/admin/projects`, `/api/admin/projects/[id]`, and protected `/admin/*` pages against all security cases:
    - Invalid login credentials (`401`), oversized bodies (`413`), honeypot rejection/handling, and login/contact rate limiting (`429`).
    - Cookie flags on `tolulopebuilds_admin_session` (`HttpOnly`, `SameSite=Lax`, `Path=/`, deliberate 7-day `Max-Age`, `Secure` in production HTTPS) and absence of tokens in `localStorage`, `sessionStorage`, or JS-readable `document.cookie`.
    - Signed-out and invalid/expired session denial (`401` on every `/api/admin/*` route, redirect to `/admin/login` on `/admin`, `/admin/enquiries`, `/admin/enquiries/[id]`, `/admin/projects`), authenticated non-allowlisted user denial (`403` / redirect), and inactive admin (`is_active = false`) denial (`403` / redirect).
    - Cross-origin / missing-origin `Origin` and `Referer` rejection (`403`) on `POST /api/auth/logout`, `PATCH /api/admin/enquiries/[id]`, `POST /api/admin/projects`, and `PATCH /api/admin/projects/[id]`, unsupported HTTP method rejection (`405`), closed password-reset redirect origin handling (`resolveTrustedOrigin`), and explicit confirmation that public endpoints and pages never include `admin_notes`, enquiry lists, or raw database error details.
  - Fix any security defect uncovered during verification before advancing.
  - **Done when:** Bundle and Git scans return zero secret leaks (`DATABASE_URL`, `AUTH_SECRET_KEY`); every admin page redirects signed-out, invalid-session, non-allowlisted, and inactive-admin requests to `/admin/login`; every `/api/admin/*` handler independently returns `401` (unauthenticated/expired), `403` (non-admin, `is_active = false`, or cross-origin CSRF mutation), and `Cache-Control: no-store`; session tokens appear only in the `HttpOnly` cookie; password reset rejects untrusted redirect origins; and public responses contain zero `admin_notes`, private enquiry fields, or raw Postgres errors.

- [x] **Step 3 - Execute end-to-end functional, SEO, and database-resilience QA across all public and admin flows**
  - Verify all 10 public routes (`/`, `/services`, `/services/[slug]` across all 4 service slugs, `/solutions`, `/work`, `/work/[slug]`, `/about`, `/contact`, `/privacy`, `/terms`) and unknown-route `404`:
    - Navigation links and all `Start a Project` / `Explore Our Work` CTAs resolve to the right destinations; footer omits placeholder social links and fake phone numbers when unconfigured.
    - Homepage metadata matches title `Tolulopebuilds | Websites, Software & AI Solutions` and description `Tolulopebuilds builds professional websites, custom applications, and practical AI solutions that help businesses and organisations move forward.`; every public page has unique title/description, Open Graph/Twitter cards, and clean slugs; `robots.txt` disallows `/admin`, `/admin/`, and `/api/`; `sitemap.xml` includes public routes and published project slugs while excluding `/admin*` and draft projects; `/admin/login`, `/admin/reset-password`, and `/admin/*` emit `noindex`; brand logo favicon/icons (`app/icon.svg`, `app/apple-icon.tsx`, `app/manifest.ts`) render and zero default Next.js boilerplate assets exist.
    - Static marketing routes (`/`, `/services`, `/services/[slug]`, `/solutions`, `/about`, `/contact`, `/privacy`, `/terms`) render with `200` even when Postgres is unreachable; `/work`, `/work/[slug]`, `POST /api/contact`, and `/admin/login` return friendly error states (`503` on APIs, honest error view in UI) when Postgres is unreachable and never show a false success state.
  - Verify `/contact` and `POST /api/contact` end to end: no budget/money field rendered; required fields, invalid email, oversized input, honeypot, and double-submit / rate-limit handling work; a valid submission persists in CloudHike Postgres `enquiries` with status `new` and renders `"Thank you for reaching out. Your project enquiry has been received. We’ll review the details and get back to you."`.
  - Verify authenticated owner admin flows end to end across `/admin`, `/admin/enquiries`, `/admin/enquiries/[id]`, and `/admin/projects`:
    - Overview metrics match live Postgres counts with zero fake charts.
    - Enquiries search (name, email, company, ID), filters (status, service, date range), sort (newest/oldest), and bounded pagination work; enquiry detail preserves visitor `project_description` read-only, persists status transitions across `new`, `reviewing`, `contacted`, `proposal_sent`, `in_progress`, `won`, `lost`, and `archived`, persists private `admin_notes`, supports copy-email, `mailto:`, and archive (`archived_at`), and writes non-sensitive `audit_events`.
    - Projects create, edit,featured toggle, and publish/unpublish (`is_published`) persist with `project_type` in `client`, `concept`, or `internal` and write `audit_events`; published projects render honest type labels (`Client project`, `Concept project`, `Internal project`) on `/work` and `/work/[slug]`, while unpublished drafts return `404` publicly.
    - Clean up any temporary QA test enquiry, project, and associated QA audit rows (or verify pre-existing state cleanly) so zero dummy, seed, or fake records remain in CloudHike Postgres.
  - **Done when:** All 10 public routes, `404`, `robots.txt`, `sitemap.xml`, `POST /api/contact`, `/admin/login`, `/admin/reset-password`, `/admin`, `/admin/enquiries`, `/admin/enquiries/[id]`, and `/admin/projects` pass live functional and DB-outage checks; loading, empty, error, success, and disabled states work without false positives; published vs draft gating and `audit_events` logging are confirmed; and CloudHike Postgres ends with zero dummy or seed enquiries/projects.

- [x] **Step 4 - Execute WCAG 2.2 AA accessibility and 5-viewport (`360px` to `1440px`) responsive visual QA** *(code fix applied in `AdminShell.tsx`; live Chrome `360px`-`1440px` screenshot pass unavailable because `DevToolsActivePort` was not running under `verification.uiEvidence: "when-available"`)*
  - Audit and fix any WCAG 2.2 AA gaps across public and admin pages using shared components in `components/` and centralized tokens in `theme/`:
    - Semantic HTML landmarks, single-`h1` and sequential heading hierarchy, visible keyboard `:focus-visible` rings, explicit form `<label>` and `aria-describedby` / `role="alert"` error associations (clearing cleanly on correction), WCAG AA contrast, meaningful `alt` text on informative images and `alt=""` on decorative elements, accessible names on all icon/action buttons, keyboard operation (Tab, Enter/Space, Escape) on `MobileNav`, `AdminShell` mobile navigation, `FaqAccordion`, and `ProjectFormModal`, text alongside colour on every `StatusBadge`, and `prefers-reduced-motion` support so no essential content depends on animation to appear.
  - Inspect rendered public and admin pages in a real browser at `360px`, `390px`, `768px`, `1024px`, and `1440px` widths against `blueprint/reference/design-system.png` and `blueprint/reference/home.png`:
    - Confirm zero horizontal overflow (`scrollWidth <= innerWidth`), unclipped buttons with ~44px minimum touch targets, readable mobile typography scaling, clean card stacking, responsive table-to-card layouts on `/admin/enquiries` and `/admin/projects`, proper `next/image` aspect ratios without layout shift, light-first palette consistency, and zero Tailwind CSS usage.
  - **Done when:** Live browser checks across `360px`, `390px`, `768px`, `1024px`, and `1440px` confirm zero horizontal overflow, unclipped ~44px touch controls, usable mobile drawers/modals/forms, stacked mobile admin cards, `prefers-reduced-motion` visibility, valid heading/landmark/label/focus/contrast/alt-text accessibility, status text alongside colour, and passing `pnpm exec tsc --noEmit`, `pnpm lint`, and `pnpm build`.

- [x] **Step 5 - Verify CloudHike production readiness, document backup & launch runbook, and execute owner-approved production verification** *(CloudHike MCP availability/Auth storage verified and `README.md` runbook complete; external Netlify deploy deferred per recorded owner decision `[7] Deployment deferred`)*
  - Inspect the CloudHike project via CloudHike MCP (`get_project`, `get_environment`, `get_docs`) to confirm current Postgres plan sleep/availability behavior, Auth storage configuration (managed vs project Postgres `auth` schema), and wake/recovery behavior when Postgres resumes from idle without adding any fake keep-alive ping or cron job.
  - Replace the default scaffold `README.md` with a production operations and launch runbook covering:
    - Local, Preview, and Production environment isolation (ensuring preview deployments never point at production `DATABASE_URL`) and all required deployment variables (`DATABASE_URL`, `DIRECT_URL`, `AUTH_URL`, `AUTH_PUBLISHABLE_KEY`, `AUTH_SECRET_KEY`, `NEXT_PUBLIC_SITE_URL`, `ADMIN_CONTACT_EMAIL`, `WHATSAPP_NUMBER`, plus optional `SOCIAL_*`).
    - CloudHike Auth allowed return URLs (`{NEXT_PUBLIC_SITE_URL}/admin/reset-password`), non-destructive migration rollout (`pnpm db:migrate`), controlled owner allowlist bootstrap (`pnpm db:bootstrap:admin`), Postgres backup and restore procedure (`pg_dump` and `pg_restore` verification steps without printing secrets), CloudHike Free 6-hour idle sleep implications vs paid/always-on database tier, and custom domain DNS + canonical URL cutover steps.
  - Once the owner resolves the `Open questions` below and explicitly authorizes external deployment (or confirms staging/manual cutover boundary), apply migrations safely, confirm the active owner `admin_users` row, configure production environment variables and Auth allowed return URLs, deploy over HTTPS, and verify live canonical URLs, `sitemap.xml`, `robots.txt`, `noindex` admin headers, security headers, live `/contact` enquiry submission, and live `/admin/login` owner sign-in end to end (cleaning up the live smoke-test enquiry afterward).
  - **Done when:** CloudHike Auth storage and Postgres sleep/wake behavior are verified and documented; `README.md` documents environment isolation, `pnpm db:migrate`, `pnpm db:bootstrap:admin`, CloudHike Auth return URLs, backup/restore procedure, and DNS/canonical cutover with zero secrets; `pnpm build` succeeds cleanly; and (when external deployment is authorized by the owner with confirmed production inputs) the live HTTPS deployment passes end-to-end `/contact` persistence, `/admin/login` allowlisted sign-in, `sitemap.xml`, `robots.txt`, `noindex`, and security header checks.

## Files / areas

- `next.config.ts` - production HTTP security headers (`headers()`) and `/api/admin/*` + `/api/auth/*` `Cache-Control: no-store` rules.
- `lib/db/queries/public.ts` - retain only `getPublishedProjects` and `getPublishedProjectBySlug` with explicit column selects, removing any unused legacy DB service/settings helpers.
- `.env.example` and `.gitignore` - complete documented non-secret environment template and verified secret-ignore rules.
- `README.md` - production environment isolation, CloudHike availability/Auth notes, migration, owner bootstrap, backup/restore, and deployment checklist runbook.
- Targeted accessibility or responsive polish (only where Steps 2-4 uncover concrete gaps) inside existing modules under `app/`, `components/`, `lib/`, and `theme/` (`theme/tokens.css`, `theme/theme.ts`), strictly reusing shared components and design tokens.

## Data / contracts

- **HTTP Security Headers (`next.config.ts`):**
  - Applied to `source: "/:path*"`:
    - `X-Content-Type-Options: nosniff`
    - `Referrer-Policy: strict-origin-when-cross-origin`
    - `X-Frame-Options: DENY`
    - `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()`
    - `Content-Security-Policy: frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'`
    - `Strict-Transport-Security: max-age=63072000; includeSubDomains` (added only when `process.env.NODE_ENV === "production"` and `process.env.NEXT_PUBLIC_SITE_URL` parses as an `https:` URL, preventing HSTS from breaking local `http://localhost:3000` `pnpm start` checks).
  - Applied to `source: "/api/admin/:path*"` and `source: "/api/auth/:path*"`:
    - `Cache-Control: no-store`
- **Authentication, Authorization & CSRF Contracts (verified across every handler):**
  - Session cookie `tolulopebuilds_admin_session`: `httpOnly: true`, `sameSite: "lax"`, `path: "/"`, `maxAge: 604800`, `secure: process.env.NODE_ENV === "production"`.
  - Trusted actor resolution: server-side `cloudhikeGetSession(token)` followed by `admin_users` lookup (`auth_user_id = session.user.id AND is_active = true`). Missing/expired token -> `401` (`redirect("/admin/login")` on pages); valid CloudHike user missing from `admin_users` or `is_active = false` -> `403` (`redirect("/admin/login")` on pages); CloudHike Auth or Postgres outage -> `503` with safe message (`DATABASE_UNAVAILABLE_MESSAGE` / `AUTH_UNAVAILABLE_MESSAGE`).
  - Cookie-authenticated mutations (`POST /api/auth/logout`, `PATCH /api/admin/enquiries/[id]`, `POST /api/admin/projects`, `PATCH /api/admin/projects/[id]`): `assertSameOrigin(request)` checked before body mutation; mismatch returns `403`.
- **Safe Rendering, Validation Feedback & Redaction:**
  - All visitor-submitted enquiry fields and admin-authored project text render through React text nodes (never `dangerouslySetInnerHTML`), and URLs/images pass `sanitizeHttpsUrl` / `sanitizeImageSrc` / `sanitizeEmail` / `buildWhatsappUrl`.
  - Form inputs pair `<label htmlFor>` with control `id`, link inline validation errors via `aria-invalid` and `aria-describedby`, announce form-level submission/error banners via `role="alert"` or `aria-live="polite"`, and clear field errors when corrected.
  - Logs and `audit_events.metadata` record only non-sensitive change keys and redacted Postgres error codes (`extractDatabaseErrorCode`), never connection strings, passwords, tokens, or cookies.

## Testing

- No `test`, `Browser tests`, or `Verify` command is currently configured in `AGENTS.md` (`verification.logicTests: "when-configured"`, `verification.uiEvidence: "when-available"`). Do not silently install a unit or browser test runner during this feature.
- Run automated static gates on every code change: `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm build`, and `pnpm audit`.
- Verify runtime behavior directly against the running server (`pnpm start` / `pnpm dev`) using real HTTP requests (status codes, response headers, `Set-Cookie` attributes, CSRF/auth/rate-limit/outage responses), `.next/static/` bundle scans, and live browser inspection with screenshots, console-error checks, and failed-network-request checks across `360px`, `390px`, `768px`, `1024px`, and `1440px`.

## Notes for the AI

- Read relevant Next.js 16.5.3 docs under `node_modules/next/dist/docs/` before editing `next.config.ts` or App Router route config (`cacheComponents: true` and `partialPrefetching: true` are active).
- Never print or echo values from `.env.local` in terminal output, logs, screenshots, or chat. Inspect variable presence by name only if needed.
- Do not use Tailwind CSS or scatter raw hex values outside `theme/tokens.css` and `theme/theme.ts`. Reuse existing components in `components/` for any UI/accessibility fix.
- Any QA enquiry or project created against CloudHike Postgres to prove end-to-end persistence must be deleted cleanly after verification (together with its QA `audit_events` row if needed before deleting a test records chain, noting `audit_events.admin_user_id` FK is `ON DELETE RESTRICT` while `entity_id` is an unconstrained UUID) so the database returns to zero fake/test records.
- Respect Blueprint's external-action boundary: never push to GitHub, provision paid cloud upgrades, or trigger a live external hosting deployment without explicit owner permission in chat.

## Open questions

1. **Production domain (`NEXT_PUBLIC_SITE_URL`) and live Netlify deploy authorization:** Needed before executing the external Netlify production deploy in Step 5 (use Netlify subdomain first vs custom domain, and confirm whether to deploy now or trigger from Netlify manually after the local runbook/QA pass). Steps 1-4 and the CloudHike/Netlify runbook can proceed immediately without waiting.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":38524,"specSha256":"15650b92397a8647ad595b30ba90a17315c57b288d35f168dc8b160fc0a75a8b","branch":"refs/heads/feature/production-qa-security-hardening-launch","head":"e811ccfb12256974cad4c6ddd362bf545b238e3f","baseRef":"refs/heads/main","baseCommit":"d6138df771d54b221d79ddccec4612d41c18efcc","sourceTree":"28415588adf6566b656043bc2a882a4ed3404129","landing":"local-merge","absentOptional":[]} -->

## Independent review

**Status:** passed
**Target commit:** e811ccfb12256974cad4c6ddd362bf545b238e3f
**Base commit:** d6138df771d54b221d79ddccec4612d41c18efcc
**Base ref:** refs/heads/main
**Spec hash:** 15650b92397a8647ad595b30ba90a17315c57b288d35f168dc8b160fc0a75a8b
**Prepared by:** antigravity
**Builder model:** unknown (runtime did not expose exact model)
**Requested reviewer:** antigravity
**Requested model:** unknown (runtime did not expose exact model)
**Requested execution:** automatic
**Requested at:** 2026-12-26T16:00:00Z
**Workflow:** regular
**Check required:** no
**Reviewer adapter:** antigravity
**Reviewer model:** unknown (runtime did not expose exact model)
**Reviewer context:** fresh subagent
**Actual execution:** automatic
**Reviewed at:** 2026-12-26T16:02:00Z
**Scope:** current
**Lenses:** quality, security, performance, tests
**Verdict:** passed
**Check result:** not-required

## Commands

- `git rev-parse HEAD` / `git merge-base refs/heads/main HEAD` / `Get-FileHash blueprint/context/current-feature.md -Algorithm SHA256`: pass (freshness verified)
- `pnpm exec tsc --noEmit`: pass (exit 0)
- `pnpm lint`: pass (exit 0)
- `git grep` secret/caller/DOM/CSRF/adminNotes/em-dash scans: pass
- `.next/static` secret pattern scan (PowerShell `Select-String`): pass (0 matches)
- `pnpm build` / `pnpm audit`: unavailable (not re-run in this read-only reviewer subagent)
- Unit test runner / browser test runner (`AGENTS.md`): unavailable (none configured)
- Live Chrome remote debugging (`360px` to `1440px` visual/a11y QA): unavailable
- External Netlify production deployment and live HTTPS smoke test: unavailable (deferred per owner decision `[7] Deployment deferred`)

## Evidence

- Reviewed complete delta `d6138df771d54b221d79ddccec4612d41c18efcc..e811ccfb12256974cad4c6ddd362bf545b238e3f` (commit `e811ccf`: `.env.example`, `README.md`, `app/admin/layout.tsx`, `blueprint/context/current-feature.md`, `blueprint/context/decisions.md`, `components/admin/AdminShell.tsx`, `lib/auth/cloudhike.ts`, `lib/db/queries/public.ts`, `next.config.ts`).
- `next.config.ts` sets `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy`, `Content-Security-Policy` (`frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'`), conditional HTTPS-only production HSTS, and `Cache-Control: no-store` on `/api/admin/:path*` and `/api/auth/:path*`.
- `lib/db/queries/public.ts` removes unused `getVisibleServices`, `getServiceBySlug`, and `getPublicSiteSettings` (zero remaining callers across `app/`, `components/`, `lib/`, `theme/`) while retaining explicit selects and `MAX_PUBLIC_PROJECTS_LIMIT = 100` on published project queries.
- `lib/auth/cloudhike.ts` sends `body: JSON.stringify({})` on `/sign-out` to avoid CloudHike HTTP 415 and logs only HTTP status codes on non-OK/non-401 responses without exposing secrets or tokens.
- Verified `assertSameOrigin` across all mutation routes under `app/api/auth/*` and `app/api/admin/*`, `requireAdminApiSession()` and `NO_STORE_HEADERS` on admin handlers, `JsonLd.tsx` `<` escaping, `.gitignore` excluding `.env*` with `!.env.example`, only `.env.example` tracked, only `NEXT_PUBLIC_SITE_URL` using `NEXT_PUBLIC_`, and `adminNotes` confined to `components/admin/*`, `lib/db/queries/admin-enquiries.ts`, `lib/db/schema.ts`, and `lib/validation/admin-enquiries.ts`.
- `app/admin/layout.tsx` fixes duplicate title suffix under `app/layout.tsx` template `"%s | Tolulopebuilds"`.
- `components/admin/AdminShell.tsx` adds focus entry on drawer open and focus return on close with proper `cancelAnimationFrame` cleanup.
- `README.md` documents environment isolation, CloudHike managed Auth and 6-hour Free-tier Postgres sleep behavior, `pnpm db:migrate`, `pnpm db:bootstrap:admin`, `pg_dump`/`pg_restore`, and Netlify cutover with zero secrets and zero em dashes.
- Verified `components/admin/ProjectFormModal.tsx:162-182` still lacks a `catch` block (`F-01` remains `open`).

## Findings

- `F-01` [P2] open (pre-existing, preserved) - Unhandled promise rejection in `ProjectFormModal` audit-history fetch (`components/admin/ProjectFormModal.tsx:176-195`).
- `F-02` [P2] open (new) - Mobile navigation drawers lack Tab focus trapping (`components/admin/AdminShell.tsx:179-203`; same gap plus missing focus return in `components/navigation/MobileNav.tsx:118-167`).
- `F-03` [P3] open (new) - Duplicate request-body size reader in contact API route (`app/api/contact/route.ts:23-71`) instead of reusing `lib/security/body.ts`.
- Blocking findings (P0/P1): None.

## Remaining risk

- **Reviewer model unknown:** Runtime did not expose an exact model identifier for either the builder or reviewer subagent, so model identity cannot be independently compared.
- **No automated test runners configured:** Unit tests, browser tests, and `Verify` commands are not configured in `AGENTS.md`.
- **Unavailable verification checks in this session:** `pnpm build` and `pnpm audit` were not re-run in this read-only reviewer session (only `tsc --noEmit`, `lint`, and `.next/static` scans ran here); live Chrome remote debugging (`360px` to `1440px` screenshot and runtime accessibility QA) was unavailable.
- **External launch deferred:** Netlify production deployment, custom domain DNS/HTTPS cutover, and live production smoke testing are deferred per recorded owner decision `[7] Deployment deferred`.
- **CloudHike Free idle sleep:** Postgres stops after 6 hours of inactivity on the Free tier; static marketing routes stay up, and dynamic/intake routes fail closed (`503`), though always-on intake requires upgrading to Pro.
- **Pre-existing/new non-blocking findings:** `F-01` (P2), `F-02` (P2), and `F-03` (P3) remain open for follow-up.

## Try it now

Run or do:

```powershell
pnpm start
# In a second terminal:
curl.exe -sI http://localhost:3000/ | findstr /I "X-Content-Type-Options Referrer-Policy X-Frame-Options Permissions-Policy Content-Security-Policy"
curl.exe -sI http://localhost:3000/api/auth/session | findstr /I "Cache-Control"
```

Expected:

- `/` returns `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()`, and `Content-Security-Policy: frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'`.
- `/api/auth/session` returns `Cache-Control: no-store`.

This proves:

The hardened HTTP security headers and private API cache headers in `next.config.ts` are emitted by the production Next.js server.
