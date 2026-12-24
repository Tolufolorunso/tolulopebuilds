# Tolulopebuilds - Project Overview

<!-- blueprint:source-hash acc9360b4c366bafc3d09ee996bfdd86883b958a0a29c7d6f8e0a20f70aa1c24 -->

> Founder-led digital solutions studio website and private single-owner admin dashboard built to generate qualified project enquiries and manage studio content.

**Requirements source:** TOLULOPEBUILDS_WEBSITE_GUIDE.md

## Problem

Tolulopebuilds needs a credible business website rather than a personal developer portfolio, generic AI landing page, or software marketplace. It connects a public marketing experience that explains studio services and captures qualified project enquiries with a private admin dashboard where the owner tracks leads and manages published services, projects, and non-secret studio settings without editing source code.

## Users

- **Public visitors (unauthenticated)** - prospective clients across small and medium-sized businesses, private schools and education providers, NGOs and foundations, and startups, founders, consultants, and international businesses. Need plain-language service explanations, honest capability proof, and a straightforward enquiry workflow.
- **Studio owner (authenticated allowlisted admin)** - single private owner in v1. Needs secure sign-in to inspect incoming enquiries, update statuses, store private internal notes, and manage services, projects, and studio settings. No public registration, customer portal, or multi-tenant access.

## Usage model

- **Operation:** Internet-facing public marketing website plus a private single-owner admin dashboard.
- **Trust boundaries:** Public untrusted input enters through enquiry submission and admin login endpoints and requires server-side validation, size limits, honeypot protection, server-side rate limiting, and redacted errors. Admin reads and mutations require server-side CloudHike Auth session validation, an active `admin_users` allowlist record, and origin/CSRF checks on every handler (never middleware or client flags alone).
- **Secrets and data exposure:** Database and Auth secrets stay strictly server-only and out of Git, client bundles, browser storage, and logs. Public reads return only published projects, visible services, and public studio settings; `admin_notes` and enquiry listings are never exposed publicly.
- **Compulsory production rules:** Every page/interface build must follow reference image(s) in `blueprint/reference/` (stop and ask if missing), reuse shared components across all public and admin pages, and ship production-only content and live Postgres data with honest empty states (no placeholder texts, no mockup datasets, no fabricated proof).
- **Explicit v1 exclusions:** Customer registration or portals, online payments or subscriptions, complex CRM pipelines, multi-tenant organisations, public AI chatbot or live chat, blog/CMS rich-text editor, newsletter platform, public visitor file uploads, complex role hierarchies, mobile app, and automated proposal generation.

## Features

In `build-plan.md` order (Milestone 1 establishes design primitives and live Postgres before any page is built):

1. **Design System, Reusable Components & Layout Shell** - Remove scaffolded Tailwind CSS, configure MUI with centralised light-and-purple tokens and typography, and build the shared reusable public/admin UI library from `blueprint/reference/`.
2. **CloudHike Postgres & Drizzle Data Layer** - Connect CloudHike Postgres with a shared `pg` pool (`max: 5`) and Drizzle ORM, apply versioned migrations, constraints, and indexes, and expose typed server queries.
3. **Homepage & Visual Review Gate** *(headline)* - Build the 10-section homepage using `blueprint/reference/`, shared components, production copy, and live Postgres reads, reviewed across 360px to 1440px before expanding to other pages.
4. **Services & Solutions Pages** - Build the service overview, reusable data-driven service detail template, and audience-focused solutions page backed by live Postgres `services` and related published `projects`.
5. **Our Work, About & Legal Pages** - Build project listing and detail views backed by live published `projects` with honest empty states, plus complete production studio, privacy, and terms pages.
6. **Contact Page, Enquiry API & Public SEO** - Build the enquiry page and validated, rate-limited persistence endpoint with optional non-blocking owner notification hook, plus SEO metadata, Open Graph, `sitemap.xml`, `robots.txt`, and admin `noindex` rules.
7. **CloudHike Admin Auth & Allowlist Guard** - Build private admin login, logout, session, and password-reset flows using HTTP-only cookies, origin/CSRF checks, and server-side `admin_users` allowlist enforcement.
8. **Admin Overview & Enquiry Management** - Build the shared admin shell, operational summary, searchable/filterable/paginated enquiries list, and enquiry detail view with immutable submissions, status updates, private notes, archiving, and audit logging.
9. **Admin Projects, Services & Studio Settings** - Build owner management screens and guarded admin endpoints for projects, services, and non-secret studio settings with audit logging.
10. **Production QA, Security Hardening & Launch** - Run functional, security, WCAG 2.2 AA accessibility, and responsive QA; confirm CloudHike plan availability and backups; configure production environment and security headers; deploy and verify live flows.

## Data model

Stored in **CloudHike Postgres (Postgres 16)** via Drizzle ORM with UUID primary keys, `TIMESTAMPTZ` timestamps, parameterised queries, explicit column selects, and migrations in `drizzle/migrations/`. Exact enum values, constraints, and API payload rules are specified in the requirements source.

### `enquiries`

- `id` (UUID, PK) - unique enquiry identifier
- `full_name` (TEXT, not null) - visitor name
- `email` (TEXT/CITEXT, not null, indexed) - normalised visitor email
- `company` (TEXT, nullable) - optional organisation name
- `country` (TEXT, not null) - visitor country
- `service` (TEXT, not null, indexed) - requested service category
- `budget_range` (TEXT, nullable) - optional approximate budget
- `project_description` (TEXT, not null) - original visitor submission (kept immutable without audit trail)
- `timeline` (TEXT, nullable) - optional desired timeline
- `referral_source` (TEXT, nullable) - optional discovery source
- `status` (TEXT, not null, indexed, constrained) - workflow state
- `admin_notes` (TEXT, nullable) - private owner notes, never public
- `created_at` (TIMESTAMPTZ, not null, indexed), `updated_at` (TIMESTAMPTZ, not null), `archived_at` (TIMESTAMPTZ, nullable)

### `admin_users`

- `id` (UUID, PK) - internal admin record ID
- `auth_user_id` (TEXT, unique, not null) - matching CloudHike Auth user ID
- `email` (TEXT, unique, not null) - owner email
- `display_name` (TEXT, nullable) - optional display name
- `role` (TEXT, not null, default `owner`) - admin role
- `is_active` (BOOLEAN, not null, default `true`) - allowlist toggle
- `created_at` (TIMESTAMPTZ, not null), `updated_at` (TIMESTAMPTZ, not null)
- Bootstrapped out-of-band via CloudHike Auth plus controlled SQL/migration; never writable from public routes.

### `projects`

- `id` (UUID, PK) - project identifier
- `title` (TEXT, not null) - project name
- `slug` (TEXT, unique, not null) - URL slug
- `summary` (TEXT, not null) - short card summary
- `description` (TEXT, nullable) - full project overview
- `category` (TEXT, not null) - work category
- `project_type` (TEXT, not null, constrained: `client` | `concept` | `internal`) - honest classification
- `cover_image_url` (TEXT, nullable) - primary preview image URL
- `gallery` (JSONB) - structured gallery image references
- `technologies` (TEXT[] or JSONB) - stack tags
- `is_featured` (BOOLEAN, not null, default `false`) - homepage feature flag
- `is_published` (BOOLEAN, not null, default `false`) - public visibility gate
- `display_order` (INTEGER, not null, default `0`) - manual ordering
- `created_at` (TIMESTAMPTZ), `updated_at` (TIMESTAMPTZ)

### `services`

- `id` (UUID, PK) - service identifier
- `title` (TEXT, not null) - service name
- `slug` (TEXT, unique, not null) - URL slug
- `short_description` (TEXT, not null) - summary copy
- `description` (TEXT, nullable) - detailed structured copy
- `deliverables` (JSONB) - structured deliverables list (no arbitrary raw HTML)
- `is_visible` (BOOLEAN, not null, default `true`) - public visibility gate
- `display_order` (INTEGER, not null, default `0`) - manual ordering
- `created_at` (TIMESTAMPTZ), `updated_at` (TIMESTAMPTZ)

### `site_settings`

- Single-row configuration table for non-secret public studio settings: display name, contact email, optional international WhatsApp number, social profile URLs (JSONB), default meta title, default meta description, and `updated_at` (with env defaults as fallback).

### `audit_events`

- `id` (UUID, PK) - event identifier
- `admin_user_id` (UUID, references `admin_users.id`) - acting admin
- `entity_type` (TEXT, not null) - target entity type
- `entity_id` (UUID, not null) - target record ID
- `action` (TEXT, not null) - action performed
- `metadata` (JSONB) - non-sensitive change details only (never secrets, passwords, tokens, or cookies)
- `created_at` (TIMESTAMPTZ, not null)

> Lock: `enquiries`, `admin_users`, `projects`, `services`, `site_settings`, and `audit_events` shapes are depended on by Features 2 through 9. `projects` and `enquiries` start clean with zero mockup rows; only the 4 real studio service categories from the requirements source represent initial offerings.

## Tech stack

- **Next.js `16.5.3` (App Router, Turbopack)** - Server Components by default, Route Handlers for contact/auth/admin APIs, root `app/` layout.
- **React `19.3.1` & TypeScript `5.9.3` (strict)** - functional components and typed server/client boundaries.
- **pnpm (`pnpm@12.8.1`)** - package management and scripts (see `AGENTS.md`).
- **Material UI (MUI) + Custom CSS / CSS Modules** - accessible primitives and centralised theme tokens (`theme/tokens.css`, `theme/theme.ts`). **No Tailwind CSS** (scaffolded Tailwind v4 is removed in Feature 1).
- **CloudHike Postgres 16 + `pg` (`max: 5` singleton pool) + Drizzle ORM** - persistent storage and versioned migrations in `drizzle/migrations/`.
- **CloudHike Auth HTTP API** - email/password sign-in, session validation, sign-out, and password reset proxied via server routes with HTTP-only cookies and `admin_users` allowlist.
- **Zod** - server-side validation for all untrusted input (React Hook Form optional for complex forms).
- **Excluded stack:** No Tailwind CSS, Supabase, Firebase, Prisma, Redis (in v1), or custom password/auth cryptography.

## Monetization

Service-business lead generation converting qualified enquiries into scoped paid website, software, and AI automation projects. No online checkout, fixed-price catalog, or subscriptions in v1.

> TODO: Owner to confirm international-friendly budget ranges and currency formatting for the optional enquiry budget selector before Feature 6.

## UI/UX

Light-first, editorial, high-contrast studio visual system shared across both the public website and private admin dashboard (white/off-white surfaces, deep charcoal/navy ink, restrained `#6554D9` purple accent, `Inter` typography, WCAG 2.2 AA target, `prefers-reduced-motion`, honest loading/empty/error/success/disabled states). Exact tokens, typography scale, spacing, and copy rules live in `TOLULOPEBUILDS_WEBSITE_GUIDE.md` Section 6 and `blueprint/reference/design-system.png`.

### Main routes

- **Public:** `/` (Home), `/services`, `/services/[slug]`, `/solutions`, `/work`, `/work/[slug]`, `/about`, `/contact`, `/privacy`, `/terms`.
- **Admin (private, `noindex`):** `/admin/login`, `/admin`, `/admin/enquiries`, `/admin/enquiries/[id]`, `/admin/projects`, `/admin/services`, `/admin/settings`.

Homepage visual review gate: build and visually verify `/` at 360px, 390px, 768px, 1024px, and 1440px with owner approval before building the remaining public pages.

## Deployment

- **Environments:** Local (`.env.local`, gitignored), Preview, and Production with isolated databases and variables.
- **Commands:** `pnpm build` / `pnpm start` (host Next.js adapter as needed).
- **Host:** Netlify or another approved Next.js-compatible host after verifying runtime compatibility and plan terms. `> TODO: Confirm final host and custom domain before Feature 10.`
- **Env vars by name:** `DATABASE_URL`, `AUTH_URL`, `AUTH_PUBLISHABLE_KEY`, `AUTH_SECRET_KEY`, `NEXT_PUBLIC_SITE_URL`, `ADMIN_CONTACT_EMAIL`, `WHATSAPP_NUMBER` (optional future: email provider keys and CloudHike Storage `S3_*`).
- **CloudHike availability note:** Free Postgres runs on a shared server (max 30 connections, 30s timeout, 500 MB / 128 MB RAM) and may stop when idle; confirm whether Auth uses managed storage or the project database and decide Free vs Pro/always-on before launch. Never add fake keep-alive pings.

## Open questions

- **Design-system token delta (`design-system.png` vs requirements source):** `blueprint/reference/design-system.png` adds `#BD7BFF` (Primary Light) and lists `#16A36A` (Success), `#F59E0B` (Warning), and `#EF4444` (Error), whereas `project-plan.md` and the requirements source specify `#F0EDFF` (Primary Soft) and AA-accessible text values `#067647`, `#B54708`, and `#B42318`. Confirm pairing vibrant values for icons/accents with darker values for text (and adding `#BD7BFF`) before Feature 1.
- **Specimen claim in `design-system.png`:** The typography sample includes an unverified client-count line that conflicts with the honesty rules in `project-plan.md` and the requirements source; it must not appear in the live site.
- **No-mockup-data decision vs requirements source:** `blueprint/context/decisions.md` and `project-plan.md` mandate zero mockup/demo fixtures and honest empty states, overriding earlier wording in `TOLULOPEBUILDS_WEBSITE_GUIDE.md` about concept/demo placeholder projects prior to real case studies.
- **Pending owner inputs:** Additional page reference images in `blueprint/reference/` prior to building each screen; CloudHike Postgres/Auth credentials in `.env.local` before Features 2 and 7; international budget ranges before Feature 6; live studio contact email, optional WhatsApp number, social links, custom domain, hosting provider, and CloudHike production plan before Feature 10; optional email provider; legal sign-off on `/privacy` and `/terms` copy before launch.
