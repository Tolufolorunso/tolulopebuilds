# Build Plan

## Milestone 1 - Design Foundation, Reusable Components & Data Layer

- [ ] 1. **Design System, Reusable Components & Layout Shell** - Remove scaffolded Tailwind CSS, configure MUI with the approved light-and-purple tokens and typography, and build the shared reusable component library (header, mobile navigation, footer, section/container layouts, buttons, cards, badges, form controls, and state views) guided by `blueprint/reference/`.
- [ ] 2. **CloudHike Postgres & Drizzle Data Layer** - Connect CloudHike Postgres via a shared `pg` pool (`max: 5`) and Drizzle ORM, apply migrations, constraints, and indexes for `services`, `projects`, `enquiries`, `admin_users`, `site_settings`, and `audit_events`, and expose typed server data-access queries so no page uses mockup data.

## Milestone 2 - Homepage Visual Review Gate & Public Website

- [ ] 3. **Homepage & Visual Review Gate** - Build the 10-section Tolulopebuilds homepage (`/`) using `blueprint/reference/` design images, shared reusable components, complete production copy, and live Postgres reads for visible services and featured published projects, verified across 360px to 1440px for owner approval before building remaining pages.
- [ ] 4. **Services & Solutions Pages** - Build `/services`, data-driven `/services/[slug]` detail pages backed by live Postgres `services` and related published `projects`, and `/solutions` for businesses, schools, NGOs, and startups/founders using `blueprint/reference/` designs, shared reusable components, and production copy.
- [ ] 5. **Our Work, About & Legal Pages** - Build `/work` and `/work/[slug]` backed by live published Postgres `projects` with honest project-type badges and production empty states (zero fabricated or mockup projects), plus `/about`, `/privacy`, and `/terms` with complete production studio copy matching `blueprint/reference/` and shared reusable components.
- [ ] 6. **Contact Page, Enquiry API & Public SEO** - Build `/contact` ("Start a Project") using `blueprint/reference/` and shared form primitives, implement `POST /api/contact` (Zod validation, size limits, honeypot, rate limiting, Postgres persistence, friendly outage handling, optional non-blocking notification hook), and configure per-page metadata, Open Graph, `sitemap.xml`, `robots.txt`, and admin `noindex` rules.

## Milestone 3 - Private Admin Authentication & Dashboard

- [ ] 7. **CloudHike Admin Auth & Allowlist Guard** - Build `/admin/login` from `blueprint/reference/` and shared components, implement `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/session`, and password reset routes with HTTP-only session cookies, origin/CSRF checks, and server-side `admin_users` allowlist enforcement on all admin pages and APIs.
- [ ] 8. **Admin Overview & Enquiry Management** - Build the shared admin shell, `/admin` operational overview, `/admin/enquiries` (search, filters, sort, pagination, responsive mobile cards), and `/admin/enquiries/[id]` (immutable visitor submission, status updates, private internal notes, archiving, `mailto:`/copy actions, `audit_events` logging) from `blueprint/reference/` and live Postgres data.
- [ ] 9. **Admin Projects, Services & Studio Settings** - Build `/admin/projects`, `/admin/services`, and `/admin/settings` interfaces and `/api/admin/*` endpoints using `blueprint/reference/` and shared reusable components so the owner can publish real projects, manage services, and update non-secret studio settings in Postgres with `audit_events` logging.

## Milestone 4 - Production QA, Hardening & Launch

- [ ] 10. **Production QA, Security Hardening & Launch** - Run end-to-end functional, security (bundle secret checks, auth/allowlist/CSRF verification), WCAG 2.2 AA accessibility, and 360px to 1440px responsive QA; confirm CloudHike plan availability and backup/restore; configure production environment and security headers; deploy and verify live enquiry submission and admin login.
