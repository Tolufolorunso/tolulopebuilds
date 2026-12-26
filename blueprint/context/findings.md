# Findings

> **Generated file.** The findings ledger: review findings raised by `/audit`
> against the work in progress, each with a durable ID, severity (P0-P3), and
> status. `/implement` marks repaired findings `fixed`, a later `/audit` pass
> moves them to `closed`, and `/complete` refuses to land while any P0 or P1
> finding is `open` or `fixed`, then archives resolved findings with the work
> and resets this file.

### F-04 [P3] open - ProjectFormModal allows closing and editing fields mid-upload

**File:** components/admin/ProjectFormModal.tsx:242,344,362
**Found:** 2026-12-26 by /audit (scope: current; lens: quality)
**Why it matters:** While `uploadingCover` or `uploadingGallery` is `true`, `isBusy` disables `Cancel`, `Save changes`, display order, and cover/gallery controls, but the `Escape` handler, backdrop click, close (`X`) button, and remaining text/select/switch inputs check `submitting` instead of `isBusy`. A user can dismiss the modal while an upload is still in flight, potentially leaving an unreferenced object in `project-media`.
**Suggested fix:** Replace `submitting` with `isBusy` on the `Escape` handler, backdrop click, close button, and remaining form inputs in `ProjectFormModal.tsx` (or abort in-flight uploads on close).
**Resolution:**

### F-05 [P3] open - Upload route buffers multipart body before enforcing 5 MB limit when Content-Length is missing or understated

**File:** app/api/admin/projects/upload/route.ts:69-88
**Found:** 2026-12-26 by /audit (scope: current; lens: security, performance)
**Why it matters:** The `MAX_ENVELOPE_BYTES` (6 MB) pre-check only executes when a numeric `Content-Length` header is present. On chunked transfers or requests with an understated `Content-Length`, `await request.formData()` buffers the incoming body in memory before `file.size > MAX_FILE_BYTES` rejects it with `413`. Risk is low because the route is gated by `assertSameOrigin` and an authenticated allowlisted admin session.
**Suggested fix:** Enforce a platform/proxy body limit in production or stream-cap the request bytes before calling `formData()` if stricter server-side enforcement is needed.
**Resolution:**

### F-06 [P3] open - Env fallback status reports WHATSAPP_NUMBER configured without validating E.164 format

**File:** lib/db/queries/admin-settings.ts:81
**Found:** 2026-12-26 by /audit (scope: current; lens: quality)
**Why it matters:** `getEnvFallbackStatus()` computes `whatsappNumber: Boolean(process.env.WHATSAPP_NUMBER?.trim())`, whereas `contactEmail` uses `sanitizeEmail()`, `socialLinks` uses `sanitizeHttpsUrl()`, and `getPublicSiteConfig()` validates WhatsApp numbers with `buildWhatsappUrl()`. If `WHATSAPP_NUMBER` is set to a non-empty invalid value, `/admin/settings` reports a WhatsApp environment fallback as configured even though the public footer and contact page omit the link.
**Suggested fix:** Replace `Boolean(process.env.WHATSAPP_NUMBER?.trim())` with `Boolean(buildWhatsappUrl(process.env.WHATSAPP_NUMBER))` (importing `buildWhatsappUrl` from `@/lib/config/site`).
**Resolution:**

### F-07 [P3] open - Empty-state banner in SettingsForm slightly contradicts env fallback behavior

**File:** components/admin/SettingsForm.tsx:163-171
**Found:** 2026-12-26 by /audit (scope: current; lens: quality)
**Why it matters:** When `hasPersistedRow` is `false` and environment fallbacks are configured, the banner tells the owner `"Leave optional fields blank to keep omitting them, or save once to store values in the database."` before immediately noting which environment fallbacks are configured. In `lib/config/site-settings.ts`, blank DB columns fall back to those environment values rather than omitting them.
**Suggested fix:** Adjust the banner copy when `envConfiguredList.length > 0` so it states clearly that blank optional fields continue using the configured environment fallbacks.
**Resolution:**

### F-08 [P2] open - Client bundle ships zod across 9 public routes via AiSolutionFinder validation import

**File:** components/sections/AiSolutionFinder.tsx:16-21
**Found:** 2026-12-26 by /audit independent current (scope: current; lens: performance)
**Why it matters:** `AiSolutionFinder.tsx` is a `"use client"` component that imports runtime constants `AI_FINDER_SECTORS` and `MAX_HANDOFF_DESCRIPTION_CHARS` from `lib/validation/ai-solution-finder.ts`, which imports `zod` at top level. No other component under `components/` imports from `lib/validation/`. Because `components/sections/index.ts` re-exports `AiSolutionFinder`, `.next/static/chunks/1jr1rnbfimty0.js` (121,723 bytes) bundles both Zod internals (`too_small`) and `School / Education` into 9 prerendered public HTML routes (`index.html`, `about.html`, `solutions.html`, `work.html`, `work/[slug].html`, and all 4 `/services/*` pages).
**Suggested fix:** Move `AI_FINDER_SECTORS`, `AiFinderSector`, and `MAX_HANDOFF_DESCRIPTION_CHARS` into a zero-dependency `lib/config/ai-solution-finder.ts` module (matching `lib/config/contact.ts`). Import them from there in `AiSolutionFinder.tsx`, `lib/validation/ai-solution-finder.ts`, and `components/forms/ContactForm.tsx` (removing the duplicate `MAX_INITIAL_DESCRIPTION_CHARS = 1500` constant).
**Resolution:**

### F-09 [P2] open - Timeout wrapper does not abort underlying Gemini interactions.create HTTP call

**File:** lib/ai/solution-finder.ts:49-68,90-104
**Found:** 2026-12-26 by /audit independent current (scope: current; lens: performance)
**Why it matters:** `withTimeout()` rejects after 15,000 ms so the route returns `504`, but it never passes `{ timeout_ms: GEMINI_TIMEOUT_MS }` or an `AbortSignal` to `client.interactions.create()`. In `@google/genai@3.12.0`, `RequestOptions` supports `timeout_ms` (`node_modules/@google/genai/dist/node/node.d.ts:9355,17220`), and `automatic_continuation` defaults to `true` (`node.d.ts:1635`). A hung or slow call keeps running network hops and consuming API quota after the HTTP response has already timed out.
**Suggested fix:** Pass `{ timeout_ms: GEMINI_TIMEOUT_MS }` (and disable unnecessary continuation hops if appropriate) as the second argument to `client.interactions.create()`, and handle `RequestTimeoutError` and `ContinuationInterruptedError` alongside `TimeoutError` and `AbortError` in the `catch` block.
**Resolution:**

### F-10 [P2] open - Blueprint 3-column step grid is cramped at tablet and 1024px desktop widths

**File:** components/sections/AiSolutionFinder.module.css:253-282
**Found:** 2026-12-26 by /audit independent current (scope: current; lens: quality)
**Why it matters:** `.stepsGrid` switches to `repeat(3, minmax(0, 1fr))` at `min-width: 640px`. Inside `.layout` at `1024px` (`1.55fr` / `0.75fr`), `.formCard` is roughly 636px wide (~588px inner after `var(--space-6)` padding), leaving about 185px per step card (~153px text column after `var(--space-4)` padding) for up to 260-character `action` and 220-character `whyItHelps` text. At `640px` the cards are similarly narrow (~176px outer width).
**Suggested fix:** Keep `.stepsGrid` single-column inside the side-by-side `.formCard`, or expand the success blueprint card across the full `.layout` width before applying a 3-column grid.
**Resolution:**

### F-11 [P3] open - ContactForm retains AI pre-fill notice after successful submission reset

**File:** components/forms/ContactForm.tsx:119,179,256-261
**Found:** 2026-12-26 by /audit independent current (scope: current; lens: quality)
**Why it matters:** After a successful `/contact` submission, line 179 resets the form with `buildInitialValues(initialService)` (clearing `projectDescription`), while `prefilledDescription` is still derived from the `initialDescription` prop. Clicking "Send Another Enquiry" displays a blank textarea beneath the notice `"Pre-filled from your AI Solution Finder blueprint. Review and edit any details before submitting."`.
**Suggested fix:** Store notice visibility in React state initialized to `Boolean(prefilledDescription)` and clear it when resetting after submission.
**Resolution:**

### F-12 [P3] open - Public 503 error response exposes internal failure reason code

**File:** app/api/ai/solution-finder/route.ts:113-120
**Found:** 2026-12-26 by /audit independent current (scope: current; lens: security)
**Why it matters:** The `503` response includes `code: outcome.reason` (`"not_configured"`, `"provider_error"`, `"invalid_output"`, or `"server_only"`), even though `AiSolutionFinder.tsx` never reads `payload.code`. No secrets are leaked, but exposing `"not_configured"` lets unauthenticated callers distinguish an unset `GEMINI_API_KEY` from upstream provider failures.
**Suggested fix:** Omit `code` from the public `503` JSON payload and keep internal failure reasons in redacted server logs only.
**Resolution:**

### F-13 [P3] open - Minor form-error UX and touch-target gaps in AiSolutionFinder

**File:** components/sections/AiSolutionFinder.tsx:58-76,247-263,295-312; components/sections/AiSolutionFinder.module.css:44
**Found:** 2026-12-26 by /audit independent current (scope: current; lens: quality)
**Why it matters:** Changing `currentSetup` clears `fieldErrors.currentSetup` without clearing `errorMessage` (unlike `bottleneck`). Client-side validation failure sets `fieldErrors` without moving focus to the first invalid field (unlike `ContactForm.tsx`). `.sectorChip` sets `min-height: 40px` instead of `var(--touch-target-min)` (`44px`).
**Suggested fix:** Clear `errorMessage` inside `currentSetup`'s `onChange`, focus the first invalid field when client validation fails, and update `.sectorChip` to `min-height: var(--touch-target-min)`.
**Resolution:**

### F-25 [P3] open - Minor edge cases in `ProspectDetailDrawer`, `safe-fetch`, `prospecting.ts`, and `README.md`

**File:** components/admin/ProspectDetailDrawer.tsx:174-184,215-226,303-325; lib/security/safe-fetch.ts:188,210; lib/ai/prospecting.ts:279; README.md:59
**Found:** 2026-12-26 by /audit independent current (scope: current; lens: quality, security)
**Why it matters:** (1) `handleDiagnose()` and `handleDraft()` pre-PATCH edited `websiteUrl`/`opportunitySummary` without calling `onUpdated()` with the patched prospect, so if the follow-up `POST /diagnose` or `POST /draft` fails, parent UI state is stale relative to Postgres. (2) `handleConvert()` does not persist an unsaved `email` edit before calling `POST .../convert`, so typing an email and clicking `Convert to Enquiry` immediately returns `400`. (3) `safe-fetch.ts:213` checks `!contentType.includes("html")` case-sensitively (`Text/HTML` skipped), and `timeout: FETCH_TIMEOUT_MS` on `http.request` is an inactivity timeout rather than a wall-clock deadline. (4) `lib/ai/prospecting.ts:285` still requests `"mapsUrl": string|null` in the prompt even though `item.mapsUrl` is discarded. (5) `README.md:59` lists `GEMINI_API_KEY` only for the public AI Solution Finder and omits `/admin/prospects`.
**Suggested fix:** Call `onUpdated(patchData.prospect)` after the pre-save PATCH succeeds (and save or warn on unsaved `email` before convert), lowercase `content-type` and add an absolute `setTimeout` abort in `pinnedRequest()`, drop `"mapsUrl"` from the discovery prompt JSON template, and mention `/admin/prospects` in `README.md:59`.
**Resolution:** Partially fixed in `318630c557f5e3719ac9594742522e66ef4827d2`: (2) `handleConvert()` now pre-PATCHes unsaved `email` and `opportunitySummary` and calls `onUpdated(patchData.prospect)` (`ProspectDetailDrawer.tsx:303-325`), (3a) `safe-fetch.ts:210` now checks `!contentType.toLowerCase().includes("html")`, and (5) `README.md:59` now mentions `/admin/prospects`. Kept `open` as P3 because (1) `handleDiagnose()`/`handleDraft()` still omit `onUpdated(patchData.prospect)` after pre-PATCH, (3b) `pinnedRequest()` still relies on `http.request` inactivity `timeout` rather than a wall-clock abort, and (4) `lib/ai/prospecting.ts:279` still requests `"mapsUrl"` in the prompt JSON template.

### F-26 [P3] open - Dead `DuplicateProspectError` catch blocks in `GET` and `DELETE` handlers of `/api/admin/prospects/[id]`

**File:** app/api/admin/prospects/[id]/route.ts:55-60,201-206
**Found:** 2026-12-26 by /audit independent current (scope: current; lens: quality)
**Why it matters:** Commit `318630c557f5e3719ac9594742522e66ef4827d2` added `if (error instanceof DuplicateProspectError)` returning `409` to `GET`, `PATCH`, and `DELETE`. Only `updateAdminProspect()` (`PATCH`) can throw `DuplicateProspectError`; `getAdminProspectById()` (`GET`) and `deleteAdminProspect()` (`DELETE`) cannot trigger a unique-constraint conflict, leaving dead error-handling branches.
**Suggested fix:** Remove the unreachable `DuplicateProspectError` catch blocks from `GET` and `DELETE` in `app/api/admin/prospects/[id]/route.ts`, keeping it in `PATCH`.
**Resolution:**
