# Project Plan

**Requirements source:** TOLULOPEBUILDS_WEBSITE_GUIDE.md

**Earlier plans:** none

## 1. Problem - What problem are we solving?

Tolulopebuilds is a founder-led digital solutions studio ("Building Digital Solutions That Move Businesses Forward") that helps businesses and organisations use technology to improve how they work, serve customers, and grow.

The website must present Tolulopebuilds as a credible service business, not a personal developer portfolio, a generic AI landing page, or a software product marketplace. It has two connected experiences:

1. **Public marketing website** - clearly explains what the studio does, who it serves, and what problems it solves, shows real capability honestly with high-craft visuals and smooth motion, loads instantly with top-notch SEO, and converts visitors into qualified project enquiries.
2. **Private admin dashboard** - lets the owner securely sign in, review incoming enquiries, update lead statuses, maintain private internal notes, and publish/update portfolio projects without editing source code.

### Business objectives (in priority order)

1. Generate qualified project enquiries (`Start a Project` primary CTA; `Explore Our Work` secondary CTA).
2. Explain services in plain, outcome-focused language so non-technical buyers understand what they can hire the studio to build.
3. Build trust through polished design, fast-loading imagery, clear process, grounded capabilities, and honest project entries.
4. Give the owner a simple, reliable place to manage incoming leads and published projects.
5. Establish a clean, static-first architecture that keeps public pages blazingly fast and resilient while scaling cleanly to future articles, resources, or portals.

### Brand voice and honesty rules

- Clear, confident, practical, human, and focused on business outcomes rather than tech buzzwords.
- Use "we" naturally for the studio while remaining transparent that it is founder-led (do not pretend there is a large team).
- Never fabricate clients, testimonials, client logos, reviews, revenue or performance metrics, company history, awards, office addresses, placeholder social links, or fake phone numbers.
- Avoid generic AI cliches ("revolutionising the future", "cutting-edge solutions", "one-stop solution", "unlock your potential", or repeating "AI-powered" in every heading).

### Compulsory production build rules

1. **Mandatory design reference images:** Every page and interface build must inspect and follow its reference image(s) stored in `blueprint/reference/` (or explicitly approved visual-system extensions recorded in `blueprint/context/decisions.md`).
2. **Mandatory shared reusable components:** Build shared layout, navigation, section, card, button, badge, form, motion, table/list, and state components once and reuse them across all public and admin pages for strict visual and functional consistency.
3. **Production-only content and data (no placeholder texts, no mockup data):**
   - Never ship placeholder text (no lorem ipsum, no `[TBD]` markers, no stub legal pages). Every public page, including `/about`, `/privacy`, and `/terms`, ships complete production copy.
   - Never use mockup, dummy, or fake datasets (no fake client case studies or fake enquiries). Published projects come from CloudHike Postgres when present, and public marketing copy/services live in fast static TypeScript config so pages never look empty or stall on unnecessary DB reads.
4. **Strict database-only-when-necessary rule:** CloudHike Postgres is used **only** for **Enquiries**, **Admin Auth/Audit**, and **Published Projects**. Public marketing pages (`/`, `/services`, `/services/[slug]`, `/solutions`, `/about`, `/contact`, `/privacy`, `/terms`) must not run unnecessary Postgres queries on page render.
5. **Real brand imagery & zero boilerplate assets:** Remove all default Next.js starter images/favicon; use the Tolulopebuilds brand logo for favicon/app icons; ship high-quality, fast-loading optimized imagery in `public/images/` across the public website.

## 2. Users - Who is this for?

### Public visitors (prospective clients)

- **Small and medium-sized businesses** needing a professional website, redesign, or better business processes.
- **Private schools and education providers** needing websites, portals, or practical digital tools.
- **NGOs and foundations** needing a credible online presence, programme pages, forms, or internal tools.
- **Startups, founders, consultants, and international businesses** needing websites, MVPs, mobile apps, or practical AI workflows.

### Private admin user (single owner in v1)

- The founder/owner of Tolulopebuilds managing incoming enquiries and publishing portfolio projects.
- Not a public customer portal, not multi-tenant, and no public user registration.

## 3. Features - What does the MVP need?

Features are tracked as **8 build-plan items** (`1` to `4` completed on `main`; `4a` and `5` to `7` remaining):

### Completed foundations (Features 1 to 4)

- **Feature 1 - Design System, Reusable Components & Layout Shell (completed):** Removed Tailwind CSS; configured MUI + CSS custom properties (`theme/tokens.css`, `theme/theme.ts`) + `Inter` font; built shared UI, form, layout, and navigation primitives.
- **Feature 2 - CloudHike Postgres & Drizzle Data Layer (completed):** Provisioned CloudHike project `tolulopebuilds` (Postgres 16) via MCP; configured singleton `pg.Pool` (`max: 5`) and Drizzle singleton with redacted `pool.on("error")` handling; created and applied versioned schema migrations and safe outage classification (`lib/db/errors.ts`).
- **Feature 3 - Homepage & Visual Review Gate (completed):** Built the 10-section homepage (`/`) matching `blueprint/reference/home.png` with shared components and responsive layouts.
- **Feature 4 - Public Marketing Pages, Contact API & SEO (completed):** Built `/services`, `/services/[slug]`, `/solutions`, `/work`, `/work/[slug]`, `/about`, `/privacy`, `/terms`, `/contact` (8 fields, no money/budget field per owner decision), branded `not-found`, validated/rate-limited `POST /api/contact` persisting to Postgres `enquiries`, `robots.txt`, `sitemap.xml`, and `noindex` admin layout.

### Feature 4a - Public Site Visual Upgrade, Motion, Static-First Architecture, Mobile Fixes & SEO (next)

Resolves mobile defects, removes unnecessary DB calls on marketing pages, replaces empty-feeling sections with high-quality fast-loading imagery and smooth motion, and upgrades SEO to production excellence:

- **Mobile navigation & `/contact` fixes:** Decouple mobile drawer state from `<Suspense>`/`usePathname()` so the hamburger menu opens reliably on every mobile viewport (`360px`+); make `/contact` render instantaneously without DB `<Suspense>` blocking, isolate the off-screen honeypot cleanly, improve mobile card padding and select ergonomics, and stack the mobile submit CTA cleanly.
- **Static-first zero-DB public marketing:** Move the 4 official services and public studio config (env-backed contact email, WhatsApp, social links) to static TypeScript modules so `/`, `/services`, `/services/[slug]`, `/solutions`, `/about`, `/contact`, `/privacy`, and `/terms` render statically with zero Postgres calls on page load. Keep Postgres strictly for `POST /api/contact` writes (`enquiries`), `/work` & `/work/[slug]` (`projects`), and Admin (`enquiries`, `admin_users`, `audit_events`, `projects`).
- **High-quality fast-loading imagery & brand favicon:** Ship cohesive, optimized local images under `public/images/` (fast WebP/AVIF via `next/image` with responsive `sizes` and `priority` on hero LCP) across Hero, Who We Help, Why Us, Services, Solutions, About, and Contact; delete all default Next.js images (`public/file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`, default `app/favicon.ico`); use the Tolulopebuilds brand `T` logo for `app/icon.svg`, `app/apple-icon.tsx`, and `app/manifest.ts`.
- **Richer visual presence (solving the empty feel honestly):** Replace flat SVG boxes with real photography and structured editorial capability previews across all public pages; hide the stark empty `Selected Work` placeholder box on `/` when 0 projects are published (rendering dynamic featured work once published, while keeping honest empty states on `/work`), never inventing clients or fake stats.
- **Smooth professional motion across all pages:** Add `motion` (`motion/react`) with a shared `components/motion/` layer (`MotionConfig reducedMotion="user"`) delivering choreographed hero entrances, staggered section/card reveals, refined hover interactions, smooth drawer/accordion transitions, animated process timeline progression, and subtle ambient motion across every page.
- **Top-notch SEO:** Add `metadataBase`, `title.template`, dynamic branded Open Graph (`app/opengraph-image.tsx`) and Twitter `summary_large_image` (`app/twitter-image.tsx`) preview cards, JSON-LD structured data (`Organization`, `ProfessionalService`, `WebSite`, `Service`, `FAQPage`, `BreadcrumbList`), canonical URLs, static SSG rendering on marketing routes, and complete `sitemap.xml` + `robots.txt`.

### Feature 5 - Admin Authentication, Shell & Enquiry Management

Delivers secure single-owner access and complete enquiry/lead management:

- **CloudHike Auth deployment & allowlist guard:** Deploy CloudHike Auth via MCP (confirming managed storage vs project Postgres `auth` schema), implement `/admin/login` (email/password only, no public sign-up link, safe errors, password reset request/reset flow with safe redirect validation), `POST /api/auth/login` (rate-limited, `x-api-key`, sets `httpOnly`, `sameSite: "lax"`, `secure` in production cookie; never `localStorage`/`sessionStorage`), `POST /api/auth/logout`, `GET /api/auth/session`, shared CSRF/origin verification for cookie-authenticated mutations, server-side `admin_users` allowlist check (`is_active = true`) on every protected page and API handler, and controlled out-of-band owner bootstrap instructions.
- **Shared admin shell & `/admin` overview:** Responsive admin layout shell (navigation sidebar/mobile drawer, sign-out button, same light-and-purple design system) and operational overview displaying live Postgres counts (total, new, in-progress, closed/won enquiries, published projects count, recent enquiries, enquiries by service when data exists, and honest empty states with zero fake charts).
- **Enquiries list (`/admin/enquiries` + `GET /api/admin/enquiries`):** Search (name, email, company, enquiry ID), filter (status, service, date range), sort (newest/oldest), pagination with enforced max page size, responsive table-to-card layout on small screens, and all 8 statuses (`new`, `reviewing`, `contacted`, `proposal_sent`, `in_progress`, `won`, `lost`, `archived`).
- **Enquiry detail (`/admin/enquiries/[id]` + `GET/PATCH /api/admin/enquiries/[id]`):** Displays read-only visitor submission (never mutates original description without an audit trail), status selector, separate private `admin_notes` editor, copy email button, `mailto:` link, archive action (`archived_at`), `audit_events` logging (zero secrets in metadata), and friendly loading/empty/error/success states.

### Feature 6 - Admin Projects Management

Delivers owner self-service portfolio publishing without editing source code:

- **Projects management (`/admin/projects` + `GET/POST /api/admin/projects`, `GET/PATCH /api/admin/projects/[id]`):** Create/edit projects, validate unique slug, set category and honest `project_type` (`client`/`concept`/`internal`), validate HTTPS/relative URLs for cover and gallery images, manage technologies list, toggle featured and published status, set `display_order`, and record `audit_events`.

### Feature 7 - Production QA, Security Hardening & Launch

Delivers final quality, security, accessibility, responsiveness, and live deployment sign-off:

- End-to-end functional verification across every public and admin route, published project gating, DB outage recovery, and audit logging.
- Security audit: secret/bundle scan, unauthorised/non-admin/inactive-admin rejection checks on every admin page and API, CSRF/origin rejection tests, confirmation that `admin_notes` and enquiry listings never appear in public responses, and production security headers.
- Accessibility & responsive QA: WCAG 2.2 AA check and live browser inspection across `360px`, `390px`, `768px`, `1024px`, and `1440px` (including `prefers-reduced-motion`).
- Production deployment: confirm hosting platform, custom domain, isolated preview vs production env vars, CloudHike Free vs Pro/always-on availability and Auth storage mode, backup/restore verification, migrations applied, owner `admin_users` row bootstrapped, Auth return URLs configured, and live end-to-end enquiry + admin login verification.

### Explicit v1 non-goals (excluded unless owner approves)

- Customer registration, customer portals, or public user profiles.
- Online payments or subscription billing.
- Complex CRM pipelines or multi-tenant organisations.
- Public AI chatbot or live chat widget.
- Blog/CMS with rich text editor or newsletter platform.
- Public visitor file uploads (defer until storage, type, size, and access policies are defined).
- Complex role/permission hierarchies, mobile apps, or automated proposal generation.

## 4. Data - What are we storing?

Persistent runtime data in **CloudHike Postgres (Postgres 16)** is strictly scoped to dynamic records that genuinely require a database:

1. **`enquiries`** - `id`, `full_name`, `email` (normalised), `company`, `country`, `service`, `budget_range` (nullable, unused on public form per owner decision), `project_description`, `timeline`, `referral_source`, `status` (CHECK in 8 allowed statuses, default `new`), `admin_notes` (private, never public), `created_at`, `updated_at`, `archived_at`. Indexed on `created_at`, `status`, `service`, `email`.
2. **`admin_users`** - `id`, `auth_user_id` (unique), `email` (unique), `display_name`, `role` (default `owner`), `is_active` (default `true`), `created_at`, `updated_at`. Never writable from public routes.
3. **`projects`** - `id`, `title`, `slug` (unique), `summary`, `description`, `category`, `project_type` (CHECK in `client`, `concept`, `internal`), `cover_image_url`, `gallery` (JSONB), `technologies` (JSONB), `is_featured`, `is_published`, `display_order`, `created_at`, `updated_at`. Indexed on `category` and `(is_published, is_featured, display_order)`.
4. **`audit_events`** - `id`, `admin_user_id` (FK -> `admin_users.id` ON DELETE RESTRICT), `entity_type`, `entity_id`, `action`, `metadata` (non-sensitive JSONB only), `created_at`. Indexed on `created_at`.

*(Note: `services` and `site_settings` tables remain intact from the Feature 2 migration without destructive drops, but public pages read services and studio metadata statically from `lib/config/` so marketing routes do not depend on Postgres availability.)*

### Initial data policy (no mockup data)

- `projects` and `enquiries` start clean with zero mockup, dummy, or fake records. `/work` and admin screens render honest empty states until real records are created or submitted.

## 5. Tech - What stack are we using?

- **Framework:** Next.js `16.5.3` (App Router, Turbopack, `cacheComponents: true`, `partialPrefetching: true`, Server Components by default) with React `19.3.1` and TypeScript `5.9.3` (strict mode).
- **Package manager:** `pnpm` (`pnpm@12.8.1`).
- **UI, Styling & Motion:** Material UI (`@mui/material@9.6.0`, `@mui/material-nextjs@9.6.0`, `@emotion/*`), `lucide-react@1.96.0`, `motion` (`motion/react` for smooth `prefers-reduced-motion`-safe animations), and Custom CSS / CSS Modules / centralised tokens (`theme/tokens.css`, `theme/theme.ts`). **Do not use Tailwind CSS.**
- **Database & ORM:** CloudHike Postgres 16 + `pg@8.23.1` (singleton `Pool` `max: 5` on `globalThis`, redacted `pool.on("error")`) + `drizzle-orm@0.45.4` + `drizzle-kit@0.31.11` with versioned migrations in `drizzle/migrations/`.
- **Authentication:** CloudHike Auth HTTP API (`x-api-key` header) proxied through Next.js server routes, storing session tokens exclusively in `httpOnly`, `sameSite: "lax"`, `secure` (in production) cookies.
- **Validation:** Zod (`zod@4.6.7`) for all server-side validation.
- **Forbidden providers/tools:** No Tailwind CSS, no Supabase, no Firebase, no Prisma, no Redis in v1, no custom password hashing or auth cryptography.
- **Folder layout:** Root `app/`, `components/` (`layout/`, `navigation/`, `sections/`, `forms/`, `ui/`, `motion/`, `admin/`), `lib/` (`config/`, `db/`, `auth/`, `validation/`, `security/`, `email/`, `seo/`), `theme/`, `drizzle/migrations/`, `public/images/`, and `blueprint/reference/`.

## 6. Monetize - How will this make money?

Service-business lead generation converting qualified visitors into scoped, paid website, custom software, and AI automation projects. No online checkout, fixed-price catalog, public money/budget fields on `/contact`, or subscriptions in v1.

## 7. UI/UX - How should this look and feel?

- **Light-first and premium** across both public site and admin dashboard (white/off-white backgrounds, deep charcoal/navy ink, restrained `#6554D9` purple accent, `Inter` typography, smooth professional `motion` animations respecting `prefers-reduced-motion`).
- **High-quality fast-loading imagery:** Cohesive, lightweight optimized images in `public/images/` across public pages, Tolulopebuilds brand `T` logo for favicon/app icons, and zero Next.js boilerplate assets.
- **Compulsory component reuse:** Every public and admin page composes from shared components in `components/`.
- **Approved tokens:** Centralised in `theme/tokens.css` & `theme/theme.ts` (`#17152B`, `#39364F`, `#6B687C`, `#FFFFFF`, `#F7F6FB`, `#E8E5F0`, `#6554D9`, `#5140C4`, `#BD7BFF`, `#F0EDFF`, `#067647` / `#16A36A`, `#B54708` / `#F59E0B`, `#B42318` / `#EF4444`).
- **Accessibility & states:** Target WCAG 2.2 AA; honest loading, empty, error, success, and disabled states everywhere.
- **Anti-patterns forbidden:** No generic AI gradients, neon glows, fake client logos/counts/testimonials, robot stock art, placeholder texts, or mockup data.

## 8. Deployment - Where and how will this ship?

- **Environments:** Local (`.env.local`, gitignored), Preview, and Production with isolated databases and variables.
- **Host:** Netlify or another approved Next.js-compatible host. Owner decision needed before Feature 7.
- **Build & start commands:** `pnpm build` / `pnpm start`.
- **Environment variables:** `DATABASE_URL`, `DIRECT_URL`, `AUTH_URL`, `AUTH_PUBLISHABLE_KEY`, `AUTH_SECRET_KEY`, `NEXT_PUBLIC_SITE_URL`, `ADMIN_CONTACT_EMAIL`, `WHATSAPP_NUMBER` (optional future: email provider keys, CloudHike Storage `S3_*`).
- **CloudHike availability note:** Free Postgres runs on a shared server (30 direct / 200 pooled connections, 30s timeout, 500 MB / 128 MB RAM) and may sleep when idle; because public marketing pages are static-first, only live enquiry submissions, published project pages, and admin routes depend on Postgres availability. Confirm Free vs Pro/always-on before launch. Never add fake keep-alive pings.

## 9. Usage model and constraints

- **Operation:** Static-first public marketing website + Postgres-backed enquiry capture, published projects, and private single-owner admin dashboard.
- **Trust boundaries:** Public untrusted input enters `POST /api/contact` and `POST /api/auth/login` (strict Zod validation, body size limit, honeypot, rate limiting, redacted errors). Admin reads/writes require server-side CloudHike Auth session validation + active `admin_users` allowlist check + CSRF/origin checks on every handler. Secrets stay strictly server-only.
- **Owner inputs needed before launch (Features 5 to 7):**
  1. Real studio contact email, optional WhatsApp number, social links, custom domain (`NEXT_PUBLIC_SITE_URL`), hosting platform, and CloudHike production plan.
  2. Optional email notification provider and verified sending domain.
  3. Legal review and sign-off on complete production `/privacy` and `/terms` wording before launch.
