# Project Plan

**Requirements source:** TOLULOPEBUILDS_WEBSITE_GUIDE.md

**Earlier plans:** none

## 1. Problem - What problem are we solving?

Tolulopebuilds is a founder-led digital solutions studio ("Building Digital Solutions That Move Businesses Forward") that helps businesses and organisations use practical AI, automation, websites, and custom software to improve how they work, serve customers, and grow.

The platform presents Tolulopebuilds as a credible, AI-forward engineering and digital solutions business, not a personal developer portfolio, a generic dark-mode AI hype page, or a fixed-price template marketplace. It combines two connected experiences:

1. **Public marketing & interactive AI discovery website** - clearly explains what the studio builds and who it serves, showcases practical AI and automation prominently alongside websites and custom apps, brings pages to life with scroll choreography and unmistakable sector/service imagery, lets prospective clients test a scoped **Gemini AI Solution Finder** that pre-fills their enquiry, and converts visitors into qualified leads.
2. **Private owner admin & client-acquisition dashboard** - lets the owner securely sign in, manage incoming enquiries, publish portfolio projects (with direct image uploads), edit public studio contact/social settings without redeploying, and proactively discover local or location-based businesses that need digital upgrades using a **Gemini Lead Finder & Personalized Outreach Studio** (WhatsApp + Email).

### Business objectives (in priority order)

1. Generate qualified inbound project enquiries (`Start a Project` primary CTA; `Explore Our Work` secondary CTA) and accelerate outbound client acquisition via AI-assisted local business prospecting.
2. Position **Practical AI & Business Automation** as a signature capability alongside professional websites and custom web/mobile applications, explained in plain business language.
3. Build immediate trust through high-craft light-first design, living scroll animations, domain-accurate imagery, live scoped AI demonstration, and honest portfolio case studies (including Tolulopebuilds' own internal AI tools).
4. Give the owner one dependable private workspace to manage inbound enquiries, outbound prospects, published projects, and public studio contact settings.
5. Maintain a fast, resilient static-first and cached public architecture that stays responsive even during transient database maintenance or free-tier idle wakeups.

### Brand voice and honesty rules

- Clear, confident, practical, human, and focused on real operational outcomes rather than empty buzzwords.
- Use "we" naturally for the studio while remaining transparent that it is founder-led (do not pretend there is a large agency team).
- Never fabricate clients, testimonials, client logos, reviews, revenue or performance metrics, company history, awards, office addresses, placeholder social links, or fake phone numbers.
- Avoid generic AI cliches ("revolutionising the future", "cutting-edge solutions", "one-stop solution", "unlock your potential", robot stock art, or glowing neon dark-mode tropes). Show AI through concrete, grounded business workflows.

### Compulsory production build rules

1. **Mandatory design reference alignment:** Every page and interface build follows `blueprint/reference/` (`design-system.png`, `home.png`) and recorded visual-system decisions in `blueprint/context/decisions.md`.
2. **Mandatory shared reusable components:** Build shared layout, navigation, section, card, button, badge, form, modal/drawer, motion, table/list, and state components once and reuse them across all public and admin pages.
3. **Production-only content and data (no placeholder texts, no mockup data):**
   - Never ship placeholder text (no lorem ipsum, no `[TBD]` markers, no stub legal pages).
   - Never ship fabricated client fixtures, fake enquiries, or fake prospect rows. Portfolio proof before client case studies uses real Tolulopebuilds builds honestly labeled as `Internal project` or `Concept project`.
4. **Fast cached/static public boundary:**
   - Core service definitions remain static TypeScript config (`lib/config/services.ts`).
   - Public studio contact/social settings (`site_settings`) use Next.js 16 cached server reads (`"use cache"` + `cacheTag("site-settings")`) revalidated on `/admin/settings` save, with automatic fallback to environment/static defaults so public pages never fail if Postgres is unreachable.
   - Dynamic uncached database reads/writes are reserved strictly for Enquiries, Published Projects, Studio Settings mutations, Admin Auth/Audit, and Admin Prospects.
5. **Domain-accurate imagery & zero boilerplate assets:** Keep all default Next.js starter assets removed, keep the Tolulopebuilds brand `T` logo for favicon/app icons, and ensure every audience and service image in `public/images/` clearly depicts its real-world context (for example, an unmistakable school/classroom environment for Schools & Education rather than a generic office desk).

## 2. Users - Who is this for?

### Public visitors (prospective clients)

- **Small and medium-sized businesses** needing a credible website, redesign, lead-capture workflow, or customer enquiry AI assistant.
- **Private schools and education providers** needing modern school websites, admissions intake workflows, parent FAQ AI assistants, or staff/parent portals.
- **NGOs and foundations** needing credible programme websites, volunteer/partner intake forms, and reporting automation.
- **Startups, founders, consultants, and international businesses** needing web/mobile MVPs, internal dashboards, custom APIs, or embedded AI workflows.

### Private admin user (single owner)

- The founder/owner of Tolulopebuilds managing inbound enquiries, discovering and contacting local/regional business prospects, publishing portfolio projects with uploaded visuals, and maintaining studio contact settings.
- Single-owner private system: no public sign-up, no customer portal, and no multi-tenant roles in the current roadmap.

## 3. Features - Completed v1 Foundation & Milestone 5-6 Roadmap

### Completed v1 foundation (Features 1 to 7 - shipped on `main`)

- **Feature 1 - Design System, Reusable Components & Layout Shell (completed):** Removed Tailwind CSS; configured MUI + CSS custom properties (`theme/tokens.css`, `theme/theme.ts`) + `Inter`; built shared layout, form, navigation, and UI primitives.
- **Feature 2 - Postgres & Drizzle Data Layer (completed):** Configured singleton `pg.Pool` (`max: 5`), Drizzle ORM, 6-table initial migration (`services`, `projects`, `enquiries`, `admin_users`, `site_settings`, `audit_events`), and redacted outage handling.
- **Feature 3 - Homepage & Visual Review Gate (completed):** Shipped the 10-section light-first homepage (`/`).
- **Feature 4 - Public Marketing Pages, Contact API & SEO (completed):** Shipped `/services`, `/services/[slug]`, `/solutions`, `/work`, `/work/[slug]`, `/about`, `/privacy`, `/terms`, `/contact` (no money/budget field), branded `404`, validated/rate-limited `POST /api/contact`, `robots.txt`, `sitemap.xml`, and `noindex` admin layout.
- **Feature 4a - Public Site Visual Upgrade, Motion, Static-First Architecture, Mobile Fixes & SEO (completed):** Fixed mobile drawer and `/contact` ergonomics, made services static-first, added `motion` primitives, brand icons, OG/Twitter cards, and JSON-LD structured data.
- **Feature 5 - Admin Authentication, Shell & Enquiry Management (completed):** Built `/admin/login`, `/admin/reset-password`, HTTP-only session cookie auth, CSRF/origin checks, `admin_users` allowlist guard, `AdminShell`, `/admin` overview, `/admin/enquiries`, and `/admin/enquiries/[id]` with private notes and `audit_events`.
- **Feature 6 - Admin Projects Management (completed):** Built `/admin/projects` and `/api/admin/projects*` CRUD, slug/URL validation, `client`/`concept`/`internal` badges, featured/published toggles, and audit logging.
- **Feature 7 - Production QA, Security Hardening & Launch Runbook (completed locally):** Added HTTP security headers (`CSP`, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, conditional `HSTS`, `Cache-Control: no-store`), verified auth/CSRF/outage/bundle boundaries, and documented production operations.

### Milestone 5 - Supabase Migration, Studio Settings, Living Public Motion & Public AI Prominence (Features 8 to 11)

- **Feature 8 - Supabase Migration (Postgres, SSR Auth & Storage) + Codebase Hardening:**
  - Upgrade `packageManager` to `pnpm@12.10.0+` (fixing `GHSA-jg5c-8mvg-5wph`) and resolve open audit findings `F-01` (`ProjectFormModal` fetch abort/error catch), `F-02` (shared `Tab`/`Shift+Tab` focus trap and trigger focus return on `MobileNav` and `AdminShell` mobile drawers), and `F-03` (reuse `lib/security/body.ts` in `POST /api/contact`).
  - Migrate database connectivity from CloudHike to **Supabase Postgres** (keeping Drizzle ORM, `pg` singleton pool `max: 5`, existing 6-table schema/migrations, and explicit column selects).
  - Replace CloudHike Auth (`lib/auth/cloudhike.ts`) with **Supabase Auth (`@supabase/ssr`)** using server-side routes, HTTP-only `sameSite: "lax"` (`secure` in production) session cookies, password reset flow, CSRF/origin verification, and the existing `admin_users` (`is_active = true`) server allowlist + updated owner bootstrap script.
  - Configure **Supabase Storage** (`project-media` public-read bucket, server-validated admin uploads restricted to `image/jpeg`, `image/png`, `image/webp`, `image/avif` up to 5 MB with safe generated keys) and add direct cover + gallery image uploads inside `/admin/projects` while retaining URL input support.

- **Feature 9 - Admin Studio Settings (`/admin/settings`) & Optional Resend Email Integration:**
  - Add `/admin/settings` to `AdminShell` and implement guarded `GET/PATCH /api/admin/settings` updating the singleton `site_settings` row (`studio_name`, `contact_email`, `whatsapp_number`, `social_links` for LinkedIn/X/GitHub/Instagram, `default_meta_title`, `default_meta_description`) with Zod validation, URL/email/E.164 sanitization, CSRF check, and `audit_events` logging (never exposing secrets or env vars in UI).
  - Read public studio settings via a Next.js 16 cached server helper (`"use cache"` + `cacheTag("site-settings")`) revalidated immediately via `revalidateTag("site-settings")` on save, falling back to `.env` / static defaults if Postgres is unavailable.
  - Integrate optional **Resend** email delivery (`RESEND_API_KEY`, `RESEND_FROM_EMAIL`) in `lib/email/`: send escaped, non-blocking owner notification emails after `POST /api/contact` saves an enquiry (never rolling back saved enquiries on email error) and expose a reusable server helper for admin-approved outreach emails (gracefully disabled when `RESEND_API_KEY` is unset).

- **Feature 10 - Public Navigation (`Home` + `AI Solutions`), Domain-Obvious Imagery & Full-Site Scroll Choreography:**
  - Update public top navigation to **`Home`, `AI Solutions`, `Services`, `Solutions`, `Our Work`, `About`, `Contact`** + **`Start a Project`** CTA across desktop header, mobile drawer, and footer with accurate active-link states.
  - Replace generic office photos in `public/images/` with unmistakable, optimized WebP/JPEG domain visuals for all 4 audiences (**Schools & Education** showing an obvious school/classroom/learning environment; **NGOs & Foundations** showing real community/programme fieldwork; **Businesses** showing an active modern SME operation; **Startups & Founders** showing product/app creation) plus **4 dedicated service visuals** displayed on `/services` cards and `/services/[slug]`.
  - Elevate AI prominence across `/` and `/services/ai-solutions` with a signature **"Practical AI for Everyday Operations"** homepage section demonstrating concrete grounded workflows (*Customer & Admissions Enquiry Assistant*, *Document & Intake Triage*, *Automated Follow-up & Operations Copilot*) in clean light-first editorial UI cards.
  - Bring cohesive scroll-linked motion (`ScrollProgressBar`, choreographed `PageHero` entrances, directional `EditorialReveal`, `StaggerGroup` grids, subtle `ParallaxLayer` media depth, and `ScrollScaleSection` CTA bands) to `/`, `/services`, `/services/[slug]`, `/solutions`, `/work`, `/work/[slug]`, `/about`, and `/contact` - **explicitly excluding `/privacy` and `/terms`** from scroll animations and strictly respecting `prefers-reduced-motion`.

- **Feature 11 - Public Gemini "AI Solution Finder" & 1-Click `/contact` Scope Handoff:**
  - Integrate `@google/genai` on the server (`GEMINI_API_KEY` strictly server-only) with a guarded, rate-limited `POST /api/ai/solution-finder` route (Zod validation, body size cap, honeypot, sliding-window IP rate limit, structured JSON output from `gemini-2.5-flash` grounded strictly in Tolulopebuilds' 4 services with zero fixed-price promises or off-topic chat, and friendly fallback on quota/network errors).
  - Build a light-first **`AiSolutionFinder`** interactive component featured on `/` and `/services/ai-solutions`: visitor selects organisation type (`Business`, `School / Education`, `NGO / Foundation`, `Startup / Founder`) and describes their operational bottleneck -> receives a tailored 3-point solution blueprint (recommended primary service, suggested deliverables, workflow impact) and clicks **"Start This Project"** to open `/contact` pre-filled with the matching service and editable project summary.

### Milestone 6 - Gemini Business Prospecting Studio & Production Cutover (Features 12 to 13)

- **Feature 12 - Admin Gemini Business Prospecting & Personalized Outreach Studio (`/admin/prospects`):**
  - Add Drizzle migration for `prospects` storing owner-saved leads: business name, sector/category, search location label, Google Maps place URI & title, website URL, normalized phone, public email, website inspection signals (has website, HTTPS, mobile/contact readiness), Gemini digital-gap diagnosis, recommended Tolulopebuilds service, fit score, status (`discovered`, `draft_ready`, `contacted`, `replied`, `converted`, `skipped`), editable `whatsapp_draft`, `email_subject_draft`, `email_body_draft`, outreach channel/timestamps, private `notes`, optional `converted_enquiry_id` FK -> `enquiries.id`, and deduplication indexes.
  - Build admin-only `POST /api/admin/prospects/discover` combining `@google/genai` **Google Maps Grounding** (supporting browser geolocation `latitude`/`longitude` for *"Near me"* plus typed city/area + sector queries, returning live Maps-grounded places with required clickable Google Maps source links in full compliance with Google Maps Grounding Terms of Service), an SSRF-safe public website check (blocking private/loopback IPs, enforcing short timeouts, checking reachability/HTTPS/meta/contact cues), and **Google Search Grounding** + Gemini gap analysis.
  - Build admin-only `GET/POST /api/admin/prospects`, `GET/PATCH/DELETE /api/admin/prospects/[id]`, `POST /api/admin/prospects/[id]/draft` (generates or regenerates honest, personalized founder-led WhatsApp and Email drafts anchored to the prospect's real digital gap), `POST /api/admin/prospects/[id]/send-email` (human-approved 1-click email send via Resend when configured, updating status to `contacted` + logging `audit_events`), and `POST /api/admin/prospects/[id]/convert` (promotes a warm prospect into `enquiries`).
  - Build `/admin/prospects` (linked in `AdminShell` and summarized on `/admin` overview): "Near me" / location + sector search bar, live Maps results with attribution links and digital-gap badges, saved outreach pipeline (search, status/sector filters, responsive mobile cards), side-by-side WhatsApp & Email draft editor, 1-click **`Open in WhatsApp`** (`https://wa.me/<digits>?text=...`), **`Copy`**, **`mailto:`**, **`Send Email`**, and **`Convert to Enquiry`**. Never perform automated bulk unsolicited WhatsApp or email blasting; every outreach send is explicitly human-reviewed and triggered by the owner.

- **Feature 13 - Internal AI Case Study, End-to-End v2 QA & Netlify Production Cutover:**
  - Run complete functional, security, secret/bundle (`DATABASE_URL`, `DIRECT_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `RESEND_API_KEY` zero-leak verification), WCAG 2.2 AA accessibility (including drawer focus traps and static `/privacy` & `/terms` check), and `360px` to `1440px` responsive QA across all public and admin routes.
  - Configure isolated Netlify Production and Deploy Preview variables, Supabase Auth redirect URLs, Supabase Storage bucket policies, and `NEXT_PUBLIC_SITE_URL`; deploy live over HTTPS; publish Tolulopebuilds' own AI Lead Finder / AI Solution Finder on `/work` honestly labeled as an **`Internal project`** with uploaded screenshots; and verify live enquiry capture, Resend alerts, AI Solution Finder, `/admin/settings` revalidation, and `/admin/prospects` end to end.

### Explicit non-goals (excluded unless owner approves later)

- Open-ended general-purpose public AI chat widget (only the structured, rate-limited 1-step AI Solution Finder is public).
- Automated bulk spam/blasting bots for WhatsApp or cold email (all outreach in `/admin/prospects` is human-reviewed 1-by-1).
- Public customer registration, customer portals, or multi-tenant SaaS accounts.
- Online payments, fixed-price checkout, or money/budget fields on `/contact`.
- Blog/CMS rich-text editor, newsletter platform, or public visitor file uploads.

## 4. Data - What are we storing?

Persistent runtime data lives in **Supabase Postgres (Postgres 16)** accessed exclusively from server code via Drizzle ORM and a shared singleton `pg.Pool` (`max: 5`), plus **Supabase Storage** (`project-media` bucket for portfolio images):

1. **`enquiries`** - `id` (UUID PK), `full_name`, `email` (normalised, indexed), `company`, `country`, `service` (indexed), `budget_range` (nullable, unused on public form), `project_description` (immutable), `timeline`, `referral_source`, `status` (CHECK in 8 statuses, default `new`, indexed), `admin_notes` (private, never public), `created_at` (indexed), `updated_at`, `archived_at`.
2. **`admin_users`** - `id` (UUID PK), `auth_user_id` (TEXT unique, matching Supabase Auth user UUID), `email` (unique), `display_name`, `role` (default `owner`), `is_active` (default `true`), `created_at`, `updated_at`.
3. **`projects`** - `id` (UUID PK), `title`, `slug` (unique), `summary`, `description`, `category` (indexed), `project_type` (`client` | `concept` | `internal`), `cover_image_url`, `gallery` (JSONB `string[]`), `technologies` (JSONB `string[]`), `is_featured`, `is_published`, `display_order`, `created_at`, `updated_at`.
4. **`site_settings`** - singleton row (`id = 1`), `studio_name`, `contact_email`, `whatsapp_number`, `social_links` (JSONB), `default_meta_title`, `default_meta_description`, `updated_at`. Read publicly via `cacheTag("site-settings")` with env/static fallback; mutated only via `/api/admin/settings`.
5. **`prospects`** *(new in Milestone 6)* - `id` (UUID PK), `business_name`, `category`, `location_query`, `address`, `maps_url`, `website_url`, `normalized_domain`, `phone`, `email`, `has_website` (BOOLEAN), `website_signals` (JSONB), `opportunity_summary`, `recommended_service`, `fit_score` (INTEGER 0-100), `status` (CHECK in `discovered`, `draft_ready`, `contacted`, `replied`, `converted`, `skipped`), `whatsapp_draft`, `email_subject_draft`, `email_body_draft`, `admin_notes`, `last_contacted_at`, `last_contact_channel`, `converted_enquiry_id` (nullable UUID FK -> `enquiries.id` ON DELETE SET NULL), `created_at`, `updated_at`. Indexed on `status`, `category`, `created_at`, and deduplication keys (`maps_url`, `normalized_domain`).
6. **`audit_events`** - `id` (UUID PK), `admin_user_id` (UUID FK -> `admin_users.id` ON DELETE RESTRICT), `entity_type` (`enquiry` | `project` | `site_settings` | `prospect`), `entity_id`, `action`, `metadata` (non-sensitive JSONB only), `created_at` (indexed).

*(Note: Legacy `services` table remains intact without destructive drops; public services continue reading statically from `lib/config/services.ts`.)*

### Google Maps Grounding compliance rule

- Live Google Maps Grounding discovery results in `/admin/prospects` always display their unmodified place attributions and clickable Google Maps Links to the signed-in owner. Raw Maps payloads are not bulk-exported or scraped; only leads the owner explicitly selects to qualify/save are stored in `prospects` alongside public website diagnostics and owner-editable outreach drafts.

## 5. Tech - What stack are we using?

- **Framework:** Next.js `16.5.3` (App Router, Turbopack, `cacheComponents: true`, `partialPrefetching: true`, Server Components by default) with React `19.3.1` and TypeScript `5.9.3` (strict mode).
- **Package manager:** `pnpm` (upgraded to `pnpm@12.10.0+` in Feature 8, with `esbuild: true` in `pnpm-workspace.yaml` for Netlify compatibility).
- **UI, Styling & Motion:** Material UI (`@mui/material@9.6.0`, `@mui/material-nextjs@9.6.0`, `@emotion/*`), `lucide-react`, `motion` (`motion/react` respecting `prefers-reduced-motion`), and Custom CSS / CSS Modules / centralised tokens (`theme/tokens.css`, `theme/theme.ts`). **No Tailwind CSS.**
- **Database & ORM:** **Supabase Postgres 16** + `pg` (`max: 5` singleton pool) + `drizzle-orm` + `drizzle-kit` migrations in `drizzle/migrations/`.
- **Authentication & Media Storage:** **Supabase Auth** (`@supabase/supabase-js`, `@supabase/ssr` with server-managed HTTP-only cookies + `admin_users` allowlist) and **Supabase Storage** (`project-media` bucket, server-side validated admin uploads). CloudHike services are retired in Feature 8.
- **AI & Grounding:** Official Google Gen AI SDK (`@google/genai`) on the server (`GEMINI_API_KEY` server-only) using `gemini-2.5-flash` (structured output for the public AI Solution Finder; Google Maps Grounding + Google Search Grounding for `/admin/prospects`).
- **Email Delivery:** Optional **Resend** (`RESEND_API_KEY`, `RESEND_FROM_EMAIL` via `fetch` or `resend` SDK on the server) with graceful fallback when unconfigured.
- **Validation:** Zod (`zod@4.6.7`) on every untrusted input and structured AI response boundary.

## 6. Monetize - How will this make money?

Two-engine service-business revenue model:
1. **Inbound conversion:** Turning visitors (via clear service pages, live AI Solution Finder blueprints, and `/contact`) into scoped paid AI, automation, website, and custom app engagements.
2. **Outbound AI-assisted prospecting:** Finding local and regional businesses with clear digital gaps in `/admin/prospects` and initiating high-relevance founder-led WhatsApp and email conversations.

No online payments, subscriptions, or money/budget fields on `/contact`.

## 7. UI/UX - How should this look and feel?

- **Light-first, editorial, and lively:** White/off-white surfaces (`#FFFFFF`, `#F7F6FB`), deep charcoal/navy ink (`#17152B`), restrained `#6554D9` purple accent, `Inter` typography.
- **Scroll choreography rule:** Rich scroll-linked animations (`ScrollProgressBar`, hero choreography, directional `EditorialReveal`, `StaggerGroup`, subtle `ParallaxLayer`, `ScrollScaleSection`) across `/`, `/services`, `/services/[slug]`, `/solutions`, `/work`, `/work/[slug]`, `/about`, and `/contact`. **Zero page scroll animations on `/privacy` and `/terms`.** All motion respects `prefers-reduced-motion`.
- **Navigation bar:** `Home`, `AI Solutions`, `Services`, `Solutions`, `Our Work`, `About`, `Contact` + `Start a Project` button.
- **Domain-obvious imagery:** Every audience and service visual immediately looks like its real domain (for example, school/classroom/education visuals for Schools & Education, community outreach for NGOs, distinct visuals per service).
- **Accessibility:** WCAG 2.2 AA target including full keyboard `Tab`/`Shift+Tab` focus trapping in mobile navigation drawers and modals, visible `:focus-visible` rings, associated labels/errors, and text alongside colour for all status badges.

## 8. Deployment - Where and how will this ship?

- **Host:** **Netlify** (isolated Production and Deploy Preview environments).
- **Environment variables:**
  - Supabase: `DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_SUPABASE_URL` (or server-proxied `SUPABASE_URL`), `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` / `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (server-only, never `NEXT_PUBLIC_`).
  - Gemini AI: `GEMINI_API_KEY` (server-only, never `NEXT_PUBLIC_`).
  - Email (optional): `RESEND_API_KEY` (server-only), `RESEND_FROM_EMAIL`.
  - Site & fallback contact defaults: `NEXT_PUBLIC_SITE_URL`, `ADMIN_CONTACT_EMAIL`, `WHATSAPP_NUMBER`, `SOCIAL_LINKEDIN_URL`, `SOCIAL_X_URL`, `SOCIAL_GITHUB_URL`, `SOCIAL_INSTAGRAM_URL`.
- **Supabase Free-tier note:** Supabase Free projects pause only after 7 days of zero database activity (far more forgiving than CloudHike's 6-hour stop). Static services and cached `site_settings` fallbacks keep public pages resilient, while dynamic endpoints return friendly `503` messages if the database is unreachable.

## 9. Usage model, security, and trust boundaries

- **Public untrusted endpoints:** `POST /api/contact` and `POST /api/ai/solution-finder` enforce strict body size limits (`lib/security/body.ts`), Zod schemas, honeypots, sliding-window IP rate limits, prompt-injection containment on AI inputs (strict structured output schema, no tool/DB write access from public AI calls), and redacted error responses.
- **Admin endpoints & pages:** `/admin/*` and `/api/admin/*` independently verify a valid server-side Supabase Auth session cookie plus an active `admin_users` (`is_active = true`) row, enforce `assertSameOrigin` CSRF checks on all mutations, enforce SSRF hostname/IP checks before inspecting any prospect website URL, restrict uploaded media MIME types and file sizes, and record non-sensitive `audit_events`.
- **Secrets:** `DATABASE_URL`, `DIRECT_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, and `RESEND_API_KEY` never enter Git, client bundles, browser storage, or logs.
