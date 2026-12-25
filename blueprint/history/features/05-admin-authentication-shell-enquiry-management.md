# Feature: Admin Authentication, Shell & Enquiry Management

**From build-plan:** feature 5
**Build attempt:** 1
**Status:** verified
**Branch:** `feature/admin-authentication-shell-enquiry-management`

## Goal

Deploy CloudHike Auth via MCP for the `tolulopebuilds` project, implement secure single-owner admin authentication using HTTP-only cookies, origin/CSRF checks, and a server-side `admin_users` allowlist, and build the private responsive admin shell, live `/admin` overview, searchable/filterable/paginated `/admin/enquiries` workspace, and `/admin/enquiries/[id]` detail screen with immutable visitor submissions, status transitions, private `admin_notes`, archiving, and transactional `audit_events` logging.

## Design reference

- Design system tokens & controls: [design-system.png](file:///c:/Users/oreofe/Desktop/TolulopeBuilds/website/blueprint/reference/design-system.png)
- Studio visual language: [home.png](file:///c:/Users/oreofe/Desktop/TolulopeBuilds/website/blueprint/reference/home.png)
- **Missing standalone admin screenshots:** `blueprint/reference/` does not yet contain dedicated admin dashboard PNGs (see Open Questions before starting `/implement`).

## Requirements

Copied verbatim from `TOLULOPEBUILDS_WEBSITE_GUIDE.md` Sections 5.1 to 5.5, 8.4, 9.6, 10, 12, 15 and `blueprint/context/decisions.md`:

### From `TOLULOPEBUILDS_WEBSITE_GUIDE.md`

- `This is a single-owner/private admin dashboard for the first release.`
- `No public sign-up page.`
- `No public admin registration.`
- `No public access to admin data.`
- `No admin credentials hardcoded in source code.`
- `The server must verify both a valid CloudHike Auth session and an authorised admin identity before returning protected data or performing admin actions.`
- `Use an admin_users table as an application-level allowlist. An authenticated CloudHike user is not automatically an administrator.`
- `Do not create a public endpoint that lets someone promote themselves to admin.`
- `Do not put the Auth secret key in client code.`
- `Cookie settings: httpOnly: true, secure: true in production, sameSite: "lax" or stricter where compatible, path: "/", A deliberate expiry/max-age based on the session policy.`
- `The token must not be stored in localStorage, sessionStorage, or a JavaScript-readable cookie.`
- `On every protected server request, validate the session with CloudHike Auth and verify the user exists in admin_users with is_active = true.`
- `Sign-out must invalidate the CloudHike session where supported and clear the cookie.`
- `Implement password reset using the documented CloudHike Auth endpoints and a safe redirect URL.`
- `Never log passwords, tokens, cookies, or secret keys.`
- `Do not show invented charts or meaningless metrics. Empty states should explain what will appear when enquiries arrive.`
- `Do not allow an admin to edit the original visitor-submitted description without a clear audit trail. Keep internal notes separate from submitted content.`
- `Every admin endpoint must independently verify the session and admin allowlist. Protecting the page layout alone is not enough.`
- `Use pagination and a maximum page size. Do not let a user request unlimited rows.`
- `Use CSRF protection/origin checks for cookie-authenticated state-changing requests.`
- `No enquiries: “No enquiries yet. New project enquiries will appear here.”`
- `Failed load: “We couldn’t load this information. Please try again.”`

### From `blueprint/context/decisions.md`

- `[1-7] Compulsory design references: Every page and interface build must use reference images stored in blueprint/reference/. If a reference image for a target page or screen is missing from blueprint/reference/, stop and request it from the owner before building UI from prose alone.`
- `[1-7] Compulsory reusable components: Build shared reusable layout, navigation, section, card, button, badge, form, table/list, and state components once and reuse them across all public and admin pages for visual and functional consistency. Avoid one-off duplicated page UI.`
- `[1-7] Production-only content and data (no placeholders, no mockup data): Never ship placeholder copy (lorem ipsum, TBD markers, or stub legal pages) and never use mockup, fake, or dummy datasets (no invented concept/demo project fixtures or fake enquiries). All pages must use complete production studio copy and live CloudHike Postgres queries with honest empty states when zero records exist.`
- `[1-7] Styling stack: Follow TOLULOPEBUILDS_WEBSITE_GUIDE.md strictly - do not use Tailwind CSS. Remove the scaffolded Tailwind v4 packages and config in Feature 1 and use Material UI (MUI) primitives with Custom CSS / CSS Modules and centralized theme tokens.`
- `[4a, 5, 6, 7] Strict database boundary: Use CloudHike Postgres only for Enquiries, Admin Auth/Audit, and Published Projects. Public marketing pages, services, and public studio config must be static code/config with zero unnecessary DB calls on page load.`
- `[5, 6] Admin UI visual references: Build admin screens (/admin/login, /admin/reset-password, /admin, /admin/enquiries, /admin/enquiries/[id], /admin/projects) from our locked blueprint/reference/design-system.png tokens and shared reusable components.`

## In scope

- **CloudHike Auth provisioning & env setup:**
  - Deploy CloudHike `auth` service to project `tolulopebuilds` (`026c2350-580d-4349-894d-b606218d146a`) via CloudHike MCP (`deploy_services` + `wait_for_services` + `get_environment`).
  - Write `AUTH_URL`, `AUTH_PUBLISHABLE_KEY`, and `AUTH_SECRET_KEY` into git-ignored `.env.local` without printing secret values, and add empty variable names to `.env.example`.
  - Add a controlled local owner bootstrap script `lib/db/bootstrap-admin.mjs` (invoked via `pnpm db:bootstrap:admin` using env vars `ADMIN_AUTH_USER_ID`, `ADMIN_EMAIL`, `ADMIN_DISPLAY_NAME`; never a public HTTP endpoint).
- **Server-side Auth, Session, Origin/CSRF & Validation modules:**
  - `lib/auth/cloudhike.ts` - server-only CloudHike Auth HTTP client (`POST /sign-in/email`, `GET /get-session`, `POST /sign-out`, `POST /request-password-reset`, `POST /reset-password`) sending `x-api-key: AUTH_PUBLISHABLE_KEY` and `authorization: Bearer <token>`, with timeouts, `503` availability classification (`AuthServiceUnavailableError`), and redacted error logging (never logs tokens, passwords, or keys).
  - `lib/auth/cookie.ts` - HTTP-only session cookie helpers (`tolulopebuilds_admin_session`, `httpOnly: true`, `secure: process.env.NODE_ENV === "production"`, `sameSite: "lax"`, `path: "/"`, `maxAge: 60 * 60 * 24 * 7`).
  - `lib/auth/session.ts` - `getAdminSession()` and `requireAdminApiSession()` verifying BOTH CloudHike `get-session` AND active Postgres `admin_users` allowlist (`is_active = true`), distinguishing unauthenticated (`401`), authenticated non-admin / inactive admin (`403`), and service unavailable (`503`).
  - `lib/security/origin.ts` - shared `assertSameOrigin(request)` CSRF/origin verification for cookie-authenticated mutations (`POST /api/auth/logout`, `PATCH /api/admin/enquiries/[id]`).
  - `lib/security/rate-limit.ts` - add dedicated login and password-reset `SlidingWindowRateLimiter` instances (`10` attempts per `15` minutes per client IP).
  - `lib/validation/auth.ts` and `lib/validation/admin-enquiries.ts` - strict Zod schemas for login, password reset request/confirm, enquiry query filters/pagination (`pageSize` clamped `1..50`, default `20`), UUID path validation, and enquiry update mutations (`status`, `adminNotes`, `archived`).
- **Auth Route Handlers (`Cache-Control: no-store`):**
  - `POST /api/auth/login` - body size cap (`<= 4 KB`), rate-limited, Zod validation, CloudHike sign-in, checks `admin_users` (`is_active = true`) before setting HTTP-only cookie (revokes CloudHike session if non-admin so non-allowlisted accounts cannot establish an admin session), returns safe `{ success: true, admin }` (never returns token).
  - `POST /api/auth/logout` - same-origin check, best-effort CloudHike `sign-out`, clears HTTP-only cookie.
  - `GET /api/auth/session` - returns `{ authenticated: true, admin }` or `{ authenticated: false }`.
  - `POST /api/auth/request-password-reset` - body size cap, rate-limited, Zod email validation, builds safe trusted `redirectTo` (`/admin/reset-password` on configured site origin or request origin), calls CloudHike `request-password-reset`, always returns a generic non-enumerating success response.
  - `POST /api/auth/reset-password` - body size cap, rate-limited, Zod validates `token` + `newPassword` (`>= 8` chars), calls CloudHike `reset-password`.
- **Admin Enquiries Data Access & Route Handlers (`Cache-Control: no-store`, every handler independently verifies `requireAdminApiSession()`):**
  - `lib/db/queries/admin-enquiries.ts` - explicit-column Drizzle queries for dashboard overview metrics (`total`, `new`, `inProgress`, `won`, `publishedProjects`, recent enquiries, enquiries by service), filtered/searched/sorted/paginated enquiry list, single enquiry detail + related `audit_events`, and transactional enquiry update (`status`, `adminNotes`, `archivedAt`, `updatedAt` + `audit_events` insert with non-sensitive metadata only; never edits visitor `projectDescription`).
  - `GET /api/admin/enquiries` - search (`fullName`, `email`, `company`, exact UUID `id`), filter (`status`, `service`, `from`, `to`), sort (`newest` | `oldest`), paginated (`page`, `pageSize` max `50`).
  - `GET /api/admin/enquiries/[id]` and `PATCH /api/admin/enquiries/[id]` - UUID check (`400`), same-origin check on `PATCH` (`403`), body size cap (`<= 16 KB`), Zod validation (`400`), `404` when missing, transactional DB update + audit event.
- **Admin UI (`noindex, nofollow` via existing `app/admin/layout.tsx`):**
  - `app/admin/login/page.tsx` + `components/admin/AdminLoginForm.tsx` - clean light-and-purple sign-in form (email/password only, zero public sign-up link), inline "Forgot password?" mode calling `POST /api/auth/request-password-reset`, safe errors, redirects to `/admin` if already authenticated as active admin.
  - `app/admin/reset-password/page.tsx` + `components/admin/ResetPasswordForm.tsx` - completes password reset from `?token=` via `POST /api/auth/reset-password` with validation, loading/success/error states, and link back to `/admin/login`.
  - `components/admin/AdminShell.tsx` + `.module.css` - reusable responsive admin shell (fixed desktop sidebar + smooth mobile drawer, `BrandLogo`, links to `Overview`, `Enquiries`, `Projects` (Feature 6), `View Public Site`, and `Sign out` action calling `POST /api/auth/logout`).
  - `app/admin/(protected)/layout.tsx` - server-side `getAdminSession()` check redirecting unauthenticated/non-admin users to `/admin/login` (and rendering friendly unavailable screen on `503`), wrapping children in `AdminShell`.
  - `app/admin/(protected)/page.tsx` - live `/admin` overview showing KPI cards (Total, New, In-progress, Won enquiries, Published projects), Recent enquiries list, Enquiries by service breakdown (only when data exists), and honest empty state `"No enquiries yet. New project enquiries will appear here."`.
  - `app/admin/(protected)/enquiries/page.tsx` + `components/admin/EnquiriesWorkspace.tsx` - responsive table on desktop / stacked cards on mobile, search box, status/service/date-range filters, newest/oldest sort, pagination, status badges (`StatusBadge`), and loading/empty/error states.
  - `app/admin/(protected)/enquiries/[id]/page.tsx` + `components/admin/EnquiryDetailClient.tsx` - read-only visitor submission panel (name, email, organisation, country, service, optional budget if present, immutable project description, timeline, referral source, timestamps), status selector, separate private `admin_notes` editor, Copy email button, `mailto:` link, Archive/Unarchive button, and audit trail list.

## Out of scope

- `/admin/projects` UI and `/api/admin/projects*` endpoints (Feature 6).
- `/admin/services` or `/admin/settings` admin screens (removed from v1 scope per strict DB boundary decision `[4a, 5, 6, 7]`).
- Public user registration, OAuth social login, multi-admin user management UI, or email sending providers.
- Seeding fake/dummy enquiries into CloudHike Postgres.

## Build loop

Build one small step at a time. Follow `workflow.stepReview` in `blueprint/config.json`: `feature` produces one review packet after all steps (`workflow.checkpointCommits` is `disabled`). Because Feature 5 introduces authentication, session cookies, CSRF/origin checks, `admin_users` allowlist enforcement, and private enquiry/audit endpoints, `qualityGates.regular.independentReview` (`when-sensitive`) will require an isolated independent review before `/complete`.

## Build steps

- [x] **Step 1 - Deploy CloudHike Auth via MCP, update `.env.local`/`.env.example`, and add owner bootstrap script** - Deploy `auth` service on CloudHike project `tolulopebuilds`, wait until ready, inspect its environment values via MCP, write `AUTH_URL`, `AUTH_PUBLISHABLE_KEY`, and `AUTH_SECRET_KEY` to git-ignored `.env.local` (never printing values), add variable names to `.env.example`, and create `lib/db/bootstrap-admin.mjs` + `db:bootstrap:admin` script in `package.json`. *Done when:* CloudHike Auth status is `ready`, `.env.local` contains all three Auth variables (git-ignored), `.env.example` lists their names with empty values, and `tsc` passes.
- [x] **Step 2 - Implement server-side CloudHike Auth client, HTTP-only cookies, allowlist session guard, origin/CSRF check, and Auth API routes** - Create `lib/auth/cloudhike.ts`, `lib/auth/cookie.ts`, `lib/auth/session.ts`, `lib/security/origin.ts`, `lib/validation/auth.ts`, extend `lib/security/rate-limit.ts`, and implement `app/api/auth/login/route.ts`, `app/api/auth/logout/route.ts`, `app/api/auth/session/route.ts`, `app/api/auth/request-password-reset/route.ts`, and `app/api/auth/reset-password/route.ts`. *Done when:* login validates credentials + active `admin_users` allowlist before setting HTTP-only cookie, logout checks origin + clears cookie, password reset enforces trusted redirect URL without email enumeration, all Auth routes set `Cache-Control: no-store`, and `tsc` + `lint` pass.
- [x] **Step 3 - Implement admin enquiry queries, transactional audit logging, and `/api/admin/enquiries*` routes** - Create `lib/validation/admin-enquiries.ts`, `lib/db/queries/admin-enquiries.ts`, `app/api/admin/enquiries/route.ts`, and `app/api/admin/enquiries/[id]/route.ts`. *Done when:* every admin API handler independently verifies `requireAdminApiSession()`, `GET /api/admin/enquiries` supports search, status/service/date filters, sort, and bounded pagination (max `50`), `PATCH /api/admin/enquiries/[id]` checks same-origin, keeps visitor `projectDescription` immutable, updates status/notes/archive atomically with an `audit_events` record (zero secrets in metadata), and `tsc` + `lint` pass.
- [x] **Step 4 - Build `/admin/login`, `/admin/reset-password`, `AdminShell`, and `/admin` overview** - Create `components/admin/AdminLoginForm.tsx` + `.module.css`, `components/admin/ResetPasswordForm.tsx`, `components/admin/AdminShell.tsx` + `.module.css`, `app/admin/login/page.tsx`, `app/admin/reset-password/page.tsx`, `app/admin/(protected)/layout.tsx`, and `app/admin/(protected)/page.tsx`. *Done when:* login has zero public sign-up link, protected layout enforces server-side `getAdminSession()` redirect, `AdminShell` works cleanly across desktop and `360px` mobile, `/admin` renders live Postgres counts + honest empty state `"No enquiries yet. New project enquiries will appear here."`, and `tsc` + `lint` pass.
- [x] **Step 5 - Build `/admin/enquiries`, `/admin/enquiries/[id]`, and run full verification** - Create `components/admin/EnquiriesWorkspace.tsx` + `.module.css`, `components/admin/EnquiryDetailClient.tsx` + `.module.css`, `app/admin/(protected)/enquiries/page.tsx`, and `app/admin/(protected)/enquiries/[id]/page.tsx`. Run `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm build`, raw-hex scan, Tailwind scan, forbidden-punctuation scan, and `.next/static/` secret scan (`AUTH_SECRET_KEY`, `DATABASE_URL`, `DIRECT_URL`, `AUTH_PUBLISHABLE_KEY`). *Done when:* `tsc`, `lint`, and `build` exit `0`, `.next/static/` has `0` secret leaks, responsive desktop table + mobile cards work cleanly, enquiry detail separates immutable visitor data from private notes with copy email / `mailto:` / archive / audit trail, and zero dummy rows exist in Postgres.
- [x] **Step 6 - Repair Feature 5 independent review findings (`F-01`, `F-02`, `F-03`)** - Wrap `getAdminSessionResult()` with React `cache()`, add `requireAdminPageSession()` in `lib/auth/session.ts`, and invoke it before DB queries in `app/admin/(protected)/page.tsx`, `app/admin/(protected)/enquiries/page.tsx`, and `app/admin/(protected)/enquiries/[id]/page.tsx`; harden `lib/security/origin.ts` and `app/api/auth/request-password-reset/route.ts` to stop trusting `x-forwarded-host` and fail closed (`503`) in production when `NEXT_PUBLIC_SITE_URL` is unset; consolidate the 4 `enquiries` status counts in `getAdminDashboardOverview()` into one conditional-aggregation query (`4` concurrent queries total). *Done when:* `F-01`, `F-02`, and `F-03` are marked `fixed` in `blueprint/context/findings.md` and `tsc`, `lint`, `build`, and secret/hygiene scans exit `0`.

## Files / areas

- Modify: `.env.local` (git-ignored), `.env.example`, `package.json`, `lib/security/rate-limit.ts`
- Create:
  - `lib/db/bootstrap-admin.mjs`
  - `lib/auth/cloudhike.ts`, `lib/auth/cookie.ts`, `lib/auth/session.ts`
  - `lib/security/origin.ts`
  - `lib/validation/auth.ts`, `lib/validation/admin-enquiries.ts`
  - `lib/db/queries/admin-enquiries.ts`
  - `app/api/auth/login/route.ts`, `app/api/auth/logout/route.ts`, `app/api/auth/session/route.ts`, `app/api/auth/request-password-reset/route.ts`, `app/api/auth/reset-password/route.ts`
  - `app/api/admin/enquiries/route.ts`, `app/api/admin/enquiries/[id]/route.ts`
  - `components/admin/AdminLoginForm.tsx`, `AdminLoginForm.module.css`, `ResetPasswordForm.tsx`, `AdminShell.tsx`, `AdminShell.module.css`, `EnquiriesWorkspace.tsx`, `EnquiriesWorkspace.module.css`, `EnquiryDetailClient.tsx`, `EnquiryDetailClient.module.css`
  - `app/admin/login/page.tsx`, `app/admin/reset-password/page.tsx`
  - `app/admin/(protected)/layout.tsx`, `app/admin/(protected)/page.tsx`, `app/admin/(protected)/admin.module.css`
  - `app/admin/(protected)/enquiries/page.tsx`, `app/admin/(protected)/enquiries/[id]/page.tsx`

## Data / contracts

- **Session cookie:** `tolulopebuilds_admin_session` (`httpOnly: true`, `secure: process.env.NODE_ENV === "production"`, `sameSite: "lax"`, `path: "/"`, `maxAge: 604800`).
- **Auth APIs:**
  - `POST /api/auth/login`: `{ email, password }` -> `200 { success: true, admin }` | `400` | `401` | `403` | `413` | `429` | `503`
  - `POST /api/auth/logout`: same-origin -> `200 { success: true }` | `403`
  - `GET /api/auth/session`: `200 { authenticated: boolean, admin?: { id, email, displayName, role } }` | `503`
  - `POST /api/auth/request-password-reset`: `{ email }` -> `200 { success: true, message }` | `400` | `429` | `503`
  - `POST /api/auth/reset-password`: `{ token, newPassword }` -> `200 { success: true, message }` | `400` | `429` | `503`
- **Admin Enquiries APIs:**
  - `GET /api/admin/enquiries?q=&status=&service=&from=&to=&sort=newest|oldest&page=1&pageSize=20`: `200 { items, total, page, pageSize, totalPages }` | `400` | `401` | `403` | `503`
  - `GET /api/admin/enquiries/[id]`: `200 { enquiry, auditEvents }` | `400` | `401` | `403` | `404` | `503`
  - `PATCH /api/admin/enquiries/[id]`: `{ status?, adminNotes?, archived? }` (same-origin) -> `200 { enquiry, auditEvent }` | `400` | `401` | `403` | `404` | `413` | `503`
- **Audit event metadata:** Records only non-sensitive field change summaries (for example `{ previousStatus, nextStatus, notesUpdated: boolean, archivedChanged: boolean }`); never logs passwords, cookies, tokens, or secrets.

## Testing

- **No unit test runner is configured yet** in `AGENTS.md`.
- Verification relies on:
  - `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm build`
  - `.next/static/` secret scan (`AUTH_SECRET_KEY`, `AUTH_PUBLISHABLE_KEY`, `DATABASE_URL`, `DIRECT_URL`) and hygiene scans (`0` raw hex outside `theme/`, `0` Tailwind, `0` forbidden punctuation)
  - Independent review (`when-sensitive`) before `/complete`

## Notes for the AI

- Never print `.env.local` values, CloudHike keys, tokens, or passwords in terminal output or chat.
- Keep `app/admin/(protected)/*` dynamic inside `<Suspense>` or server-rendered dynamically (`cookies()`) so Next.js 16 `cacheComponents: true` builds cleanly without prerendering private admin pages.
- Reuse shared `components/ui/*` and `components/forms/*` primitives across every admin screen.



<!-- blueprint:completion {"schemaVersion":2,"specBytes":20837,"specSha256":"6930442babca2252d31edece7977eb4b4bdb3781356564adbf4d97823fb39015","branch":"refs/heads/feature/admin-authentication-shell-enquiry-management","head":"8266d23e9c052ce2185c60fe11033a116fde7ecd","baseRef":"refs/heads/main","baseCommit":"77d6bb7edbbbf0d592e8e7223ec37de09b434d41","sourceTree":"71e51f1529ad877b52e0f703320c9b3ca9c9725e","landing":"local-merge","absentOptional":[]} -->

## Findings

### 5/F-01 [P1] closed - Protected admin pages rely only on layout auth before querying Postgres

**File:** app/admin/(protected)/page.tsx:10, app/admin/(protected)/enquiries/[id]/page.tsx:11
**Found:** 2026-12-25 by /audit (scope: current; lens: security)
**Why it matters:** `app/admin/(protected)/layout.tsx` validates the CloudHike session and `admin_users` allowlist, but `AdminOverviewPage` (`getAdminDashboardOverview()`) and `AdminEnquiryDetailPage` (`getAdminEnquiryDetail()`) query Postgres directly without checking `getAdminSessionResult()`. In Next.js App Router, layouts do not re-render on client-side soft navigations between sibling routes, and layout and page Server Components execute concurrently on full requests. If an admin session expires, is signed out elsewhere, or is deactivated (`is_active = false`), navigating from `/admin/enquiries` to `/admin` or `/admin/enquiries/[id]` can stream private enquiry PII, `admin_notes`, and `audit_events` without re-running layout auth, and unauthenticated hard requests still trigger private database queries in parallel with layout verification. This violates `blueprint/context/coding-standards.md` ("Enforce server-side CloudHike Auth session validation plus an active `admin_users` allowlist row on every protected admin page and API route handler").
**Suggested fix:** Wrap `getAdminSessionResult()` with React `cache()` so a single request verifies auth once, add a shared `requireAdminPageSession()` helper in `lib/auth/session.ts` that redirects unauthenticated/forbidden callers to `/admin/login` (and handles `unavailable`), and call it at the start of both `app/admin/(protected)/page.tsx` and `app/admin/(protected)/enquiries/[id]/page.tsx` before invoking any database query.
**Resolution:** Fixed by wrapping `getAdminSessionResult()` with React `cache()`, adding `requireAdminPageSession()` in `lib/auth/session.ts`, and calling it before any database query in `app/admin/(protected)/page.tsx`, `app/admin/(protected)/enquiries/page.tsx`, and `app/admin/(protected)/enquiries/[id]/page.tsx`. Closed 2026-12-25 after independent Phase B re-review confirmed every protected admin page enforces `requireAdminPageSession()` before querying Postgres with no regression.

### 5/F-02 [P2] closed - Origin and password-reset redirect helpers trust unvalidated x-forwarded-host headers

**File:** lib/security/origin.ts:17-41, lib/security/origin.ts:70-83
**Found:** 2026-12-25 by /audit (scope: current; lens: security)
**Why it matters:** `getAllowedOrigins()` always adds `x-forwarded-host` to the allowed-origin set, and `resolveTrustedOrigin()` falls back to `x-forwarded-host` when `NEXT_PUBLIC_SITE_URL` is unset. If the app runs in an environment where `NEXT_PUBLIC_SITE_URL` is omitted and an upstream proxy does not overwrite client-supplied `X-Forwarded-Host`, a direct non-browser request to `POST /api/auth/request-password-reset` with matching spoofed `Origin` and `X-Forwarded-Host` headers can pass `assertSameOrigin()` and poison the `redirectTo` URL sent to CloudHike Auth.
**Suggested fix:** In `resolveTrustedOrigin()`, require `NEXT_PUBLIC_SITE_URL` in production (failing closed with `503` if unset) rather than trusting `x-forwarded-host`, and fall back only to `new URL(request.url).origin` in local development. In `getAllowedOrigins()`, when `NEXT_PUBLIC_SITE_URL` is configured in production, do not blindly trust `x-forwarded-host`.
**Resolution:** Fixed in `lib/security/origin.ts` and `app/api/auth/request-password-reset/route.ts`: removed `x-forwarded-host` trust from `getAllowedOrigins()` and `resolveTrustedOrigin()`, restricted production allowed origins to `NEXT_PUBLIC_SITE_URL` when set, and fail closed with `503` in production if `NEXT_PUBLIC_SITE_URL` is unset during password reset requests. Closed 2026-12-25 after independent Phase B re-review confirmed `x-forwarded-host` is no longer trusted and production password reset fails closed with `503` when `NEXT_PUBLIC_SITE_URL` is unset.

### 5/F-03 [P2] closed - Admin dashboard overview saturates the 5-connection Postgres pool with 7 concurrent queries

**File:** lib/db/queries/admin-enquiries.ts:88-163
**Found:** 2026-12-25 by /audit (scope: current; lens: performance)
**Why it matters:** `lib/db/index.ts` configures the shared singleton `Pool` with `max: 5` connections for CloudHike Free Postgres limits, but `getAdminDashboardOverview()` runs 7 queries in parallel via `Promise.all` (4 separate `COUNT(*)` queries on `enquiries`, plus `projects` count, recent enquiries, and service breakdown). Every `/admin` load saturates all 5 connections and queues 2 queries, increasing latency and pool contention with concurrent public `/api/contact` or `/work` traffic.
**Suggested fix:** Combine the 4 `enquiries` count queries into a single conditional-aggregation `SELECT` (`COUNT(*)` with `FILTER (WHERE ...)`), reducing `/admin` from 7 concurrent queries to 4.
**Resolution:** Fixed in `lib/db/queries/admin-enquiries.ts` by consolidating the 4 `enquiries` status `COUNT(*)` queries into one conditional aggregation query (`count(*) filter (where ...)`), reducing `/admin` to 4 concurrent queries. Closed 2026-12-25 after independent Phase B re-review confirmed `getAdminDashboardOverview()` executes 4 concurrent queries within the `max: 5` connection pool with no regression.

## Independent review

**Status:** passed
**Target commit:** 8266d23e9c052ce2185c60fe11033a116fde7ecd
**Base commit:** 77d6bb7edbbbf0d592e8e7223ec37de09b434d41
**Base ref:** main
**Spec hash:** 6930442babca2252d31edece7977eb4b4bdb3781356564adbf4d97823fb39015
**Prepared by:** antigravity
**Builder model:** unknown (runtime did not expose exact model)
**Requested reviewer:** antigravity
**Requested model:** runtime default (exact model not known until reviewer starts)
**Requested execution:** automatic
**Requested at:** 2026-12-25T19:25:30.994Z
**Workflow:** regular
**Check required:** no
**Reviewer adapter:** antigravity
**Reviewer model:** unknown (runtime did not expose exact model)
**Reviewer context:** fresh subagent
**Actual execution:** automatic
**Reviewed at:** 2026-12-25T19:28:00Z
**Scope:** current
**Lenses:** quality, security, performance, tests
**Verdict:** passed
**Check result:** not-required

## Commands

- `pnpm exec tsc --noEmit`: pass
- `pnpm lint`: pass
- `pnpm build`: pass
- `.next/static/` secret scan and delta hygiene scan (raw hex, Tailwind, forbidden punctuation, browser storage, TypeScript `any`): pass
- Unit test command: unavailable (not configured in `AGENTS.md`)
- Browser test command: unavailable (not configured in `AGENTS.md`)

## Evidence

- Verified exact target `HEAD` (`8266d23e9c052ce2185c60fe11033a116fde7ecd`), `merge-base main HEAD` (`77d6bb7edbbbf0d592e8e7223ec37de09b434d41`), `SHA-256(blueprint/context/current-feature.md)` (`6930442babca2252d31edece7977eb4b4bdb3781356564adbf4d97823fb39015`), and clean working tree apart from `blueprint/context/findings.md` and `blueprint/context/review.md`.
- Reviewed the full `77d6bb7edbbbf0d592e8e7223ec37de09b434d41..8266d23e9c052ce2185c60fe11033a116fde7ecd` delta (38 files) fresh across quality, security, performance, and tests against `blueprint/context/current-feature.md`, `blueprint/context/coding-standards.md`, and `blueprint/context/project-overview.md`.
- Re-examined and closed `F-01` (`lib/auth/session.ts` + protected admin pages), `F-02` (`lib/security/origin.ts` + `app/api/auth/request-password-reset/route.ts`), and `F-03` (`lib/db/queries/admin-enquiries.ts`) with zero regressions and zero new findings.
- Confirmed `pnpm exec tsc --noEmit`, `pnpm lint`, and `pnpm build` exit `0`, with `0` secret leaks in `.next/static/`, `0` browser storage usages, `0` raw hex colors outside `theme/`, `0` Tailwind usages, `0` forbidden punctuation characters, and `0` `any` types in changed TypeScript files.

## Findings

- Closed: `F-01`, `F-02`, `F-03`
- Open: None

## Remaining risk

- Unit test command is unavailable (not configured in `AGENTS.md`); server-side validation, origin/CSRF, rate-limit, and enquiry query helpers are not covered by automated unit tests.
- Browser test command is unavailable (not configured in `AGENTS.md`), and `Check required: no`, so live interactive browser flows (admin sign-in, session cookies, logout, password reset, enquiry filtering, and detail mutations) were not executed during this review pass.

## Try it now

1. Start the local server with `pnpm dev` and visit `http://localhost:3000/admin`. Confirm unauthenticated visitors are redirected to `/admin/login` with no public sign-up link.
2. Confirm API protection by requesting `GET http://localhost:3000/api/admin/enquiries` while signed out — expect `401` with `Cache-Control: no-store`.
3. Once your owner account is bootstrapped in `admin_users` (`pnpm db:bootstrap:admin`), sign in at `/admin/login` and confirm:
   - `/admin` displays live enquiry KPIs (or the honest empty state `No enquiries yet. New project enquiries will appear here.`).
   - `/admin/enquiries` supports search, status/service/date filters, sort, and pagination, collapsing cleanly to stacked cards on mobile (`360px`).
   - `/admin/enquiries/[id]` keeps the visitor's original description read-only while saving status changes, private `admin_notes`, and archive toggles with a matching entry in the audit trail.
   - Clicking **Sign out** clears the HTTP-only session cookie and redirects back to `/admin/login`.
