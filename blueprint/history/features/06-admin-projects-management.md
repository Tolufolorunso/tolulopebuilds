# Feature: Admin Projects Management

**From build-plan:** feature 6
**Build attempt:** 1
**Status:** verified
**Branch:** `feature/admin-projects-management`

## Goal

Build the owner portfolio publishing workspace at `/admin/projects` and guarded `/api/admin/projects` + `/api/admin/projects/[id]` endpoints so the studio owner can create, edit, order, feature, and publish or unpublish portfolio projects in CloudHike Postgres without editing source code, with Zod validation, origin/CSRF checks, `admin_users` allowlist enforcement, explicit-column queries, and transactional `audit_events` logging.

## Design reference

- Design system tokens & controls: [design-system.png](file:///c:/Users/oreofe/Desktop/TolulopeBuilds/website/blueprint/reference/design-system.png)
- Studio visual language: [home.png](file:///c:/Users/oreofe/Desktop/TolulopeBuilds/website/blueprint/reference/home.png)
- Per recorded owner decision `[5, 6]`, `/admin/projects` uses the locked `design-system.png` tokens and shared reusable `components/ui/*`, `components/forms/*`, and `components/admin/AdminShell.tsx` primitives.

## Requirements

Copied verbatim from `TOLULOPEBUILDS_WEBSITE_GUIDE.md` Sections 5.6, 9.3, 9.5, 9.6, 10, 12, 15 and `blueprint/context/decisions.md`:

### From `TOLULOPEBUILDS_WEBSITE_GUIDE.md`

- `Admin can:`
  - `Create a project.`
  - `Edit a project.`
  - `Set project slug.`
  - `Set project category and project type.`
  - `Add short and long descriptions.`
  - `Add cover image URL.`
  - `Add gallery image URLs.`
  - `Set featured/unfeatured.`
  - `Publish/unpublish.`
- `Project type must be one of:` `client`, `concept`, `internal`
- `The public site must display the type honestly.`
- `Do not store passwords, tokens, session cookies, or secret values in audit metadata.`
- `Public visitors can read only published projects and visible services.`
- `Admin reads and writes require server-side session validation plus an active admin_users record.`
- `Use explicit select fields rather than returning entire database rows by default.`
- `Do not expose raw database errors to visitors.`
- `Every admin endpoint must independently verify the session and admin allowlist. Protecting the page layout alone is not enough.`
- `Use pagination and a maximum page size. Do not let a user request unlimited rows.`
- `Server-side validation for every mutation.`
- `Request body size limits.`
- `Use CSRF protection/origin checks for cookie-authenticated state-changing requests.`
- `Do not allow uploaded files until file type, size, access, and storage policies are defined.`
- `Every data-driven interface must include: Loading state. Empty state. Error state. Success state. Disabled state where appropriate.`
- `No projects: “No projects have been published yet.”`
- `Failed load: “We couldn’t load this information. Please try again.”`
- `Do not use fake data to make the dashboard look populated.`

| Method | Route | Access | Purpose |
|---|---|---|---|
| `GET` | `/api/admin/projects` | Admin | List projects |
| `POST` | `/api/admin/projects` | Admin | Create project |
| `PATCH` | `/api/admin/projects/[id]` | Admin | Update project |

### From `blueprint/context/decisions.md`

- `[1-7] Compulsory design references: Every page and interface build must use reference images stored in blueprint/reference/. If a reference image for a target page or screen is missing from blueprint/reference/, stop and request it from the owner before building UI from prose alone.`
- `[1-7] Compulsory reusable components: Build shared reusable layout, navigation, section, card, button, badge, form, table/list, and state components once and reuse them across all public and admin pages for visual and functional consistency. Avoid one-off duplicated page UI.`
- `[1-7] Production-only content and data (no placeholders, no mockup data): Never ship placeholder copy (lorem ipsum, TBD markers, or stub legal pages) and never use mockup, fake, or dummy datasets (no invented concept/demo project fixtures or fake enquiries). All pages must use complete production studio copy and live CloudHike Postgres queries with honest empty states when zero records exist.`
- `[1-7] Styling stack: Follow TOLULOPEBUILDS_WEBSITE_GUIDE.md strictly - do not use Tailwind CSS. Remove the scaffolded Tailwind v4 packages and config in Feature 1 and use Material UI (MUI) primitives with Custom CSS / CSS Modules and centralized theme tokens.`
- `[4a, 5, 6, 7] Strict database boundary: Use CloudHike Postgres only for Enquiries, Admin Auth/Audit, and Published Projects. Public marketing pages, services, and public studio config must be static code/config with zero unnecessary DB calls on page load.`
- `[5, 6] Admin UI visual references: Build admin screens (/admin/login, /admin/reset-password, /admin, /admin/enquiries, /admin/enquiries/[id], /admin/projects) from our locked blueprint/reference/design-system.png tokens and shared reusable components.`

## In scope

- **Validation & domain helpers (`lib/validation/admin-projects.ts`):**
  - Zod schemas for:
    - `projectIdSchema` (UUID).
    - `adminProjectsQuerySchema`: `q` (optional search string, trimmed, max `120` chars), `projectType` (`all` | `client` | `concept` | `internal`), `category` (optional category string), `published` (`all` | `published` | `draft`), `sort` (`display_order` | `newest` | `oldest`, default `display_order`), `page` (`>= 1`, default `1`), `pageSize` (clamped `1..50`, default `20`).
    - `createProjectSchema` and `updateProjectSchema`: `title` (`2..140`), `slug` (normalized lowercase kebab-case `^[a-z0-9]+(?:-[a-z0-9]+)*$`, `2..120`), `summary` (`10..400`), `description` (optional/nullable, max `12000`), `category` (one of `PROJECT_CATEGORIES` from `lib/config/projects.ts`), `projectType` (one of `PROJECT_TYPES`: `client` | `concept` | `internal`), `coverImageUrl` (optional/nullable, validated with `sanitizeImageSrc` from `lib/config/site.ts` so only safe root-relative paths or `https://` URLs are accepted), `gallery` (array of up to `12` unique safe image URLs validated via `sanitizeImageSrc`), `technologies` (array of up to `20` trimmed non-empty strings, max `48` chars each, deduplicated), `isFeatured` (boolean, default `false`), `isPublished` (boolean, default `false`), `displayOrder` (integer `0..9999`, default `0`).
    - `MAX_ADMIN_PROJECT_BODY_BYTES = 32_768` (`32 KB`).
- **Server data access & transactional audit logging (`lib/db/queries/admin-projects.ts`):**
  - Explicit-column Drizzle queries using `projects` and `auditEvents` from `lib/db/schema.ts`:
    - `listAdminProjects(query)` -> `{ items, total, page, pageSize, totalPages }` using parameterised filters and bounded `limit`/`offset`.
    - `getAdminProjectDetail(id)` -> `{ project, auditEvents }` (or `null` when missing).
    - `createAdminProject(adminId, input)` -> `db.transaction()` inserting into `projects` and recording an `audit_events` entry (`entityType: "project"`, `entityId: created.id`, `action: "project_created"`, non-sensitive `metadata`: `{ slug, category, projectType, isPublished, isFeatured, displayOrder }`). Maps Postgres unique constraint violation (`23505` on `slug`) to a typed `DuplicateProjectSlugError`.
    - `updateAdminProject(id, adminId, input)` -> `db.transaction()` updating only supplied fields + `updatedAt`, recording an `audit_events` entry (`entityType: "project"`, `entityId: updated.id`, `action: "project_updated"`, non-sensitive `metadata` listing changed field names and publish/feature/type transitions). Maps `23505` to `DuplicateProjectSlugError`.
    - Wraps Postgres availability failures in `DatabaseUnavailableError` (`503`) without exposing raw DB errors.
- **Guarded Admin Projects API Route Handlers (`Cache-Control: no-store`):**
  - `app/api/admin/projects/route.ts`:
    - `GET` — independently verifies `requireAdminApiSession()`, validates query params (`400` on invalid), returns paginated projects (`200`).
    - `POST` — enforces `assertSameOrigin(request)` (`403`), independently verifies `requireAdminApiSession()`, enforces `32 KB` body limit (`413`), parses JSON and validates with `createProjectSchema` (`400` with `fieldErrors`), creates project + audit event (`201`), maps duplicate slug to `409` with `fieldErrors.slug`, and DB outage to `503`.
  - `app/api/admin/projects/[id]/route.ts`:
    - `GET` — independently verifies `requireAdminApiSession()`, validates UUID (`400`), returns `{ success: true, project, auditEvents }` (`200`) or `404`.
    - `PATCH` — enforces `assertSameOrigin(request)` (`403`), independently verifies `requireAdminApiSession()`, validates UUID (`400`), enforces `32 KB` body limit (`413`), validates with `updateProjectSchema` (`400` with `fieldErrors`), updates project + audit event (`200`), maps missing row to `404`, duplicate slug to `409` with `fieldErrors.slug`, and DB outage to `503`.
- **Admin Projects UI (`app/admin/(protected)/projects/page.tsx` + `components/admin/`):**
  - `app/admin/(protected)/projects/page.tsx` — Server Component calling `requireAdminPageSession()` before rendering (consistent with `/admin` and `/admin/enquiries`, handling `AuthServiceUnavailableError` with `StateView`).
  - `components/admin/ProjectsWorkspace.tsx` + `.module.css` — Client workspace matching `EnquiriesWorkspace` and `design-system.png`:
    - Header with title, live count, and primary **New Project** button.
    - Search input, Project Type filter (`All`, `Client`, `Concept`, `Internal`), Status filter (`All`, `Published`, `Draft`), Category filter, and Sort selector (`Display order`, `Newest`, `Oldest`).
    - Responsive desktop table / mobile stacked cards showing title, slug, category, `StatusBadge` for `projectType` (`client`/`concept`/`internal`), Published/Draft status badge, Featured indicator, display order, quick inline **Publish / Unpublish** and **Feature / Unfeature** toggle actions (with disabled/saving states and safe error banners), **Edit** action, and direct link to `/work/[slug]` when published.
    - Pagination controls (`Previous` / `Next` + page summary) and honest states: loading, empty (`"No projects have been published yet."` when zero projects exist; clear filter-empty state when filters match zero rows), error (`"We couldn’t load this information. Please try again."` with retry), and success feedback.
  - `components/admin/ProjectFormModal.tsx` + `.module.css` — Reusable create/edit dialog/panel using shared `components/forms/*` and `components/ui/*` primitives:
    - Fields: Title (auto-suggests kebab-case slug on create until user edits slug), Slug, Category (`SelectField`), Project Type (`SelectField` for `client`, `concept`, `internal`), Summary (`TextAreaField`), Long Description (`TextAreaField`), Cover Image URL (`TextField` with safe URL helper text), Gallery Image URLs (newline-separated list parsed into validated array), Technologies (comma-separated list parsed into validated tags), Display Order (`TextField` numeric), `SwitchField` for Published and Featured.
    - Accessible label/error association, inline field errors from Zod/API (`400`/`409`), disabled submit state while saving, Escape/close handling, and audit trail preview when editing an existing project.

## Out of scope

- File uploads or CloudHike S3/Object Storage integration (excluded until storage/file-type policies are defined per guide Section 12).
- Destructive project `DELETE` endpoint (unpublishing hides projects from `/work` and `/work/[slug]` safely without data loss).
- `/admin/services` or `/admin/settings` pages or APIs (excluded from v1 per strict DB boundary decision `[4a, 5, 6, 7]`).
- Seeding fake, demo, or placeholder projects into CloudHike Postgres.
- Full end-to-end production QA, security headers audit, and deployment (Feature 7).

## Build loop

Build one small step at a time on `feature/admin-projects-management`. Follow `workflow.stepReview` in `blueprint/config.json`: `feature` produces one review packet after all steps (`workflow.checkpointCommits` is `disabled`). Because Feature 6 adds authenticated admin read/write APIs, CSRF/origin-protected mutations, and audit logging, `qualityGates.regular.independentReview` (`when-sensitive`) will require an isolated independent review before `/complete`.

## Build steps

- [x] **Step 1 - Add project validation schemas and transactional Drizzle queries** - Create `lib/validation/admin-projects.ts` (reusing `PROJECT_TYPES`, `PROJECT_CATEGORIES`, and `sanitizeImageSrc`) and `lib/db/queries/admin-projects.ts` (explicit column selects, paginated list/search/filter/sort, detail + audit events, transactional create/update with non-sensitive `audit_events` logging, `DuplicateProjectSlugError`, and `DatabaseUnavailableError`). *Done when:* `projectType` is strictly constrained to `client` | `concept` | `internal`, `coverImageUrl` and `gallery` reject unsafe protocols, `pageSize` is capped at `50`, create/update write matching `audit_events` rows inside transactions with zero secrets, and `pnpm exec tsc --noEmit` + `pnpm lint` pass.
- [x] **Step 2 - Implement guarded `/api/admin/projects` and `/api/admin/projects/[id]` route handlers** - Create `app/api/admin/projects/route.ts` (`GET`, `POST`) and `app/api/admin/projects/[id]/route.ts` (`GET`, `PATCH`) with `Cache-Control: no-store`, independent `requireAdminApiSession()`, `assertSameOrigin()` on `POST`/`PATCH`, `32 KB` body size cap (`413`), Zod validation (`400`), duplicate slug (`409`), missing row (`404`), and DB outage (`503`). *Done when:* every handler independently verifies session + `admin_users` allowlist, mutations enforce same-origin and body caps without returning raw DB errors, and `pnpm exec tsc --noEmit` + `pnpm lint` pass.
- [x] **Step 3 - Build `/admin/projects` UI, create/edit form, and run full verification** - Create `app/admin/(protected)/projects/page.tsx` (enforcing `requireAdminPageSession()`), `components/admin/ProjectsWorkspace.tsx` + `.module.css`, and `components/admin/ProjectFormModal.tsx` + `.module.css` using shared `components/ui/*` and `components/forms/*` primitives. Verify with `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm build`, raw-hex scan, Tailwind scan, forbidden-punctuation scan, and `.next/static/` secret scan. *Done when:* `/admin/projects` renders loading, empty (`"No projects have been published yet."`), error (`"We couldn’t load this information. Please try again."`), success, and disabled states across desktop and `360px` mobile, supports creating/editing projects (slug, category, `client`/`concept`/`internal` type, summary, description, cover/gallery URLs, technologies, display order) plus publish/unpublish and featured toggles, zero mockup rows exist in Postgres, and `tsc`, `lint`, `build`, and hygiene/secret scans exit `0`.

## Files / areas

- Reuse (read-only): `lib/db/schema.ts`, `lib/db/errors.ts`, `lib/auth/session.ts`, `lib/security/origin.ts`, `lib/security/body.ts`, `lib/config/projects.ts`, `lib/config/site.ts`, `lib/validation/contact.ts`, `components/admin/AdminShell.tsx`, `components/ui/*`, `components/forms/*`
- Create:
  - `lib/validation/admin-projects.ts`
  - `lib/db/queries/admin-projects.ts`
  - `app/api/admin/projects/route.ts`
  - `app/api/admin/projects/[id]/route.ts`
  - `components/admin/ProjectsWorkspace.tsx`, `components/admin/ProjectsWorkspace.module.css`
  - `components/admin/ProjectFormModal.tsx`, `components/admin/ProjectFormModal.module.css`
  - `app/admin/(protected)/projects/page.tsx`

## Data / contracts

- **`GET /api/admin/projects?q=&projectType=all|client|concept|internal&category=&published=all|published|draft&sort=display_order|newest|oldest&page=1&pageSize=20`**
  - `200`: `{ success: true, items: AdminProjectSummary[], total: number, page: number, pageSize: number, totalPages: number }`
  - Errors: `400` | `401` | `403` | `500` | `503` (`Cache-Control: no-store`)
- **`POST /api/admin/projects`** (same-origin, `<= 32 KB`)
  - Body: `{ title, slug, summary, description?, category, projectType, coverImageUrl?, gallery?, technologies?, isFeatured?, isPublished?, displayOrder? }`
  - `201`: `{ success: true, project: AdminProjectRecord, auditEvent: AdminProjectAuditEvent }`
  - Errors: `400` (with `fieldErrors`) | `401` | `403` | `409` (duplicate slug) | `413` | `500` | `503`
- **`GET /api/admin/projects/[id]`**
  - `200`: `{ success: true, project: AdminProjectRecord, auditEvents: AdminProjectAuditEvent[] }`
  - Errors: `400` | `401` | `403` | `404` | `500` | `503`
- **`PATCH /api/admin/projects/[id]`** (same-origin, `<= 32 KB`)
  - Body: partial update of any project fields (`title`, `slug`, `summary`, `description`, `category`, `projectType`, `coverImageUrl`, `gallery`, `technologies`, `isFeatured`, `isPublished`, `displayOrder`), requiring at least one field.
  - `200`: `{ success: true, project: AdminProjectRecord, auditEvent: AdminProjectAuditEvent }`
  - Errors: `400` (with `fieldErrors`) | `401` | `403` | `404` | `409` (duplicate slug) | `413` | `500` | `503`
- **Audit event metadata:** Non-sensitive change summary only (e.g., `{ slug, projectType, isPublished, isFeatured, changedFields: string[] }`); never logs cookies, tokens, passwords, or secrets.

## Testing

- **No unit test runner or browser test runner is configured yet** in `AGENTS.md`.
- Verification relies on:
  - `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm build`
  - `.next/static/` secret scan and delta hygiene scans (`0` raw hex outside `theme/`, `0` Tailwind, `0` forbidden punctuation, `0` `any`, `0` browser storage)
  - Isolated independent review (`when-sensitive`) before `/complete`

## Notes for the AI

- Keep `app/admin/(protected)/projects/page.tsx` consistent with `app/admin/(protected)/enquiries/page.tsx` (`requireAdminPageSession()` before rendering) so Next.js 16 `cacheComponents: true` builds cleanly without prerendering private admin pages.
- Reuse `sanitizeImageSrc()` from `lib/config/site.ts` for `coverImageUrl` and `gallery` validation so admin writes and public `/work/[slug]` rendering share the exact same URL safety policy.
- Do not add file upload inputs or seed fake projects into Postgres.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":18161,"specSha256":"a3b5e141c690eab399b96a2e2f5c55b8ece4f6ed30c592e09fe459587528e514","branch":"refs/heads/feature/admin-projects-management","head":"515948f1c14e668007561732b13d66142bd1090d","baseRef":"refs/heads/main","baseCommit":"0c69256751fb72f65f329e855c5c5a9b004f6b83","sourceTree":"e56e8779cbe69ece417b331fa16531ecba96b7a7","landing":"local-merge","absentOptional":[]} -->

## Independent review

**Status:** passed
**Target commit:** 515948f1c14e668007561732b13d66142bd1090d
**Base commit:** 0c69256751fb72f65f329e855c5c5a9b004f6b83
**Base ref:** main
**Spec hash:** a3b5e141c690eab399b96a2e2f5c55b8ece4f6ed30c592e09fe459587528e514
**Prepared by:** antigravity
**Builder model:** unknown (runtime did not expose exact model)
**Requested reviewer:** antigravity
**Requested model:** runtime default (exact model not known until reviewer starts)
**Requested execution:** automatic
**Requested at:** 2026-12-25T19:42:09.320Z
**Workflow:** regular
**Check required:** no
**Reviewer adapter:** antigravity
**Reviewer model:** unknown (runtime did not expose exact model)
**Reviewer context:** fresh subagent
**Actual execution:** automatic
**Reviewed at:** 2026-12-25T19:44:26.909Z
**Scope:** current
**Lenses:** quality, security, performance, tests
**Verdict:** passed
**Check result:** not-required

## Commands

- `pnpm exec tsc --noEmit`: pass
- `pnpm lint`: pass
- `pnpm build`: pass
- Delta hygiene scan (raw hex, Tailwind, forbidden punctuation, `any`, browser storage, secret patterns): pass
- `.next/static/` secret scan: pass (0 hits)
- Unit tests: unavailable (no unit test runner configured in `AGENTS.md`)
- Browser tests: unavailable (no browser test runner configured in `AGENTS.md`)

## Evidence

- Verified `HEAD` (`515948f1c14e668007561732b13d66142bd1090d`), `merge-base main HEAD` (`0c69256751fb72f65f329e855c5c5a9b004f6b83`), and `SHA-256(blueprint/context/current-feature.md)` (`a3b5e141c690eab399b96a2e2f5c55b8ece4f6ed30c592e09fe459587528e514`), with only `blueprint/context/review.md` modified in the working tree before review.
- Reviewed all 9 code and CSS files in `0c69256751fb72f65f329e855c5c5a9b004f6b83..515948f1c14e668007561732b13d66142bd1090d` across `quality`, `security`, `performance`, and `tests` against `blueprint/context/current-feature.md`, `blueprint/context/coding-standards.md`, and `blueprint/context/project-overview.md`.
- Confirmed independent `requireAdminApiSession()` and `requireAdminPageSession()` enforcement, `assertSameOrigin()` and `32 KB` body caps on `POST` and `PATCH`, strict Zod validation with `sanitizeImageSrc` and `pageSize <= 50`, explicit column selection (`PROJECT_SELECT`), `Cache-Control: no-store`, non-sensitive transactional `audit_events` logging, and zero raw DB error exposure.
- `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm build`, delta hygiene scans, and `.next/static/` secret scan all passed with exit code `0`.

## Findings

- F-01 [P2] open (`components/admin/ProjectFormModal.tsx:176-195`): Unhandled promise rejection in audit-history fetch on abort or network failure (non-blocking).

## Remaining risk

- Unit tests: unavailable (no unit test runner configured in `AGENTS.md`); validation schemas (`lib/validation/admin-projects.ts`) and query helpers (`lib/db/queries/admin-projects.ts`) lack automated unit test coverage.
- Browser tests: unavailable (no browser test runner configured in `AGENTS.md`), and live `/check` was not required (`Check required: no`), so interactive CRUD/modal/responsive behavior was not re-executed in a live browser during this pass.
- Reviewer model identity is `unknown (runtime did not expose exact model)`, so Blueprint cannot confirm whether a different model than the builder ran the review.

## Try it now

1. Start the local server with `pnpm dev` and visit `http://localhost:3000/admin/projects` while signed out. Confirm you are redirected to `/admin/login`.
2. Request `GET http://localhost:3000/api/admin/projects` while signed out and confirm `401` with `Cache-Control: no-store`.
3. Sign in as an allowlisted admin and open `/admin/projects`:
   - Confirm the honest empty state `No projects have been published yet.` when zero projects exist.
   - Click **New project**, create a project (title, slug, category, `client`/`concept`/`internal` type, summary, cover URL, technologies), and confirm it appears in the list.
   - Toggle **Publish** and **Feature**, then click **View** to confirm `/work/<slug>` displays the project publicly with its honest project type badge.
   - Click **Edit** and confirm the Recent audit activity section records `Project created` and `Project updated` events.
