# Project Plan

**Requirements source:** TOLULOPEBUILDS_WEBSITE_GUIDE.md

**Earlier plans:** none

## 1. Problem - What problem are we solving?

Tolulopebuilds is a founder-led digital solutions studio ("Building Digital Solutions That Move Businesses Forward") that helps businesses and organisations use technology to improve how they work, serve customers, and grow.

The website must present Tolulopebuilds as a credible service business, not a personal developer portfolio, a generic AI landing page, or a software product marketplace. It has two connected experiences:

1. **Public marketing website** - clearly explains what the studio does, who it serves, and what problems it solves, shows real capability honestly, and converts visitors into qualified project enquiries.
2. **Private admin dashboard** - lets the owner securely sign in, review incoming enquiries, update lead statuses, maintain private internal notes, and manage basic public content (projects, services, and studio settings) without editing source code.

### Business objectives (in priority order)

1. Generate qualified project enquiries (`Start a Project` primary CTA; `Explore Our Work` secondary CTA).
2. Explain services in plain, outcome-focused language so non-technical buyers understand what they can hire the studio to build.
3. Build trust through clear process, grounded capabilities, and honest project entries.
4. Give the owner a simple, reliable place to manage incoming leads.
5. Establish a clean architecture that can later support articles, downloadable resources, customer portals, and digital products without rebuilding the site.

### Brand voice and honesty rules

- Clear, confident, practical, human, and focused on business outcomes rather than tech buzzwords.
- Use "we" naturally for the studio while remaining transparent that it is founder-led (do not pretend there is a large team).
- Never fabricate clients, testimonials, client logos, reviews, revenue or performance metrics, company history, awards, office addresses, placeholder social links, or fake phone numbers.
- Avoid generic AI cliches ("revolutionising the future", "cutting-edge solutions", "one-stop solution", "unlock your potential", or repeating "AI-powered" in every heading).

### Compulsory production build rules

1. **Mandatory design reference images:** Every page and interface build must inspect and follow its reference image(s) stored in `blueprint/reference/`. If the reference image for a target page or screen is missing, stop and ask the owner to add it before building UI from prose alone.
2. **Mandatory shared reusable components:** Build shared layout, navigation, section, card, button, badge, form, table/list, and state components once and reuse them across all public and admin pages for strict visual and functional consistency. Avoid one-off duplicated page UI.
3. **Production-only content and data (no placeholder texts, no mockup data):**
   - Never ship placeholder text (no lorem ipsum, no `[TBD]` markers, no stub legal pages). Every public page, including `/about`, `/privacy`, and `/terms`, must ship complete production copy.
   - Never use mockup, dummy, or fake datasets (no hardcoded mock project arrays, invented concept/demo fixtures, or fake enquiries). Dynamic pages query live CloudHike Postgres and display honest empty states whenever zero real records exist.

## 2. Users - Who is this for?

### Public visitors (prospective clients)

- **Small and medium-sized businesses** needing a professional website, redesign, or better business processes.
- **Private schools and education providers** needing websites, portals, or practical digital tools.
- **NGOs and foundations** needing a credible online presence, programme pages, forms, or internal tools.
- **Startups, founders, consultants, and international businesses** needing websites, MVPs, mobile apps, or practical AI workflows.

### Private admin user (single owner in v1)

- The founder/owner of Tolulopebuilds managing incoming enquiries and maintaining public studio content.
- Not a public customer portal, not multi-tenant, and no public user registration.

## 3. Features - What does the MVP need?

Features are tracked as **7 build-plan items** (`1` to `3` completed on `main`; `4` to `7` remaining):

### Completed foundations (Features 1 to 3)

- **Feature 1 - Design System, Reusable Components & Layout Shell (completed):** Removed Tailwind CSS; configured MUI + CSS custom properties (`theme/tokens.css`, `theme/theme.ts`) + `Inter` font; built `BrandLogo`, `AppButton`, `StatusBadge`, `SurfaceCard`, `StateView`, reusable form primitives (`components/forms/`), layout primitives (`PageContainer`, `Section`, `SectionHeader`), `SiteHeader`, accessible `MobileNav`, `SiteFooter`, `CopyrightYear`, `PublicShell`, and `lib/config/site.ts`.
- **Feature 2 - CloudHike Postgres & Drizzle Data Layer (completed):** Provisioned CloudHike project `tolulopebuilds` (Postgres only) via MCP; configured singleton `pg.Pool` (`max: 5`) and Drizzle singleton with redacted `pool.on("error")` handling; created and applied versioned migration for all 6 tables; seeded only the 4 official studio service categories (`onConflictDoNothing`); added explicit-column public queries (`lib/db/queries/public.ts`) with safe outage classification (`lib/db/errors.ts`).
- **Feature 3 - Homepage & Visual Review Gate (completed):** Built the 10-section homepage (`/`) matching `blueprint/reference/home.png` with shared components, `ScrollReveal`, `ProjectCard`, live CloudHike Postgres streaming inside `<Suspense>` (`4` services + honest Selected Work empty state), smooth `prefers-reduced-motion`-safe animations, and drop-in `public/images/` props ready for real photos.

### Feature 4 - Public Marketing Pages, Contact API & SEO

Delivers all remaining public routes, live enquiry persistence, and search/social metadata:

- **`/services` (Services overview):** Introductory outcome-led hero, all 4 official service categories loaded from live Postgres (`getVisibleServices()`), full structured deliverables and suitable use cases, links to `/services/[slug]`, and a "Not sure what you need?" CTA band. No fixed pricing in v1.
- **`/services/[slug]` (Service detail template):** Single reusable data-driven template reading visible services and related published projects from live Postgres. Includes breadcrumb, outcome-led hero, problems solved, structured deliverables, audience fit, 4-step delivery process, related published projects (or honest empty state), practical accessible FAQ accordion, and CTA banner. Returns clean `notFound()` for hidden/missing slugs.
- **`/solutions` (Solutions by audience):** Introductory hero, quick anchor jump bar (`Businesses`, `Schools & Education`, `NGOs & Foundations`, `Startups & Founders`), and 4 alternating editorial sections showing common challenges without stereotyping, practical solution examples, likely benefits, links to matching services, and CTAs.
- **`/work` (Our Work):** Category filter (`Websites`, `Web applications`, `Mobile applications`, `AI and automation`) backed by live published Postgres `projects` with honest project-type badges (`Client project`, `Concept project`, or `Internal project`) and an honest `StateView` empty state when zero projects are published.
- **`/work/[slug]` (Project detail):** Type badge, overview, problem/opportunity, approach, deliverables, gallery images, technologies, supported outcomes only (never fabricated), and CTA. Returns clean `notFound()` for unpublished/missing slugs.
- **`/about` (About):** Complete production copy explaining what Tolulopebuilds is, the founder-led studio approach, practical problem-first philosophy, and how projects are delivered (zero fabricated history, team size, office address, or awards).
- **`/privacy` and `/terms` (Legal pages):** Complete production privacy policy and website terms describing actual enquiry data handling and site terms without inventing legal guarantees (owner legal review before launch).
- **`/contact` (Contact / Start a Project):** Primary conversion page built with shared form primitives (`Full name*`, `Work email*`, `Company/organisation`, `Country*`, `Service needed*`, `Approximate budget` optional/non-naira-exclusive, `Project description*`, `Desired timeline`, `Referral source`), client-side validation, double-submit prevention, loading/success/error/disabled states, optional WhatsApp link only when configured, and honeypot field.
- **`POST /api/contact`:** Public, rate-limited Route Handler implementing safe JSON parsing, request body size limit, Zod server validation, honeypot check, server-side rate limiting, trimmed/normalised email persistence into Postgres `enquiries` first, optional non-blocking owner notification hook after persistence (failure never rolls back the saved row), friendly database-unavailable response (never false success), and redacted error logging.
- **Public SEO:** Unique `<title>` and meta descriptions per public page, Open Graph metadata, canonical URLs when `NEXT_PUBLIC_SITE_URL` is configured, dynamic `sitemap.xml` (published public routes only, never `/admin/*`), `robots.txt`, and `noindex` rules for admin/login routes.

### Feature 5 - Admin Authentication, Shell & Enquiry Management

Delivers secure single-owner access and complete enquiry/lead management:

- **CloudHike Auth deployment & allowlist guard:** Deploy CloudHike Auth via MCP (confirming managed storage vs project Postgres `auth` schema), implement `/admin/login` (email/password only, no public sign-up link, safe errors, password reset request/reset flow with safe redirect validation), `POST /api/auth/login` (rate-limited, `x-api-key`, sets `httpOnly`, `sameSite: "lax"`, `secure` in production cookie; never `localStorage`/`sessionStorage`), `POST /api/auth/logout`, `GET /api/auth/session`, shared CSRF/origin verification for cookie-authenticated mutations, server-side `admin_users` allowlist check (`is_active = true`) on every protected page and API handler, and controlled out-of-band owner bootstrap instructions.
- **Shared admin shell & `/admin` overview:** Responsive admin layout shell (navigation sidebar/mobile drawer, sign-out button, same light-and-purple design system) and operational overview displaying live Postgres counts (total, new, in-progress, closed/won enquiries, recent enquiries, enquiries by service when data exists, and honest empty states with zero fake charts).
- **Enquiries list (`/admin/enquiries` + `GET /api/admin/enquiries`):** Search (name, email, company, enquiry ID), filter (status, service, date range), sort (newest/oldest), pagination with enforced max page size, responsive table-to-card layout on small screens, and all 8 statuses (`new`, `reviewing`, `contacted`, `proposal_sent`, `in_progress`, `won`, `lost`, `archived`).
- **Enquiry detail (`/admin/enquiries/[id]` + `GET/PATCH /api/admin/enquiries/[id]`):** Displays read-only visitor submission (never mutates original description without an audit trail), status selector, separate private `admin_notes` editor, copy email button, `mailto:` link, archive action (`archived_at`), `audit_events` logging (zero secrets in metadata), and friendly loading/empty/error/success states.

### Feature 6 - Admin Content & Studio Settings Management

Delivers owner self-service content management without editing source code:

- **Projects management (`/admin/projects` + `GET/POST /api/admin/projects`, `GET/PATCH /api/admin/projects/[id]`):** Create/edit projects, validate unique slug, set category and honest `project_type` (`client`/`concept`/`internal`), validate HTTPS/relative URLs for cover and gallery images, manage technologies list, toggle featured and published status, set `display_order`, and record `audit_events`.
- **Services management (`/admin/services` + `GET /api/admin/services`, `GET/PATCH /api/admin/services/[id]`):** Edit service titles, unique slugs, short/full descriptions, structured `deliverables` list (no arbitrary raw HTML injection), visibility toggle, `display_order`, and record `audit_events`.
- **Studio settings (`/admin/settings` + `GET/PATCH /api/admin/settings`):** Edit singleton `site_settings` (`id = 1`) for display name, contact email, international WhatsApp number, validated HTTPS social URLs, default meta title and description, with `audit_events` logging. Secrets and environment variables are never exposed or editable here.

### Feature 7 - Production QA, Security Hardening & Launch

Delivers final quality, security, accessibility, responsiveness, and live deployment sign-off:

- End-to-end functional verification across every public and admin route, published/visible gates, DB outage recovery, and audit logging.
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

All persistent data lives in **CloudHike Postgres (Postgres 16)** (provisioned in Feature 2, project `tolulopebuilds`) using UUID primary keys, `TIMESTAMPTZ` timestamps, parameterised queries via Drizzle ORM, explicit column selection, constraints, indexes, and versioned migrations in `drizzle/migrations/`.

1. **`enquiries`** - `id`, `full_name`, `email` (normalised), `company`, `country`, `service`, `budget_range`, `project_description`, `timeline`, `referral_source`, `status` (CHECK in 8 allowed statuses, default `new`), `admin_notes` (private, never public), `created_at`, `updated_at`, `archived_at`. Indexed on `created_at`, `status`, `service`, `email`.
2. **`admin_users`** - `id`, `auth_user_id` (unique), `email` (unique), `display_name`, `role` (default `owner`), `is_active` (default `true`), `created_at`, `updated_at`. Never writable from public routes.
3. **`projects`** - `id`, `title`, `slug` (unique), `summary`, `description`, `category`, `project_type` (CHECK in `client`, `concept`, `internal`), `cover_image_url`, `gallery` (JSONB), `technologies` (JSONB), `is_featured`, `is_published`, `display_order`, `created_at`, `updated_at`. Indexed on `category` and `(is_published, is_featured, display_order)`.
4. **`services`** - `id`, `title`, `slug` (unique), `short_description`, `description`, `deliverables` (JSONB), `is_visible`, `display_order`, `created_at`, `updated_at`. Indexed on `(is_visible, display_order)`.
5. **`site_settings`** - Single-row table (`id = 1` CHECK constraint) storing non-secret studio display name, contact email, international WhatsApp number, social URLs (JSONB), default meta title, default meta description, and `updated_at`, with environment defaults as fallback.
6. **`audit_events`** - `id`, `admin_user_id` (FK -> `admin_users.id` ON DELETE RESTRICT), `entity_type`, `entity_id`, `action`, `metadata` (non-sensitive JSONB only), `created_at`. Indexed on `created_at`.

### Initial data policy (no mockup data)

- `services` holds only the **4 official studio service categories** defined in Section 1.3 of `TOLULOPEBUILDS_WEBSITE_GUIDE.md`.
- `projects` and `enquiries` start clean with zero mockup, dummy, or fake records. Public and admin pages render honest empty states until real records are created or submitted.

## 5. Tech - What stack are we using?

- **Framework:** Next.js `16.5.3` (App Router, Turbopack, `cacheComponents: true`, `partialPrefetching: true`, Server Components by default) with React `19.3.1` and TypeScript `5.9.3` (strict mode).
- **Package manager:** `pnpm` (`pnpm@12.8.1`).
- **UI & Styling:** Material UI (`@mui/material@9.6.0`, `@mui/material-nextjs@9.6.0`, `@emotion/*`), `lucide-react@1.96.0`, and Custom CSS / CSS Modules / centralised tokens (`theme/tokens.css`, `theme/theme.ts`). **Do not use Tailwind CSS.**
- **Database & ORM:** CloudHike Postgres 16 + `pg@8.23.1` (singleton `Pool` `max: 5` on `globalThis`, redacted `pool.on("error")`) + `drizzle-orm@0.45.4` + `drizzle-kit@0.31.11` with versioned migrations in `drizzle/migrations/`.
- **Authentication:** CloudHike Auth HTTP API (`x-api-key` header) proxied through Next.js server routes, storing session tokens exclusively in `httpOnly`, `sameSite: "lax"`, `secure` (in production) cookies.
- **Validation & Forms:** Zod for all server-side validation; React Hook Form optionally where complex forms benefit.
- **Forbidden providers/tools:** No Tailwind CSS, no Supabase, no Firebase, no Prisma, no Redis in v1, no custom password hashing or auth cryptography.
- **Folder layout:** Root `app/`, `components/` (`layout/`, `navigation/`, `sections/`, `forms/`, `ui/`, `admin/`), `lib/` (`config/`, `db/`, `auth/`, `validation/`, `security/`, `email/`, `utils/`), `theme/`, `drizzle/migrations/`, `public/images/`, and `blueprint/reference/`.

## 6. Monetize - How will this make money?

Service-business lead generation converting qualified visitors into scoped, paid website, custom software, and AI automation projects. No online checkout, fixed-price catalog, or subscriptions in v1.

- **Owner input needed before Feature 4 (`/contact`):** Confirm international-friendly approximate budget ranges and currency formatting for the optional budget field (do not assume every visitor uses naira).

## 7. UI/UX - How should this look and feel?

- **Light-first and premium** across both public site and admin dashboard (white/off-white backgrounds, deep charcoal/navy ink, restrained `#6554D9` purple accent, `Inter` typography, smooth `prefers-reduced-motion`-safe animations).
- **Compulsory design references:** Every page/interface matches reference images in `blueprint/reference/` (and active `prototypes/` where present).
- **Compulsory component reuse:** Every public and admin page composes from shared components in `components/`.
- **Approved tokens:** Centralised in `theme/tokens.css` & `theme/theme.ts` (`#17152B`, `#39364F`, `#6B687C`, `#FFFFFF`, `#F7F6FB`, `#E8E5F0`, `#6554D9`, `#5140C4`, `#BD7BFF`, `#F0EDFF`, `#067647` / `#16A36A`, `#B54708` / `#F59E0B`, `#B42318` / `#EF4444`).
- **Accessibility & states:** Target WCAG 2.2 AA; honest loading, empty, error, success, and disabled states everywhere.
- **Anti-patterns forbidden:** No generic AI gradients, neon glows, fake client logos/counts/testimonials, robot stock art, placeholder texts, or mockup data.

## 8. Deployment - Where and how will this ship?

- **Environments:** Local (`.env.local`, gitignored), Preview, and Production with isolated databases and variables.
- **Host:** Netlify or another approved Next.js-compatible host. Owner decision needed before Feature 7.
- **Build & start commands:** `pnpm build` / `pnpm start`.
- **Environment variables:** `DATABASE_URL`, `DIRECT_URL`, `AUTH_URL`, `AUTH_PUBLISHABLE_KEY`, `AUTH_SECRET_KEY`, `NEXT_PUBLIC_SITE_URL`, `ADMIN_CONTACT_EMAIL`, `WHATSAPP_NUMBER` (optional future: email provider keys, CloudHike Storage `S3_*`).
- **CloudHike availability note:** Free Postgres runs on a shared server (30 direct / 200 pooled connections, 30s timeout, 500 MB / 128 MB RAM) and may sleep when idle; Auth using the project DB returns `503` while asleep. Confirm Free vs Pro/always-on before launch. Never add fake keep-alive pings.

## 9. Usage model and constraints

- **Operation:** Internet-facing public marketing website + private single-owner admin dashboard.
- **Trust boundaries:** Public untrusted input enters `POST /api/contact` and `POST /api/auth/login` (strict Zod validation, body size limit, honeypot, rate limiting, redacted errors). Admin reads/writes require server-side CloudHike Auth session validation + active `admin_users` allowlist check + CSRF/origin checks on every handler. Secrets stay strictly server-only.
- **Owner inputs needed before corresponding features:**
  1. Real homepage photographs in `public/images/` (optional upgrade over shipped palette-matched vector art) and any additional page reference images in `blueprint/reference/`.
  2. International budget ranges and currency formatting for `/contact` (Feature 4).
  3. Real studio contact email, optional WhatsApp number, social links, custom domain, hosting platform, and CloudHike production plan (Features 4 to 7).
  4. Optional email notification provider and verified sending domain.
  5. Legal review and sign-off on complete production `/privacy` and `/terms` wording before launch.
  6. Note: Open non-blocking P3 finding `F-08` (fractional positive `limit` in `lib/db/queries/public.ts:146`) remains tracked in `blueprint/context/findings.md` and can be cleaned up during Feature 4 or via `/fix`.
