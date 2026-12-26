# Feature: Admin Studio Settings (/admin/settings) & Optional Resend Email Notifications

**From build-plan:** feature 9
**Build attempt:** 1
**Branch:** feature/admin-studio-settings-admin-settings-optional-resend-email-notifications
**Status:** verified

## Goal

Give the studio owner a guarded `/admin/settings` screen (backed by `GET/PATCH /api/admin/settings` and the existing singleton `site_settings` table) to update public studio details, contact email, WhatsApp number, social profile URLs, and default site metadata without redeploying, while keeping public marketing pages fast and resilient through Next.js 16 `cacheTag("site-settings")` reads and environment/static fallbacks. In parallel, add server-only optional Resend email delivery for non-blocking new-enquiry owner notifications on `POST /api/contact` and a reusable server helper ready for Feature 12 approved outreach sends.

## Design reference

- `blueprint/reference/design-system.png` (locked light-and-purple visual tokens in `theme/tokens.css` and `theme/theme.ts`).
- Reuse existing shared components (`SurfaceCard`, `FormField`, `TextAreaField`, `AppButton`, `StateView`, `PageHeading` / existing admin page header styles) and `components/admin/AdminShell.tsx` conventions used by `/admin/enquiries` and `/admin/projects`. No Tailwind CSS.

## Requirements

Exact lines copied from `TOLULOPEBUILDS_WEBSITE_GUIDE.md`:

- `| `/admin/settings` | Settings | Basic studio details and contact settings |` (Section 3, Admin routes)
- `Basic settings:` (Section 5.8)
  - `- Studio display name.`
  - `- Contact email.`
  - `- WhatsApp number in international format.`
  - `- Social profile URLs.`
  - `- Default meta title and description.`
- `Secrets and environment variables must never be editable through this general settings screen.` (Section 5.8)
- `- Contact email placeholder sourced from configuration.` (Section 3, Navigation / Footer)
- `- WhatsApp link only when a valid number is configured.` (Section 3, Navigation / Footer)
- `- Social links only when real URLs are configured.` (Section 3, Navigation / Footer)
- `Do not publish placeholder social links or a fake phone number.` (Section 3, Navigation / Footer)
- `Email is a secondary notification channel, not the source of truth.` (Section 11)
- `If an email provider is added:` (Section 11)
  - `- Keep API keys server-side.`
  - `- Send a notification to the owner's configured email after an enquiry is saved.`
  - `- Never send the entire enquiry to an untrusted address.`
  - `- Escape user-submitted content in email templates.`
  - `- Handle provider failure without undoing the database insert.`
  - `- Do not claim email delivery if the provider call failed.`
- `Do not hardcode a sender address or owner's email. Use environment variables.` (Section 11)
- `Every data-driven interface must include:` (Section 15)
  - `- Loading state.`
  - `- Empty state.`
  - `- Error state.`
  - `- Success state.`
  - `- Disabled state where appropriate.`
- `Failed load: "We couldn't load this information. Please try again."` (Section 15; note ASCII quotes/apostrophe for repo consistency)

Applicable recorded decisions from `blueprint/context/decisions.md`:

- `[1-7] Compulsory design references: Every page and interface build must use reference images stored in blueprint/reference/. If a reference image for a target page or screen is missing from blueprint/reference/, stop and request it from the owner before building UI from prose alone.`
- `[1-7] Compulsory reusable components: Build shared reusable layout, navigation, section, card, button, badge, form, table/list, and state components once and reuse them across all public and admin pages for visual and functional consistency. Avoid one-off duplicated page UI.`
- `[1-7] Production-only content and data (no placeholders, no mockup data): Never ship placeholder copy (lorem ipsum, TBD markers, or stub legal pages) and never use mockup, fake, or dummy datasets (no invented concept/demo project fixtures or fake enquiries). All pages must use complete production studio copy and live CloudHike Postgres queries with honest empty states when zero records exist.` (Note: Milestone 5 migrated Postgres from CloudHike to Supabase per decision `[8-13]`.)
- `[1-7] Styling stack: Follow TOLULOPEBUILDS_WEBSITE_GUIDE.md strictly - do not use Tailwind CSS. Remove the scaffolded Tailwind v4 packages and config in Feature 1 and use Material UI (MUI) primitives with Custom CSS / CSS Modules and centralized theme tokens.`
- `[8-13] Supabase project: Create a new Supabase project named tolulopebuilds in the edtech organization (pnilzynkqufuzijdxesq, region: eu-west-1) via Supabase MCP for now.`

## In scope

- Zod validation schema for studio settings (`lib/validation/admin-settings.ts`).
- Admin Postgres query module (`lib/db/queries/admin-settings.ts`) reading and upserting singleton `site_settings` (`id = 1`) with transactional `audit_events` logging using a deterministic singleton UUID (`00000000-0000-4000-8000-000000000001`).
- Cached public site config reader (`getCachedPublicSiteConfig()` using `"use cache"`, `cacheTag("site-settings")`, and bounded `cacheLife` fallback behavior so transient DB outages never get cached indefinitely) plus env/static fallback to `getPublicSiteConfig()`.
- Wiring `getCachedPublicSiteConfig()` into `components/navigation/PublicShell.tsx`, `app/contact/page.tsx`, `lib/seo/structured-data.ts` (`app/page.tsx`), and `app/layout.tsx` `generateMetadata` (for `defaultMetaTitle` and `defaultMetaDescription` with fallback to current defaults).
- Guarded `GET /api/admin/settings` and `PATCH /api/admin/settings` with `assertSameOrigin` on `PATCH`, `requireAdminApiSession()`, `Cache-Control: no-store`, body size limit via `lib/security/body.ts`, Zod validation, redacted errors, and `revalidateTag("site-settings", { expire: 0 })` on save.
- `Settings` link in `components/admin/AdminShell.tsx`, server page `app/admin/(protected)/settings/page.tsx`, and client form `components/admin/SettingsForm.tsx` with loading, empty, error, success, and disabled states plus a clear note that secrets and environment variables are not editable on this screen.
- Optional server-only Resend HTTP delivery helper (`lib/email/resend.ts`) using native `fetch` (no new npm dependency) with HTML escaping, strict env reading (`RESEND_API_KEY`, `RESEND_FROM_EMAIL`), timeouts, redacted error logs, and reusable `sendOutreachEmail()` export for Feature 12.
- Updating `lib/email/notify.ts` and `app/api/contact/route.ts` so saved enquiries trigger non-blocking escaped Resend owner alerts (to configured `site_settings.contactEmail` or `ADMIN_CONTACT_EMAIL`) while preserving the existing optional `ENQUIRY_NOTIFICATION_WEBHOOK_URL` hook and never rolling back persisted enquiries.
- Documenting optional `RESEND_API_KEY` and `RESEND_FROM_EMAIL` in `.env.example` and `README.md`.

## Out of scope

- Any Drizzle schema migration (`site_settings` and `audit_events` tables already exist in Supabase Postgres).
- Moving `services` out of static `lib/config/services.ts` or building `/admin/services`.
- Adding `Home` / `AI Solutions` nav links, new sector imagery, or scroll choreography (Feature 10).
- Building `AiSolutionFinder` or Gemini integration (Features 11 and 12).
- Building `/admin/prospects` UI or API routes (Feature 12); only export the reusable server-only `sendOutreachEmail()` helper in `lib/email/resend.ts`.
- Editing secrets, API keys, database URLs, or environment variables through `/admin/settings`.
- Adding a new email SDK dependency (native `fetch` to Resend's REST API is sufficient).
- Fixing unrelated open findings `F-04` and `F-05` in `/admin/projects` upload flow.
- External Netlify deployment or live production cutover (Feature 13).

## Build loop

Per `blueprint/config.json`:
- `workflow.stepReview`: `feature` (build the ordered steps cleanly on the feature branch, verify each step, and present the complete feature diff for owner review before `/complete`).
- `workflow.checkpointCommits`: `disabled` (no automatic step commits; `/implement` offers a checkpoint commit only if the user picks one, and `/complete` creates the final feature commit).

## Build steps

- [x] **Step 1: Add settings validation, `site_settings` DB queries, and cached public reader**
  - Create `lib/validation/admin-settings.ts` validating `studioName` (trimmed, 2-80 chars, default `"Tolulopebuilds"`), `contactEmail` (nullable valid email or empty -> `null`), `whatsappNumber` (nullable international E.164 digits 8-15 chars after stripping separators, validated via `buildWhatsappUrl`), `socialLinks` (object with optional `linkedin`, `x`, `github`, `instagram` HTTPS-only URLs via `sanitizeHttpsUrl`; empty strings normalized to omitted/null), `defaultMetaTitle` (nullable, max 70 chars), `defaultMetaDescription` (nullable, max 160 chars), and `MAX_ADMIN_SETTINGS_BODY_BYTES = 8 * 1024`. Use `.strict()` so unexpected keys (such as secrets or env names) are rejected.
  - Create `lib/db/queries/admin-settings.ts` with `SITE_SETTINGS_AUDIT_ENTITY_ID = "00000000-0000-4000-8000-000000000001"`, `getAdminSiteSettings()` (returning persisted row plus `hasPersistedRow` boolean and `effectiveDefaults` indicator without exposing secrets), and `updateAdminSiteSettings(adminUserId, input)` upserting `site_settings` (`id = 1`) and inserting a transactional `audit_events` row (`entityType: "site_settings"`, `entityId: SITE_SETTINGS_AUDIT_ENTITY_ID`, `action: "settings.updated"`, `metadata: { changedFields: string[] }` with zero raw secrets or email bodies). Also export `getOwnerNotificationEmail()` reading `contact_email` from `site_settings` with fallback to `sanitizeEmail(process.env.ADMIN_CONTACT_EMAIL)`.
  - Create `lib/config/site-settings.ts` exporting `SITE_SETTINGS_CACHE_TAG = "site-settings"`, `PublicSiteMetadata`, and async `getCachedPublicSiteConfig()` + `getCachedPublicSiteMetadata()` marked with `"use cache"` and `cacheTag(SITE_SETTINGS_CACHE_TAG)` (plus bounded `cacheLife` so errors never stick). Query only public columns from `site_settings` (`id = 1`); fall back per field to `getPublicSiteConfig()` env/static values when a column is null or row does not exist; on DB outage, log a redacted error code and return env/static defaults without throwing. Do not cache transient DB errors indefinitely.
  - Update `components/navigation/PublicShell.tsx`, `app/contact/page.tsx`, `lib/seo/structured-data.ts` (make `buildOrganizationJsonLd` and `buildWebsiteJsonLd` accept optional `PublicSiteConfig` or async helpers), `app/page.tsx`, and `app/layout.tsx` (`generateMetadata()` using `getCachedPublicSiteMetadata()` with fallback to existing default title/description) while preserving Next.js 16 `cacheComponents: true` compatibility.
  - *Done when:* `pnpm exec tsc --noEmit` and `pnpm build` succeed cleanly with `cacheComponents: true`; unconfigured/invalid WhatsApp or social links still omit links (`Do not publish placeholder social links or a fake phone number.`); invalid/extra keys are rejected by Zod; and when Postgres is unreachable, public pages render using env/static defaults without crashing.

- [x] **Step 2: Build guarded `GET /api/admin/settings` and `PATCH /api/admin/settings`**
  - Create `app/api/admin/settings/route.ts`.
  - `GET`: enforce `requireAdminApiSession()`, return `{ success: true, settings, hasPersistedRow, envFallbackConfigured: { contactEmail: boolean, whatsappNumber: boolean, socialLinks: boolean } }` (booleans only, never echoing raw env secrets or unrelated env vars) with `Cache-Control: no-store`.
  - `PATCH`: enforce `assertSameOrigin(request)` (`403` on cross-origin), `requireAdminApiSession()` (`401`/`403`), `readUtf8BodyWithLimit(request, MAX_ADMIN_SETTINGS_BODY_BYTES)` (`413` on oversized, `400` on invalid body), JSON parse (`400`), `updateSiteSettingsSchema.safeParse(body)` (`400` with `fieldErrors`), persist via `updateAdminSiteSettings(auth.admin.id, parsed.data)`, call `revalidateTag(SITE_SETTINGS_CACHE_TAG, { expire: 0 })`, and return updated record with `Cache-Control: no-store`.
  - Return `503` with `DATABASE_UNAVAILABLE_MESSAGE` on `DatabaseUnavailableError`, and safe generic `500` on unexpected errors.
  - *Done when:* Unauthenticated requests receive `401`, cross-origin `PATCH` receives `403`, oversized payloads receive `413`, invalid email/non-HTTPS URL/invalid WhatsApp/extra unknown keys receive `400` with `fieldErrors`, valid `PATCH` persists `site_settings` (`id = 1`), inserts an `audit_events` row with `entity_type = 'site_settings'` and `entity_id = '00000000-0000-4000-8000-000000000001'`, calls `revalidateTag("site-settings", { expire: 0 })`, and all responses include `Cache-Control: no-store`.

- [x] **Step 3: Build `/admin/settings` UI and link it from `AdminShell`**
  - Update `components/admin/AdminShell.tsx` to add `{ href: "/admin/settings", label: "Settings", icon: Settings, exact: true }` in `NAV_ITEMS` (using `Settings` from `lucide-react`).
  - Create `app/admin/(protected)/settings/page.tsx` loading initial state on the server via `getAdminSiteSettings()` (guarded by protected layout, plus explicit server session check if matching sibling pages), rendering honest error `StateView` (`"We couldn't load this information. Please try again."`) if DB is unavailable.
  - Create `components/admin/SettingsForm.tsx` and `components/admin/SettingsForm.module.css` using shared `SurfaceCard`, `FormField`, `TextAreaField`, `AppButton`, and `StateView` primitives (plus `design-system.png` tokens, responsive mobile-first layout, no Tailwind).
  - Include fields for Studio display name, Contact email, WhatsApp number (international format helper text), Social profile URLs (LinkedIn, X, GitHub, Instagram), Default meta title, and Default meta description. Display a clear read-only note: `"Secrets and environment variables (database, Supabase, Gemini, and Resend keys) are managed in server configuration and cannot be edited here."`
  - Show email-provider readiness as a non-secret status badge/line only (configured vs not configured via server boolean prop, never exposing keys or sender address details).
  - Implement all required UI states: loading (while fetching/submitting), empty/not-yet-saved banner when `hasPersistedRow` is `false` (showing current env/default values honestly with blank inputs where unset), inline validation + accessible `aria-invalid`/`aria-describedby` error association and error banner, success confirmation on save (`router.refresh()`), and disabled buttons/inputs while saving.
  - *Done when:* `/admin/settings` appears in desktop sidebar and mobile drawer `AdminShell`, loads cleanly across `360px` to `1440px`, lets the owner save valid updates (reflecting immediately in the public footer, `/contact`, and default metadata on next request), rejects invalid fields with clear inline errors, shows `"We couldn't load this information. Please try again."` on DB failure, never exposes or edits secrets/env vars, and satisfies `Loading state`, `Empty state`, `Error state`, `Success state`, and `Disabled state`.

- [x] **Step 4: Add optional server-only Resend email helper and enquiry alert integration**
  - Create `lib/email/resend.ts` (server-only check `typeof window !== "undefined"`):
    - Read `RESEND_API_KEY` and `RESEND_FROM_EMAIL` strictly from `process.env` (never hardcoded, never `NEXT_PUBLIC_`). Validate `RESEND_FROM_EMAIL` accepts either `user@domain.tld` or `Display Name <user@domain.tld>`.
    - Export `isResendConfigured(): boolean`, `escapeHtml(value: string): string`, `sendResendEmail(...)`, and `sendOutreachEmail({ to, subject, body, replyTo? })` (ready for Feature 12).
    - Send via native `fetch("https://api.resend.com/emails", ...)` with `AbortSignal.timeout(8000)`, returning `{ sent: true, messageId?: string }` on HTTP `2xx` or `{ sent: false, reason }` on unconfigured/invalid/error states. Never claim delivery if Resend returns non-`2xx` or throws. Log only redacted status codes/error names (no API keys, no full email bodies).
  - Update `lib/email/notify.ts` (`notifyOwnerOfEnquiry`) to accept `{ enquiryId, fullName, email, company, service, country, timeline, projectDescription }`, resolve recipient via `getOwnerNotificationEmail()` (never an untrusted visitor-supplied address), escape all user-submitted content in HTML email templates (with plain-text equivalent), send via `sendResendEmail()` when Resend is configured, and preserve the existing optional `ENQUIRY_NOTIFICATION_WEBHOOK_URL` hook. Never throw; return `{ sent, reason, channel }`.
  - Update `app/api/contact/route.ts` to pass the saved enquiry fields into `notifyOwnerOfEnquiry()` **after** the Postgres insert succeeds, keeping HTTP `201` and saved enquiry intact even when email is unconfigured or fails.
  - *Done when:* `sendResendEmail()` and `sendOutreachEmail()` return `{ sent: false, reason: "not_configured" }` when `RESEND_API_KEY` or `RESEND_FROM_EMAIL` is missing; HTML escaping neutralizes `<script>` and quote injection in unit checks; `POST /api/contact` persists enquiries with HTTP `201` when Resend is unset or fails; no sender address or owner email is hardcoded; and no API key leaks to client bundles.

- [x] **Step 5: Update environment documentation and run end-to-end verification + cleanup**
  - Update `.env.example` and `README.md` to document optional `RESEND_API_KEY` and `RESEND_FROM_EMAIL` (server-only, never `NEXT_PUBLIC_`, verified sending domain required) and note that `/admin/settings` overrides public studio contact/social/meta fields stored in `site_settings` with env fallback.
  - Run static checks: `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm build`, `pnpm audit --prod`.
  - Run live QA against production build + Supabase Postgres (via a Node `.mjs` script in the artifact scratch dir, never printing secret values):
    - Verify `GET/PATCH /api/admin/settings` unauthenticated (`401`), cross-origin (`403`), oversized (`413`), invalid email/non-HTTPS social/invalid WhatsApp/extra secret key (`400`), `Cache-Control: no-store`.
    - Sign in as owner, save settings via `PATCH /api/admin/settings`, confirm `site_settings` row `id = 1` + `audit_events` row (`entity_type = 'site_settings'`, deterministic UUID), confirm public footer on `/` and `/contact` reflect the updated email/WhatsApp/social link on immediate next request (and default `<title>`/`<meta name="description">` when not overridden).
    - Verify `POST /api/contact` succeeds (`201`) with Resend unconfigured (no fake delivery claimed, enquiry persisted), verify `escapeHtml` unit check against `<script>alert(1)</script>` and quotes, and verify DB outage fallback on `getCachedPublicSiteConfig()`.
    - Scan `.next/static/` for `RESEND_API_KEY`, `SUPABASE_SECRET_KEY`, `DATABASE_URL`, `DIRECT_URL` leaks.
    - Clean up all temporary QA data (`enquiries` QA row, `audit_events` QA rows, and delete/restore the QA `site_settings` row so no test contact info remains on the live DB).
  - *Done when:* All checks pass cleanly (or any unavailable browser QA is reported truthfully under `verification.uiEvidence: "when-available"`), zero secrets appear in client bundles or logs, and Supabase DB is restored to clean state.

## Files / areas

- New: `lib/validation/admin-settings.ts`
- New: `lib/db/queries/admin-settings.ts`
- New: `lib/config/site-settings.ts`
- New: `lib/email/resend.ts`
- New: `app/api/admin/settings/route.ts`
- New: `app/admin/(protected)/settings/page.tsx`
- New: `components/admin/SettingsForm.tsx`
- New: `components/admin/SettingsForm.module.css`
- Updated: `components/navigation/PublicShell.tsx`
- Updated: `components/admin/AdminShell.tsx`
- Updated: `app/contact/page.tsx`
- Updated: `app/page.tsx`
- Updated: `app/layout.tsx`
- Updated: `lib/seo/structured-data.ts`
- Updated: `lib/email/notify.ts`
- Updated: `app/api/contact/route.ts`
- Updated: `.env.example`
- Updated: `README.md`

## Data / contracts

- Existing table `site_settings` (`lib/db/schema.ts`, singleton `id = 1`): `studio_name`, `contact_email`, `whatsapp_number`, `social_links` (JSONB keys: `linkedin`, `x`, `github`, `instagram`), `default_meta_title`, `default_meta_description`, `updated_at`.
- Existing table `audit_events` (`entity_id` UUID NOT NULL): record `entityType: "site_settings"`, `entityId: "00000000-0000-4000-8000-000000000001"`, `action: "settings.updated"`, `metadata: { changedFields: string[] }`.
- `GET /api/admin/settings` response (`200`, `Cache-Control: no-store`):
  `{ success: true, settings: AdminSiteSettingsRecord, hasPersistedRow: boolean, envFallbackConfigured: { contactEmail: boolean, whatsappNumber: boolean, socialLinks: boolean }, emailNotificationsConfigured: boolean }`
- `PATCH /api/admin/settings` request (`<= 8 KB`, `assertSameOrigin`, `.strict()` Zod):
  `{ studioName, contactEmail, whatsappNumber, socialLinks: { linkedin?, x?, github?, instagram? }, defaultMetaTitle, defaultMetaDescription }`
- `PATCH /api/admin/settings` response (`200`, `Cache-Control: no-store`):
  `{ success: true, settings: AdminSiteSettingsRecord, hasPersistedRow: true }`
- Cache tag: `"site-settings"` via Next.js 16 `cacheTag("site-settings")` inside `"use cache"` functions; invalidated with `revalidateTag("site-settings", { expire: 0 })` in `PATCH /api/admin/settings`.
- Resend env vars (optional, server-only): `RESEND_API_KEY`, `RESEND_FROM_EMAIL`.
- Email helper result shape: `{ sent: true, messageId?: string } | { sent: false, reason: "not_configured" | "server_only" | "invalid_recipient" | "invalid_sender" | "delivery_failed" | "request_error" }`.

## Testing

- No unit test runner or browser test runner is configured in `AGENTS.md`.
- Static gates: `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm build`, `pnpm audit --prod`.
- Live API/DB/email verification via a temporary Node `.mjs` script in the artifact scratch directory (testing auth/CSRF/validation/body-size/`no-store`, persistence, `audit_events`, immediate cache revalidation on public routes, `POST /api/contact` with Resend unset, `escapeHtml` neutralization, bundle secret scan, and cleanup).
- Browser UI visual inspection across `360px` to `1440px` when Chrome DevTools debugging is available; otherwise document honestly as unavailable.

## Notes for the AI

- Next.js 16.5.3 requires two-argument `revalidateTag("site-settings", { expire: 0 })` inside Route Handlers (`updateTag` only works in Server Actions, and single-arg `revalidateTag` is deprecated). Verify `"use cache"` + `cacheTag` compatibility with `cacheComponents: true` during `pnpm build`.
- Careful with `app/layout.tsx` `generateMetadata()`: keep `defaultMetaTitle` and `defaultMetaDescription` applied as fallback metadata without breaking page-level `title.template` (`"%s | Tolulopebuilds"`) or static generation.
- Careful with caching DB errors: if Postgres is unavailable during a `"use cache"` read, do not allow the fallback result to stay cached indefinitely (prefer short `cacheLife` or safe error handling verified against Next.js 16 docs).
- Never print `.env.local` values, API keys, or connection strings; never touch unrelated Supabase projects (`school-generator`).
- Never use em dashes (U+2014), en dashes (U+2013), or ellipsis characters (U+2026) in code comments, docs, or commit messages.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":23347,"specSha256":"098427f168974cf11949443bfe4ab987ce9a6a7f803d1bf8a08aced57a3ba1b3","branch":"refs/heads/feature/admin-studio-settings-admin-settings-optional-resend-email-notifications","head":"6f9846df9c29f1f766575c71de0e540ce04343eb","baseRef":"refs/heads/main","baseCommit":"614833776f32dbc0db6d4ccbc25fc8b2f56db579","sourceTree":"fef6f88646692e8af051df30ed280ca61d967f3a","landing":"local-merge","absentOptional":[]} -->

## Independent review

**Status:** passed
**Target commit:** 6f9846df9c29f1f766575c71de0e540ce04343eb
**Base commit:** 614833776f32dbc0db6d4ccbc25fc8b2f56db579
**Base ref:** refs/heads/main
**Spec hash:** 098427f168974cf11949443bfe4ab987ce9a6a7f803d1bf8a08aced57a3ba1b3
**Prepared by:** antigravity
**Builder model:** unknown (runtime did not expose exact model)
**Requested reviewer:** antigravity
**Requested model:** unknown (runtime did not expose exact model)
**Requested execution:** automatic
**Requested at:** 2026-12-26T20:26:00Z
**Workflow:** regular
**Check required:** no
**Reviewer adapter:** antigravity
**Reviewer model:** unknown (runtime did not expose exact model)
**Reviewer context:** fresh subagent
**Actual execution:** automatic
**Reviewed at:** 2026-12-26T20:28:14Z
**Scope:** current
**Lenses:** quality, security, performance, tests
**Verdict:** passed
**Check result:** not-required

## Commands

- `git rev-parse HEAD`: pass (`6f9846df9c29f1f766575c71de0e540ce04343eb`)
- `git merge-base HEAD refs/heads/main`: pass (`614833776f32dbc0db6d4ccbc25fc8b2f56db579`)
- `Get-FileHash -Path blueprint/context/current-feature.md -Algorithm SHA256`: pass (`098427f168974cf11949443bfe4ab987ce9a6a7f803d1bf8a08aced57a3ba1b3`)
- `git diff --name-only 6f9846df9c29f1f766575c71de0e540ce04343eb`: pass (only `blueprint/context/review.md`)
- `pnpm exec tsc --noEmit`: pass (exit 0)
- `pnpm lint`: pass (exit 0)
- Node static scan of changed files (banned punctuation, raw hex in `.tsx`/`.css`, `any` types): pass (zero hits)
- Node static scan of `.next/static/` for server-only env names (`RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `SUPABASE_SECRET_KEY`, `DATABASE_URL`, `DIRECT_URL`, `api.resend.com`): pass (zero hits)
- `pnpm build`: unavailable (not re-run inside this read-only reviewer session; existing `.next/static/` output inspected)
- `pnpm audit --prod`: unavailable (network-backed audit not run inside independent review)
- Unit test runner: unavailable (none configured in `AGENTS.md`)
- Browser test runner / visual QA (`360px` to `1440px`): unavailable (none configured in `AGENTS.md` and Check not required)

## Evidence

- Verified `app/api/admin/settings/route.ts`: `GET` enforces `requireAdminApiSession()` and returns only non-secret booleans for env/Resend status; `PATCH` enforces `assertSameOrigin(request)` before `requireAdminApiSession()`, streams body cap via `readUtf8BodyWithLimit(request, 8192)` (`413` even without `Content-Length`), validates with `.strict()` Zod schema, calls `revalidateTag("site-settings", { expire: 0 })` matching Next.js 16 Route Handler docs, and sets `Cache-Control: no-store` on all responses.
- Verified `app/admin/(protected)/settings/page.tsx`: guarded by both protected layout and explicit `requireAdminPageSession()`, rendering `"We couldn't load this information. Please try again."` via `StateView` on load errors.
- Verified `lib/validation/admin-settings.ts`: `.strict()` on root and `socialLinks`, `sanitizeEmail`, `WHATSAPP_CHARS_RE` plus `buildWhatsappUrl`, `sanitizeHttpsUrl` (HTTPS-only), trimmed lengths matching UI `maxLength`.
- Verified `lib/db/queries/admin-settings.ts`: transactional singleton `site_settings` (`id = 1`) upsert plus `audit_events` row using deterministic UUID `00000000-0000-4000-8000-000000000001` and redacted metadata (`changedFields`, `createdInitialRow` only); `getOwnerNotificationEmail()` sanitizes DB email with env fallback and catches DB errors.
- Verified `lib/config/site-settings.ts`, `app/layout.tsx`, `app/page.tsx`, `app/contact/page.tsx`, `components/navigation/PublicShell.tsx`, `lib/seo/structured-data.ts`: single `"use cache"` reader with `cacheTag("site-settings")` and `cacheLife("hours")` throws on DB outage so transient failures are not cached, with outer fallback to `getPublicSiteConfig()` / default metadata.
- Verified `lib/email/resend.ts`, `lib/email/notify.ts`, and `app/api/contact/route.ts`: server-only guards, env-only `RESEND_API_KEY` and `RESEND_FROM_EMAIL` (no hardcoded sender/owner emails), CRLF rejection on sender and stripping on subject, `escapeHtml()` covering `&`, `<`, `>`, `"`, `'` on all user-submitted content in HTML templates, `AbortSignal.timeout` (`8000ms` Resend, `5000ms` webhook), redacted error logs, non-blocking execution strictly after Postgres insert so HTTP `201` persists even when delivery fails or is unconfigured.
- Verified `components/admin/SettingsForm.tsx`, `SettingsForm.module.css`, and `components/admin/AdminShell.tsx`: reuses shared primitives, no Tailwind, all CSS custom properties present in `theme/tokens.css`, type-only import from `lib/db/queries/admin-settings`, accessible inline errors and status/alert banners, loading/empty/error/success/disabled states, and read-only note that secrets/env vars cannot be edited on this screen.
- Verified `.env.example` and `README.md`: document optional server-only `RESEND_API_KEY` and `RESEND_FROM_EMAIL` with empty placeholders and no secret values.
- `.next/static/` scan reported one pre-existing `drizzle-orm` reference in `.next/static/chunks/068mej037o378.js`; confirmed none of the files changed in this feature import runtime values from `lib/db`, `lib/email`, or `lib/config/site-settings` in client components.

## Findings

- `F-06` [P3] open: `lib/db/queries/admin-settings.ts:81` - `getEnvFallbackStatus()` checks raw `WHATSAPP_NUMBER` truthiness instead of `buildWhatsappUrl()`.
- `F-07` [P3] open: `components/admin/SettingsForm.tsx:163-171` - Empty-state banner wording slightly contradicts per-field env fallback behavior when `envConfiguredList.length > 0`.
- Pre-existing ledger entries `F-04` [P3] open and `F-05` [P3] open preserved untouched (outside this feature diff).

## Remaining risk

- `pnpm build` was not re-run in this reviewer session (existing `.next/static/` bundle was inspected).
- `pnpm audit --prod` was not run in this reviewer session (network-backed audit command).
- No unit test runner is configured in `AGENTS.md`, so automated pure-logic coverage for `admin-settings` validation and `escapeHtml()` was not run here.
- No browser test runner is configured in `AGENTS.md`, and Check was not required, so live UI layout (`360px` to `1440px`), interactive `/admin/settings` save flow, and live Resend delivery (with real API credentials) were not exercised in this review session.
- Because `readSiteSettingsCached()` intentionally lets DB errors throw out of `"use cache"` to avoid caching outages, each public request during a sustained Postgres outage will attempt a DB connection until pool timeout before falling back to env/static defaults.
- When both Resend and `ENQUIRY_NOTIFICATION_WEBHOOK_URL` are configured and stall simultaneously, `await notifyOwnerOfEnquiry()` runs sequentially (`8s` + `5s` timeouts) before `POST /api/contact` returns HTTP `201`.
- Reviewer model is recorded as `unknown (runtime did not expose exact model)`.

## Try it now

1. Start the app (`pnpm dev`), sign in at `http://localhost:3000/admin/login`, and open **Settings** (`/admin/settings`).
2. Confirm the Resend status badge (`Not configured` until `RESEND_API_KEY` and `RESEND_FROM_EMAIL` are set) and the read-only secrets notice.
3. Enter an invalid email or `http://` social link and click **Save settings** to confirm inline validation errors appear.
4. Save your real studio contact email, WhatsApp number, or social URL, then visit `/` and `/contact` to confirm they appear immediately (and update or clear them again when done).
