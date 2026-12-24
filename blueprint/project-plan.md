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

The homepage must speak broadly across recognisable customer groups rather than locking into one industry:

- **Small and medium-sized businesses** needing a professional website, redesign, or better business processes.
- **Private schools and education providers** needing websites, portals, or practical digital tools.
- **NGOs and foundations** needing a credible online presence, programme pages, forms, or internal tools.
- **Startups, founders, consultants, and international businesses** needing websites, MVPs, mobile apps, or practical AI workflows.

### Private admin user (single owner in v1)

- The founder/owner of Tolulopebuilds managing incoming enquiries and maintaining public studio content.
- Not a public customer portal, not multi-tenant, and no public user registration.

## 3. Features - What does the MVP need?

### Public routes (Next.js App Router)

Every public page uses `blueprint/reference/` design images, shared reusable components, complete production copy, and live CloudHike Postgres queries (with honest empty states when zero records exist).

- `/` - **Home**: 10-section story (light header, hero with product/interface visual, capability strip without fake client logos, 4 core service groups, 4 audience cards, up to 3 featured published projects from Postgres with honest labels or an honest empty state, grounded "Why work with Tolulopebuilds", 4-step process Discover/Plan/Build/Launch & Support, CTA band, dynamic footer).
- `/services` - **Services**: overview of the 4 core service categories (Business Websites, Website and Business Automation, AI Solutions, Web and Mobile Application Development), deliverables, use cases, "Not sure what you need?" prompt, and contact CTA. No fixed prices in v1.
- `/services/[slug]` - **Service detail**: reusable data-driven page backed by live Postgres `services` and related published `projects`, with outcome-led summary, problems solved, deliverables, audience fit, delivery process, optional useful FAQs, and CTA.
- `/solutions` - **Solutions**: dedicated sections for SMBs, Schools & Education, NGOs & Foundations, and Startups/Founders/Consultants with real problems, practical examples, benefits, service links, and CTAs.
- `/work` - **Our Work**: filterable/categorised showcase (Websites, Web applications, Mobile applications, AI and automation) backed by live published Postgres `projects` with honest project-type badges (`Client project`, `Concept project`, or `Internal project`) and an honest empty state when no projects are published (zero mockup projects).
- `/work/[slug]` - **Project detail**: type badge, overview, problem/opportunity, approach, deliverables, screenshots, technologies, supported outcomes only (never fabricated), and CTA.
- `/about` - **About**: complete production copy explaining studio positioning, founder-led approach, practical philosophy, and how projects are handled (no fabricated history, team size, or awards).
- `/contact` - **Contact / Start a Project**: primary conversion form (Full name*, Work email*, Company/organisation, Country*, Service needed*, Approximate budget, Project description*, Desired timeline, Referral source) with client + server Zod validation, honeypot, server-side rate limiting, double-submit prevention, Postgres persistence first, optional non-blocking notification hook, optional WhatsApp link only when configured, and honest success/error states.
- `/privacy` and `/terms` - Complete production privacy policy and website terms explaining actual submitted enquiry handling and site terms without inventing legal guarantees (owner legal review before launch).

### Private admin routes

- `/admin/login` - Private email/password sign-in (no public sign-up link), safe error messages, and documented CloudHike password reset flow.
- `/admin` - Dashboard overview: total, new, in-progress, and closed/won enquiry counts, recent enquiries, enquiries by service when data exists, and honest empty states (no fake charts or seed metrics).
- `/admin/enquiries` - Search (name, email, company, ID), filter (status, service, date range), sort (newest/oldest), pagination with enforced max page size, and responsive table-to-card layout on small screens. Statuses: `new`, `reviewing`, `contacted`, `proposal_sent`, `in_progress`, `won`, `lost`, `archived`.
- `/admin/enquiries/[id]` - Read-only original visitor submission (never mutated without an audit trail), status selector, separate private internal notes, copy email, `mailto:` link, archive action, and audit trail.
- `/admin/projects` - Create/edit projects (title, slug, category, `client`/`concept`/`internal` type, summary, long description, cover/gallery URLs, technologies, featured toggle, publish/unpublish, display order).
- `/admin/services` - Edit service titles, slugs, descriptions, structured deliverables, visibility toggle, and display order (no arbitrary raw HTML injection).
- `/admin/settings` - Manage non-secret studio settings (display name, contact email, international WhatsApp number, social URLs, default meta title/description). Secrets and env vars are never editable here.

### API routes (server-enforced)

- Public: `POST /api/contact` (validated, honeypot, rate-limited), `POST /api/auth/login` (rate-limited, sets HTTP-only cookie), `POST /api/auth/logout`, `GET /api/auth/session`.
- Admin (every handler independently validates CloudHike Auth session + active `admin_users` allowlist + origin/CSRF checks): `GET /api/admin/enquiries`, `GET/PATCH /api/admin/enquiries/[id]`, `GET/POST /api/admin/projects`, `PATCH /api/admin/projects/[id]`, `GET /api/admin/services`, `PATCH /api/admin/services/[id]`, `GET/PATCH /api/admin/settings`.

### Explicit v1 non-goals (excluded unless owner approves)

- Customer registration, customer portals, or public user profiles.
- Online payments or subscription billing.
- Complex CRM pipelines or multi-tenant organisations.
- Public AI chatbot or live chat widget.
- Blog/CMS with rich text editor or newsletter platform.
- Public visitor file uploads (defer until storage, type, size, and access policies are defined).
- Complex role/permission hierarchies, mobile apps, or automated proposal generation.

## 4. Data - What are we storing?

All persistent data lives in **CloudHike Postgres (Postgres 16)** using UUID primary keys, `TIMESTAMPTZ` timestamps, parameterised queries via Drizzle ORM, explicit column selection, constraints, indexes, and versioned migrations in `drizzle/migrations/`.

### Tables

1. **`enquiries`** - `id`, `full_name`, `email` (normalised), `company`, `country`, `service`, `budget_range`, `project_description`, `timeline`, `referral_source`, `status` (constrained to allowed statuses, default `new`), `admin_notes` (private, never exposed publicly), `created_at`, `updated_at`, `archived_at`. Indexed on `created_at`, `status`, `service`, `email`.
2. **`admin_users`** - `id`, `auth_user_id` (unique, matches CloudHike Auth user ID), `email` (unique), `display_name`, `role` (default `owner`), `is_active` (default `true`), `created_at`, `updated_at`. Application-level admin allowlist; never writable from public routes; first owner bootstrapped via CloudHike Auth + controlled SQL/migration.
3. **`projects`** - `id`, `title`, `slug` (unique), `summary`, `description`, `category`, `project_type` (`client` | `concept` | `internal`), `cover_image_url`, `gallery` (JSONB), `technologies` (`TEXT[]` or JSONB), `is_featured`, `is_published`, `display_order`, `created_at`, `updated_at`.
4. **`services`** - `id`, `title`, `slug` (unique), `short_description`, `description`, `deliverables` (JSONB), `is_visible`, `display_order`, `created_at`, `updated_at`.
5. **`site_settings`** - Single-row table storing non-secret studio display name, contact email, international WhatsApp number, social URLs (JSONB), default meta title, default meta description, and `updated_at`, with environment defaults as fallback.
6. **`audit_events`** - `id`, `admin_user_id`, `entity_type`, `entity_id`, `action`, `metadata` (non-sensitive JSONB only; never passwords, tokens, cookies, or secrets), `created_at`.

### Initial data policy (no mockup data)

- Only the **4 real official studio service categories** defined in Section 1.3 of `TOLULOPEBUILDS_WEBSITE_GUIDE.md` represent genuine studio offerings.
- `projects` and `enquiries` start clean with zero mockup, dummy, or fake records. Public and admin pages render honest empty states until real records are created or submitted.

### Data access rules

- Public visitors can only `POST` validated enquiries and read published projects, visible services, and public studio settings.
- Public visitors can never list, search, read, update, or delete enquiries or read `admin_notes`.
- All admin reads and writes verify both a live CloudHike Auth session and an active `admin_users` row on the server.

## 5. Tech - What stack are we using?

### Confirmed stack

- **Framework:** Next.js `16.5.3` (App Router, Turbopack, Server Components by default) with React `19.3.1` and TypeScript `5.9.3` (strict mode).
- **Package manager:** `pnpm` (`pnpm@12.8.1`).
- **UI & Styling:** Material UI (MUI) for accessible interface primitives + Custom CSS / CSS Modules / centralised CSS theme tokens (`theme/tokens.css`, `theme/theme.ts`). **Do not use Tailwind CSS** (remove the scaffolded Tailwind v4 packages and config in Feature 1).
- **Database & ORM:** CloudHike Postgres + `pg` (shared singleton `Pool` with `max: 5`, reused across dev hot reloads) + Drizzle ORM with migrations.
- **Authentication:** CloudHike Auth HTTP API (`x-api-key` header; `POST /sign-in/email`, `GET /get-session`, `POST /sign-out`, `POST /request-password-reset`, `POST /reset-password`) proxied through Next.js server routes, storing the session token exclusively in an `httpOnly`, `sameSite: "lax"` (or stricter), `secure` (in production) cookie. Never store tokens in `localStorage`, `sessionStorage`, or JS-readable cookies.
- **Validation & Forms:** Zod for all server-side validation; React Hook Form optionally where complex forms benefit.
- **Forbidden providers/tools:** No Tailwind CSS, no Supabase, no Firebase, no Prisma, no Redis in v1, no custom password hashing or auth cryptography.
- **Folder layout:** Adapt cleanly to the existing root `app/` scaffold (`app/`, `components/` split into `layout`, `navigation`, `sections`, `forms`, `ui`, `admin`, `lib/`, `theme/`, `drizzle/`, `public/images/`, and `blueprint/reference/` for design reference images).

### Key technical notes from CloudHike docs

- CloudHike Auth supports storing users and sessions either in CloudHike managed storage or in the project Postgres `auth` schema (toggleable in the Auth dashboard). Confirm which mode is active before launch because Free Postgres sleep behaviour affects Auth if Auth relies on the project database.
- CloudHike Free Postgres runs on a shared server (max 30 connections, 30s statement timeout, 500 MB / 128 MB RAM) and may stop after idle periods; Pro runs in a dedicated container.
- Never build fake keep-alive pings or cron jobs to bypass plan sleep limits; display a clear temporary-unavailable message if Postgres is unreachable and never falsely report contact-form success.

## 6. Monetize - How will this make money?

Service-business lead generation: converting qualified visitors into scoped, paid website, custom software, and AI automation projects.

- No online checkout, fixed-price catalog, or subscriptions in v1.
- Pricing is discussed after reviewing project scope via the `/contact` enquiry workflow.
- **Owner input needed before Feature 6:** Confirm international-friendly approximate budget ranges and currency display for the optional budget field on `/contact` (do not assume every visitor uses naira).

## 7. UI/UX - How should this look and feel?

### Approved visual direction (finalised, do not re-ask)

- **Light-first and premium** (never dark-first): white and soft off-white backgrounds, deep charcoal/navy typography, purple primary accent used with restraint.
- **Quality bar:** Stripe-level clarity, Linear-level visual discipline, Framer-level presentation quality (reference sites to study for craft, not copy: `linear.app`, `stripe.com`, `framer.com`, `webflow.com`, `land-book.com`).
- **Compulsory design references:** Store reference images in `blueprint/reference/`. Every page and interface must match its corresponding reference image(s). If a reference image is missing, stop and request it before building UI.
- **Compulsory component reuse:** Every public and admin page must compose from the shared reusable component library (`components/`) rather than building page-specific duplicate primitives.
- **Same design system** across both the public site and the private admin dashboard (admin uses a more functional application layout).
- **Anti-patterns forbidden:** No generic AI gradients, neon colours, glowing blobs, random floating cards, robot/AI-brain stock art, fake client logos, placeholder text, or mockup data.

### Approved colour tokens (centralised in `theme/tokens.css` & `theme/theme.ts`)

- `--color-ink: #17152B` (main headings, high-emphasis text)
- `--color-ink-soft: #39364F` (secondary headings, body emphasis)
- `--color-muted: #6B687C` (supporting text)
- `--color-paper: #FFFFFF` (main page background)
- `--color-surface: #F7F6FB` (soft section/card surface)
- `--color-border: #E8E5F0` (borders and dividers)
- `--color-primary: #6554D9` (primary purple accent)
- `--color-primary-hover: #5140C4` (hover/active purple)
- `--color-primary-soft: #F0EDFF` (soft purple highlight/surface)
- `--color-success: #067647`, `--color-warning: #B54708`, `--color-danger: #B42318`

### Typography, layout, motion, and accessibility

- **Font:** `Inter` or `Manrope` via `next/font` (clean sans-serif, restrained display weights; desktop Display 56 to 64px, H1 48 to 56px, H2 36 to 44px, H3 24 to 30px, Body 16px/1.6; responsive mobile scale).
- **Layout:** 4px spacing scale; container max-width 1200 to 1280px (32px desktop, 24px tablet, 16 to 20px mobile padding); section spacing 88 to 120px desktop, 64 to 88px tablet, 48 to 64px mobile; cards 1px `--color-border`, 12 to 18px radius; minimum ~44px touch targets.
- **Visual review gate (Section 23):** Build the homepage (`/`) first, run and visually inspect it across 360px, 390px, 768px, 1024px, and 1440px, and get owner approval before building the remaining public pages.
- **Accessibility & states:** Target WCAG 2.2 AA (semantic HTML, visible focus, proper labels, contrast, status text beyond colour alone, `prefers-reduced-motion`). Every data-driven view must handle loading, empty, error, success, and disabled states honestly.

### SEO & performance

- Unique title/meta description per public page (initial home title: `Tolulopebuilds | Websites, Software & AI Solutions`), Open Graph tags, canonical URLs once the domain is configured, `sitemap.xml`, `robots.txt`.
- `noindex` on `/admin` and `/admin/login`; exclude admin URLs from `sitemap.xml`.
- Public assets in `public/images/` initially (CloudHike Storage optional later when admin media uploads are needed).

## 8. Deployment - Where and how will this ship?

- **Environments:** Local development (`.env.local`, gitignored), Preview deployment, and Production deployment with isolated databases/env vars so preview never touches production data.
- **Host:** Netlify or another approved Next.js-compatible host after verifying current runtime compatibility and plan terms. Owner decision needed before Feature 10 on final hosting platform and custom domain.
- **Build & start commands:** `pnpm build` / `pnpm start` (or host Next.js adapter).
- **Required environment variables:**
  - Server-only secrets: `DATABASE_URL`, `AUTH_SECRET_KEY`, `ADMIN_CONTACT_EMAIL`, `WHATSAPP_NUMBER` (keep server-side unless deliberately exposed as public config).
  - Documented browser-safe (still proxied via server routes): `AUTH_URL`, `AUTH_PUBLISHABLE_KEY`.
  - Public: `NEXT_PUBLIC_SITE_URL`.
  - Optional future: email provider credentials (only after selecting a verified sending domain/provider) and CloudHike Storage (`S3_*`) if admin uploads are added later.
- **Production readiness gates:** Verified migrations applied, owner `admin_users` row bootstrapped, HTTPS + security headers enabled, Auth allowed return URLs configured, CloudHike plan availability/sleep behaviour confirmed (decide Free vs Pro/always-on before launch), backup/restore tested, and live end-to-end contact submission + admin sign-in verified.

## 9. Usage model and constraints

- **Operation:** Internet-facing public marketing website + private single-owner admin dashboard.
- **Trust boundaries:**
  - Untrusted public input enters through `POST /api/contact` and `POST /api/auth/login` -> requires strict Zod validation, body size limits, honeypot, server-side rate limiting, and safe redacted error handling.
  - Admin mutations and private lead data (`enquiries`, `admin_notes`, `admin_users`, `audit_events`) -> require server-side CloudHike Auth session validation + active `admin_users` allowlist check + CSRF/origin verification on every route handler (never rely on middleware or client flags alone).
  - Secrets (`DATABASE_URL`, `AUTH_SECRET_KEY`) must never appear in Git, client bundles, browser storage, or logs.
- **Owner inputs needed before corresponding features:**
  1. Design reference images placed in `blueprint/reference/` prior to building each page/interface.
  2. CloudHike Postgres and Auth credentials in local `.env.local` (never pasted in chat) prior to Features 2 and 7.
  3. Approved international budget ranges and currency formatting for `/contact` prior to Feature 6.
  4. Real studio contact email, optional WhatsApp number, social links (if any), and custom domain.
  5. Final hosting platform (Netlify vs alternative) and CloudHike production plan (Free vs Pro/always-on) prior to Feature 10.
  6. Optional email notification provider and verified sending domain (secondary to Postgres persistence).
  7. Legal review and sign-off on complete production `/privacy` and `/terms` wording before launch.
