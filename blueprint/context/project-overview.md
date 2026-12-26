# Tolulopebuilds - Project Overview

<!-- blueprint:source-hash 4b78d1c2fce001a92da86807b573dbfa71a2e22ed0dd38fab06cf74ae7fd8162 -->

> Founder-led, AI-forward digital solutions studio connecting a fast public marketing and scoped AI discovery website with a private single-owner admin and Gemini-powered business prospecting dashboard.

**Requirements source:** TOLULOPEBUILDS_WEBSITE_GUIDE.md

## Problem

Tolulopebuilds needs to convert qualified inbound enquiries and drive proactive outbound client acquisition without looking like a personal portfolio, generic dark-mode AI hype page, or fixed-price template shop. It pairs a clear, high-craft public site (prominent practical AI, domain-accurate imagery, living scroll motion, and a scoped Gemini Solution Finder) with a private owner dashboard for managing enquiries, portfolio projects (with image uploads), studio contact settings, and location-based business outreach.

## Users

- **Public visitors (unauthenticated prospective clients):** SMBs, private schools and education providers, NGOs and foundations, startups, founders, consultants, and international businesses seeking websites, workflow automation, practical AI solutions, or custom web/mobile applications.
- **Studio owner (authenticated allowlisted admin):** Single private founder managing inbound enquiries, outbound local/regional prospects, published projects, and public studio contact/social settings. No public registration, customer portal, or multi-tenancy.

## Usage model

- **Public architecture boundary:** Core service definitions remain static TypeScript config (`lib/config/services.ts`). Public studio contact/social settings (`site_settings`) use Next.js 16 cached server reads (`"use cache"` + `cacheTag("site-settings")`), revalidated on `/admin/settings` save, with automatic fallback to environment/static defaults so marketing pages stay fast and resilient even if Postgres is unreachable.
- **Dynamic database boundary:** Uncached Postgres reads/writes serve Enquiries, Published Projects, `site_settings` admin mutations, Admin Auth/Audit, and Admin Prospects.
- **Public trust boundaries:** `POST /api/contact` and `POST /api/ai/solution-finder` enforce body size caps (`lib/security/body.ts`), Zod validation, honeypots, sliding-window IP rate limits, prompt-injection containment (strict structured JSON output, no tool or DB write access from public AI calls), and redacted error responses.
- **Admin trust boundaries:** Every `/admin/*` page and `/api/admin/*` route independently verifies a server-side Supabase Auth HTTP-only session cookie plus an active `admin_users` (`is_active = true`) row, checks `assertSameOrigin` CSRF protection on mutations, guards prospect website URL checks against SSRF (blocking private/loopback IPs with short timeouts), validates Storage image uploads by MIME type and size, and logs non-sensitive `audit_events`.
- **Outreach & honesty constraints:** All WhatsApp and email outreach in `/admin/prospects` is human-reviewed one-by-one (no bulk spam bots). Never fabricate clients, testimonials, logos, reviews, metrics, or fake enquiries/prospects; Tolulopebuilds' own AI tools appear honestly as `Internal project` entries.
- **Explicit non-goals:** Open-ended general-purpose public AI chat widget, automated bulk WhatsApp/email blasting bots, public customer registration or portals, multi-tenant SaaS accounts, online payments or fixed-price checkout, money/budget fields on `/contact`, blog/CMS rich-text editor, newsletter platform, and public visitor file uploads.

## Features

In `build-plan.md` order (14 items total; v1 items `1` to `7` shipped on `main`, Milestones 5 to 6 ahead):

1. **Design System, Reusable Components & Layout Shell** *(done)* - Removed Tailwind CSS; configured MUI, `Inter`, and centralised light-and-purple tokens; built shared UI, form, layout, and navigation primitives.
2. **CloudHike Postgres & Drizzle Data Layer** *(done)* - Configured singleton `pg` pool (`max: 5`), Drizzle ORM, initial 6-table schema migration, and redacted outage classification.
3. **Homepage & Visual Review Gate** *(done)* - Built the 10-section light-first homepage (`/`).
4. **Public Marketing Pages, Contact API & SEO** *(done)* - Built `/services`, `/services/[slug]`, `/solutions`, `/work`, `/work/[slug]`, `/about`, `/privacy`, `/terms`, `/contact` (no money/budget field), branded 404, validated/rate-limited `POST /api/contact`, `robots.txt`, `sitemap.xml`, and `noindex` admin layout.
4a. **Public Site Visual Upgrade, Motion, Static-First Architecture, Mobile Fixes & SEO** *(done)* - Fixed mobile drawer and `/contact` ergonomics, made services static-first, added `motion` primitives, brand icons, OG/Twitter cards, and JSON-LD structured data.
5. **Admin Authentication, Shell & Enquiry Management** *(done)* - Built admin login/reset, HTTP-only cookie auth, CSRF/origin checks, `admin_users` allowlist, `AdminShell`, `/admin` overview, `/admin/enquiries`, and `/admin/enquiries/[id]` with private notes and audit trail.
6. **Admin Projects Management** *(done)* - Built `/admin/projects` and `/api/admin/projects*` CRUD, slug/URL validation, `client`/`concept`/`internal` badges, featured/published toggles, and audit logging.
7. **Production QA, Security Hardening & Launch** *(done locally)* - Added HTTP security headers (`CSP`, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, conditional `HSTS`, `Cache-Control: no-store`), ran auth/CSRF/outage/bundle QA, and wrote launch/backup runbook (external deploy deferred to Feature 13).
8. **Supabase Migration (Postgres, SSR Auth & Storage) + Codebase Hardening** *(next)* - Bump `pnpm` to `12.10.0+` (`GHSA-jg5c-8mvg-5wph`), close `F-01` to `F-03`, migrate Postgres/Drizzle and Auth (`@supabase/ssr` + `admin_users`) from CloudHike to Supabase, and add Supabase Storage (`project-media`) uploads in `/admin/projects`.
9. **Admin Studio Settings (`/admin/settings`) & Optional Resend Email Notifications** - Manage contact email, WhatsApp, social links, and default metadata in `site_settings` with `cacheTag("site-settings")` revalidation and env fallback, plus optional Resend alerts and approved outreach email delivery.
10. **Public Navigation (`Home` + `AI Solutions`), Domain-Obvious Imagery & Full-Site Scroll Choreography** - Update top nav (`Home`, `AI Solutions`, `Services`, `Solutions`, `Our Work`, `About`, `Contact`), swap generic office photos for unmistakable sector/service visuals, add the "Practical AI for Everyday Operations" spotlight on `/`, and bring scroll-linked motion to all public pages except `/privacy` and `/terms`.
11. **Public Gemini "AI Solution Finder" & 1-Click `/contact` Scope Handoff** - Ship rate-limited, structured-output `POST /api/ai/solution-finder` (`gemini-2.5-flash`) and interactive `AiSolutionFinder` on `/` and `/services/ai-solutions` that pre-fills `/contact`.
12. **Admin Gemini Business Prospecting & Personalized Outreach Studio (`/admin/prospects`)** *(headline outbound AI engine)* - Add `prospects` table, Maps-grounded ("Near me" or location + sector) discovery with required Maps links, SSRF-safe website gap diagnosis, Search Grounding, personalized WhatsApp/Email draft generation, `wa.me`/`Copy`/`mailto:`/Resend actions, and 1-click conversion to `enquiries`.
13. **Internal AI Case Study, End-to-End v2 QA & Netlify Production Cutover** - Run full functional, security/bundle, WCAG 2.2 AA, and 360px to 1440px QA; configure isolated Netlify, Supabase, Gemini, and optional Resend production env vars; deploy live HTTPS; publish Tolulopebuilds' first `Internal project` AI case study on `/work`; verify live inbound and outbound flows.

## Data model

Persistent data lives in **Supabase Postgres 16** via Drizzle ORM (`drizzle/migrations/`) and a singleton `pg.Pool` (`max: 5`), plus **Supabase Storage** for uploaded portfolio imagery.

### `enquiries`

- `id` (UUID PK), `full_name` (TEXT), `email` (TEXT, normalised, indexed), `company` (TEXT nullable), `country` (TEXT), `service` (TEXT, indexed), `budget_range` (TEXT nullable, unused on public form), `project_description` (TEXT, immutable), `timeline` (TEXT nullable), `referral_source` (TEXT nullable)
- `status` (TEXT, CHECK in 8 statuses, default `new`, indexed), `admin_notes` (TEXT nullable, private/never public), `created_at` (TIMESTAMPTZ, indexed), `updated_at` (TIMESTAMPTZ), `archived_at` (TIMESTAMPTZ nullable)

### `admin_users`

- `id` (UUID PK), `auth_user_id` (TEXT unique, matching Supabase Auth user UUID), `email` (TEXT unique), `display_name` (TEXT nullable), `role` (TEXT, default `owner`), `is_active` (BOOLEAN, default `true`), `created_at` / `updated_at` (TIMESTAMPTZ)

### `projects`

- `id` (UUID PK), `title` (TEXT), `slug` (TEXT unique), `summary` (TEXT), `description` (TEXT nullable), `category` (TEXT, indexed), `project_type` (TEXT, CHECK: `client` | `concept` | `internal`)
- `cover_image_url` (TEXT nullable), `gallery` (JSONB `string[]`), `technologies` (JSONB `string[]`), `is_featured` / `is_published` (BOOLEAN), `display_order` (INTEGER), `created_at` / `updated_at` (TIMESTAMPTZ)
- Composite index `(is_published, is_featured, display_order)`

### `site_settings`

- `id` (INTEGER PK, singleton `id = 1`), `studio_name` (TEXT), `contact_email` (TEXT nullable), `whatsapp_number` (TEXT nullable), `social_links` (JSONB), `default_meta_title` (TEXT nullable), `default_meta_description` (TEXT nullable), `updated_at` (TIMESTAMPTZ)
- Read publicly via `cacheTag("site-settings")` with env/static fallback; mutated only through `/api/admin/settings`.

### `prospects` *(added in Feature 12)*

- `id` (UUID PK), `business_name` (TEXT), `category` (TEXT, indexed), `location_query` (TEXT), `address` (TEXT nullable), `maps_url` (TEXT nullable, indexed for dedupe), `website_url` (TEXT nullable), `normalized_domain` (TEXT nullable, indexed for dedupe), `phone` (TEXT nullable), `email` (TEXT nullable)
- `has_website` (BOOLEAN), `website_signals` (JSONB), `opportunity_summary` (TEXT nullable), `recommended_service` (TEXT nullable), `fit_score` (INTEGER 0-100)
- `status` (TEXT, CHECK: `discovered` | `draft_ready` | `contacted` | `replied` | `converted` | `skipped`, indexed), `whatsapp_draft` (TEXT nullable), `email_subject_draft` (TEXT nullable), `email_body_draft` (TEXT nullable), `admin_notes` (TEXT nullable)
- `last_contacted_at` (TIMESTAMPTZ nullable), `last_contact_channel` (TEXT nullable), `converted_enquiry_id` (UUID nullable FK -> `enquiries.id` ON DELETE SET NULL), `created_at` (TIMESTAMPTZ, indexed) / `updated_at` (TIMESTAMPTZ)

### `audit_events`

- `id` (UUID PK), `admin_user_id` (UUID FK -> `admin_users.id` ON DELETE RESTRICT), `entity_type` (`enquiry` | `project` | `site_settings` | `prospect`), `entity_id` (UUID), `action` (TEXT), `metadata` (JSONB, non-sensitive only), `created_at` (TIMESTAMPTZ, indexed)

### Storage & external data rules

- **Supabase Storage (`project-media`):** Public-read bucket for admin-uploaded project images (`image/jpeg`, `image/png`, `image/webp`, `image/avif`, max 5 MB, server-validated with safe generated keys).
- **Google Maps Grounding compliance:** Live discovery results in `/admin/prospects` always display unmodified Maps attributions and clickable Google Maps links; raw Maps payloads are never bulk-exported or scraped. Only owner-selected leads are saved to `prospects`.
- **Legacy retention:** `services` table stays intact without destructive drops while public services remain static in `lib/config/services.ts`.

## Tech stack

- **Next.js `16.5.3` (App Router, Turbopack, `cacheComponents: true`, `partialPrefetching: true`)** - Server Components by default, static/cached public routes, Route Handlers for APIs.
- **React `19.3.1` & TypeScript `5.9.3` (strict)** - functional components and strict server/client boundaries.
- **pnpm (`12.10.0+` target in Feature 8)** - package manager (`esbuild: true` in `pnpm-workspace.yaml` for Netlify compatibility).
- **Material UI (`@mui/material@9.6.0`, `@mui/material-nextjs@9.6.0`, `@emotion/*`) + `lucide-react` + `motion` (`motion/react`) + Custom CSS / CSS Modules** - centralised tokens in `theme/tokens.css` and `theme/theme.ts`. **No Tailwind CSS.**
- **Supabase Postgres 16 + `pg` (`max: 5` singleton pool) + Drizzle ORM / Drizzle Kit** - persistent database and migrations (`drizzle/migrations/`).
- **Supabase Auth (`@supabase/supabase-js`, `@supabase/ssr`) & Supabase Storage** - HTTP-only cookie owner sessions with `admin_users` allowlist and `project-media` image uploads (replaces CloudHike in Feature 8).
- **Google Gen AI SDK (`@google/genai`, `gemini-2.5-flash`)** - server-only structured output for public AI Solution Finder; Google Maps Grounding + Google Search Grounding for `/admin/prospects`.
- **Resend (optional)** - server-side email alerts on `/contact` and approved 1-click outreach sends in `/admin/prospects` (graceful manual fallback when unset).
- **Zod (`zod@4.6.7`)** - server-side validation for untrusted input and structured AI outputs.

## Monetization

Dual-engine service-business lead generation converting both inbound visitors (service pages, AI Solution Finder, `/contact`) and outbound prospects (`/admin/prospects` founder-led WhatsApp/email outreach) into scoped paid engagements. No online checkout, fixed-price catalog, subscriptions, or `/contact` money fields.

## UI/UX

Light-first, editorial studio visual system (`#FFFFFF` / `#F7F6FB` surfaces, `#17152B` ink, restrained `#6554D9` purple accent, `Inter` font) with scroll-linked choreography across all public pages **except `/privacy` and `/terms`** (`prefers-reduced-motion` compliant), domain-obvious audience and service imagery in `public/images/`, WCAG 2.2 AA accessibility (including drawer `Tab`/`Shift+Tab` focus trapping), and shared component reuse.

- **Public top nav:** `Home`, `AI Solutions`, `Services`, `Solutions`, `Our Work`, `About`, `Contact` + `Start a Project` button.
- **Public routes:** `/`, `/services`, `/services/[slug]`, `/solutions`, `/work`, `/work/[slug]`, `/about`, `/contact`, `/privacy`, `/terms`.
- **Admin routes (`noindex`):** `/admin/login`, `/admin/reset-password`, `/admin`, `/admin/enquiries`, `/admin/enquiries/[id]`, `/admin/projects`, `/admin/settings`, `/admin/prospects`.

## Deployment

- **Host:** **Netlify** (isolated Local, Deploy Preview, and Production environments).
- **Commands:** `pnpm build` / `pnpm start` (plus `db:generate`, `db:migrate`, `db:bootstrap:admin`).
- **Env vars by name:** `DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_SUPABASE_URL` (or `SUPABASE_URL`), `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or `SUPABASE_ANON_KEY`), `SUPABASE_SERVICE_ROLE_KEY` (server-only), `GEMINI_API_KEY` (server-only), `RESEND_API_KEY` (optional, server-only), `RESEND_FROM_EMAIL` (optional), `NEXT_PUBLIC_SITE_URL`, `ADMIN_CONTACT_EMAIL`, `WHATSAPP_NUMBER`, `SOCIAL_LINKEDIN_URL`, `SOCIAL_X_URL`, `SOCIAL_GITHUB_URL`, `SOCIAL_INSTAGRAM_URL`.
- **Supabase Free-tier note:** Projects pause after 7 days of zero database activity. Static services and cached `site_settings` fallbacks keep marketing routes up, while dynamic endpoints return friendly `503` responses if Postgres is unreachable.

## Open questions

- **Intentional plan/decision overrides vs older `TOLULOPEBUILDS_WEBSITE_GUIDE.md`:** The approved plans migrate CloudHike to Supabase, add `Home` and `AI Solutions` to top nav, activate cached `/admin/settings` (`site_settings`) while keeping `services` static, add the scoped 1-step public `AiSolutionFinder` (still excluding open-ended free-chat bots), omit budget/money fields from `/contact`, and forbid mockup/demo seed fixtures. Sync `TOLULOPEBUILDS_WEBSITE_GUIDE.md` later if desired.
- `> TODO` **Feature 8 inputs:** Supabase project credentials (`DATABASE_URL`, `DIRECT_URL`, URL/publishable/service-role keys) and `project-media` bucket provisioning.
- `> TODO` **Features 11-12 inputs:** Server-only `GEMINI_API_KEY` for AI Solution Finder and `/admin/prospects`.
- `> TODO` **Features 9 & 12 optional inputs:** `RESEND_API_KEY` and `RESEND_FROM_EMAIL` with a verified sending domain (manual `Copy`/`mailto:`/`wa.me` fallback remains active until set).
- `> TODO` **Feature 13 inputs:** Production custom domain (`NEXT_PUBLIC_SITE_URL`), isolated Netlify Production and Deploy Preview env vars, and Supabase Auth allowed redirect URLs.
