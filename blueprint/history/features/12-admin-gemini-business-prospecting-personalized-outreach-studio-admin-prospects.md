# Feature: Admin Gemini Business Prospecting & Personalized Outreach Studio (/admin/prospects)

**From build-plan:** feature 12
**Build attempt:** 1
**Branch:** feature/admin-gemini-business-prospecting-personalized-outreach-studio-admin-prospects
**Status:** verified

## Goal

Build Tolulopebuilds' private, single-owner outbound client-acquisition studio at `/admin/prospects` (backed by a new RLS-protected `prospects` table, guarded `/api/admin/prospects*` routes, `@google/genai` `gemini-helium` Google Maps Grounding + Google Search Grounding, SSRF-safe public website gap diagnosis, and Feature 9's `sendOutreachEmail()` helper) so the owner can discover nearby or location-based businesses, inspect honest website signals, generate personalized WhatsApp and email drafts, and send or convert leads one by one with human approval.

## Design reference

- `blueprint/reference/design-system.png` (locked light-first white/lavender tokens in `theme/tokens.css` and `theme/theme.ts`).
- Reuse existing shared admin and UI primitives (`AdminShell`, `SurfaceCard`, `FormField`, `SelectField`, `TextAreaField`, `AppButton`, `StatusBadge`, `StateView`). No Tailwind CSS.

## Requirements

Exact lines copied from `blueprint/build-plan.md` and `blueprint/context/project-overview.md`:

- `Add the prospects Drizzle migration and build /admin/prospects + guarded /api/admin/prospects* routes using @google/genai Google Maps Grounding ("Near me" coordinates or typed location + sector with required Google Maps attribution links), SSRF-safe public website gap diagnosis, Google Search Grounding, personalized founder-led WhatsApp and Email draft generation, status pipeline tracking, human-approved 1-click Open in WhatsApp (wa.me), Copy, mailto:, optional 1-click Resend email send, and 1-click Convert to Enquiry.` (build-plan item 12)
- `Every /admin/* page and /api/admin/* route independently verifies a server-side Supabase Auth HTTP-only session cookie plus an active admin_users (is_active = true) row, checks assertSameOrigin CSRF protection on mutations, guards prospect website URL checks against SSRF (blocking private/loopback IPs with short timeouts), validates Storage image uploads by MIME type and size, and logs non-sensitive audit_events.` (project-overview Usage model)
- `All WhatsApp and email outreach in /admin/prospects is human-reviewed one-by-one (no bulk spam bots). Never fabricate clients, testimonials, logos, reviews, metrics, or fake enquiries/prospects;` (project-overview Usage model)
- `Google Maps Grounding compliance: Live discovery results in /admin/prospects always display unmodified Maps attributions and clickable Google Maps links; raw Maps payloads are never bulk-exported or scraped. Only owner-selected leads are saved to prospects.` (project-overview Storage & external data rules)
- `Explicit non-goals: ... automated bulk WhatsApp/email blasting bots` (project-overview Usage model)

Model note (from installed `gemini-api-dev` skill and `maps-grounding.md`):
- Use **`gemini-helium`** via `@google/genai` Interactions API (`store: false`, native `timeout_ms`) with `tools: [{ type: "google_maps", latitude?, longitude? }, { type: "google_search" }]` (using `apiVersion: "v1beta"` for Google Maps Grounding compatibility). Never use deprecated `gemini-2.5-*` models.

Applicable recorded decisions from `blueprint/context/decisions.md`:

- `[1-7] Compulsory design references: Every page and interface build must use reference images stored in blueprint/reference/.`
- `[1-7] Compulsory reusable components: Build shared reusable layout, navigation, section, card, button, badge, form, table/list, and state components once and reuse them across all public and admin pages.`
- `[1-7] Styling stack: Follow TOLULOPEBUILDS_WEBSITE_GUIDE.md strictly - do not use Tailwind CSS.`
- `[8-13] Supabase project: Create a new Supabase project named tolulopebuilds in the edtech organization (pnilzynkqufuzijdxesq, region: eu-west-1) via Supabase MCP for now.`

## In scope

- Drizzle schema + SQL migration adding `prospects` table (`lib/db/schema.ts`, `drizzle/migrations/0002_*.sql`) matching `project-overview.md`, with CHECK constraints, indexes, FK `converted_enquiry_id -> enquiries.id ON DELETE SET NULL`, **RLS enabled**, and `REVOKE ALL` from `anon, authenticated`.
- Updating `Permissions-Policy` in `next.config.ts` from `geolocation=()` to `geolocation=(self)` so the owner's same-origin `"Use my location"` button on `/admin/prospects` works in production.
- SSRF-safe public website gap analyzer (`lib/security/safe-fetch.ts`): `http:`/`https:` only, DNS resolution blocking loopback, RFC1918 private, link-local/cloud-metadata, CGNAT, multicast, unspecified, and IPv4-mapped IPv6 addresses, manual redirect loop (`<= 3` hops re-validating every target), `256 KB` stream cap, `5000ms` timeout, extracting lightweight honest signals (`reachable`, `statusCode`, `usesHttps`, `hasViewportMeta`, `hasTitle`, `title`, `hasMetaDescription`, `hasContactForm`, `hasWhatsappLink`, `hasMailtoLink`, `hasJsonLd`).
- Validation module (`lib/validation/admin-prospects.ts`) for discovery inputs, save/update/filter/pagination payloads, UUID IDs, safe HTTPS/HTTP URL normalization, domain extraction (`normalizedDomain`), phone normalization for `wa.me`, and `PROSPECT_STATUSES` (`discovered`, `draft_ready`, `contacted`, `replied`, `converted`, `skipped`).
- Server-only Gemini prospecting module (`lib/ai/prospecting.ts`):
  - `discoverProspects()` using `google_maps` + `google_search` tools, returning grounded candidate list + unmodified Google Maps links/attributions (`never` bulk-saving or fabricating businesses).
  - `draftOutreachMessages()` generating personalized founder-led WhatsApp draft, email subject/body drafts, opportunity summary, recommended service (`CONTACT_SERVICE_OPTIONS`), and fit score (`0..100`) using `gemini-helium`, `store: false`, native `timeout_ms`, strict JSON Schema + Zod validation, and untrusted-data framing.
- DB query module (`lib/db/queries/admin-prospects.ts`) covering list/filter/paginate, dedupe check (`maps_url` / `normalized_domain`), create (owner-selected), get/update/delete, persist website signals, persist drafts, record single Resend send, and transactional `convertProspectToEnquiry()` with `audit_events` logging (zero secrets or full email bodies in metadata).
- Guarded admin API routes (all verifying `requireAdminApiSession()`, `assertSameOrigin` on every mutation, `Cache-Control: no-store`, body limits, redacted errors):
  - `app/api/admin/prospects/route.ts` (`GET`, `POST`)
  - `app/api/admin/prospects/discover/route.ts` (`POST`)
  - `app/api/admin/prospects/[id]/route.ts` (`GET`, `PATCH`, `DELETE`)
  - `app/api/admin/prospects/[id]/diagnose/route.ts` (`POST`)
  - `app/api/admin/prospects/[id]/draft/route.ts` (`POST`)
  - `app/api/admin/prospects/[id]/send-email/route.ts` (`POST`, reusing `sendOutreachEmail()` from `lib/email/resend.ts`)
  - `app/api/admin/prospects/[id]/convert/route.ts` (`POST`)
- Adding `Prospects` link to `components/admin/AdminShell.tsx`.
- Building `/admin/prospects` (`app/admin/(protected)/prospects/page.tsx`, `components/admin/ProspectsWorkspace.tsx`, `ProspectsWorkspace.module.css`, `components/admin/ProspectDetailDrawer.tsx`, `ProspectDetailDrawer.module.css`) with Discovery panel (`"Use my location"` + typed location + sector + Google Maps attributions/links + `Save Lead` per candidate), Pipeline list/filter/pagination, and Lead Detail/Outreach panel (`Diagnose`, `Draft`, editable drafts/notes/status, `Open in WhatsApp`, `Copy`, `mailto:`, `Send via Resend`, `Mark Contacted`, `Convert to Enquiry`).
- Documenting the new migration / `prospects` table in `README.md`.

## Out of scope

- Automated bulk scraping, bulk saving, bulk exporting of Maps data, or bulk WhatsApp/email sending bots.
- Background scheduled prospecting jobs or cron queues.
- Public access to any `/api/admin/prospects*` route or `prospects` table.
- Editing existing unrelated public pages or fixing open findings `F-04` to `F-13` (keep scope tight for Feature 12).
- External Netlify production cutover or publishing the first internal AI case study (Feature 13).

## Build loop

Per `blueprint/config.json`:
- `workflow.stepReview`: `feature` (build all ordered steps cleanly on the feature branch, verify each step, and present one complete review packet before `/complete`).
- `workflow.checkpointCommits`: `disabled` (no automatic per-step commits; `/complete` creates the final work commit).

## Build steps

- [x] **Step 1: Add `prospects` Drizzle schema, RLS migration, `next.config.ts` geolocation policy, and validation**
  - Add `PROSPECT_STATUSES`, `ProspectStatus`, `WebsiteSignals`, and `prospects` table to `lib/db/schema.ts` matching `project-overview.md` exactly (including indexes on `category`, `status`, `maps_url`, `normalized_domain`, `created_at`, CHECK constraints on `status` and `fit_score` `0..100`, FK `converted_enquiry_id -> enquiries.id` `ON DELETE SET NULL`).
  - Generate `drizzle/migrations/0002_*.sql` with `pnpm db:generate`, append `ALTER TABLE "public"."prospects" ENABLE ROW LEVEL SECURITY;` and `REVOKE ALL ON TABLE "public"."prospects" FROM anon, authenticated;`, and apply migration to Supabase Postgres via `pnpm db:migrate` (verify via `supabase_mcp` or `pg` query that RLS is enabled and zero public policies exist).
  - Update `next.config.ts` `Permissions-Policy` to allow `geolocation=(self)` (keeping `camera=(), microphone=(), payment=()` disabled).
  - Create `lib/validation/admin-prospects.ts` with `.strict()` Zod schemas for discovery, create, update, list query (max page size `50`), send-email override, UUID check, `normalizeDomain()`, and `buildProspectWhatsappUrl()`.
  - *Done when:* Migration applies cleanly to Supabase Postgres with RLS enabled and zero `anon`/`authenticated` grants; `next.config.ts` emits `geolocation=(self)`; and Zod rejects invalid status, out-of-range coordinates/fit scores, non-http(s) URLs, and oversized payloads.

- [x] **Step 2: Build SSRF-safe website gap analyzer and server-only Gemini prospecting helpers**
  - Create `lib/security/safe-fetch.ts` implementing strict SSRF validation (`http:`/`https:` only, DNS `lookup(..., { all: true })` blocking loopback, private RFC1918, link-local/metadata, CGNAT, multicast, unspecified, and IPv4-mapped IPv6 addresses), manual redirect re-validation (max 3 hops), `256 KB` body cap, `5000ms` timeout, and lightweight HTML signal extraction (zero script execution).
  - Create `lib/ai/prospecting.ts` using `@google/genai` (`apiVersion: "v1beta"`, `model: "gemini-helium"`, `store: false`, native `timeout_ms`) with:
    - `discoverProspects()`: enables `google_maps` (passing optional `latitude`/`longitude`) + `google_search`, extracts real `GoogleMapsResultPlaces` links/attributions from interaction tool outputs without modifying Google Maps URLs, parses/validates grounded candidates, and returns honest `not_configured` / `timeout` / `provider_error` / `invalid_output` when unavailable.
    - `draftOutreachMessages()`: structured JSON output generating founder-led `whatsappDraft`, `emailSubjectDraft`, `emailBodyDraft`, `opportunitySummary`, `recommendedService`, and `fitScore`, treating business/website content as untrusted data and forbidding fabricated stats/guarantees/pricing.
  - *Done when:* `safe-fetch` rejects `http://127.0.0.1`, `http://169.254.169.254`, `http://10.0.0.1`, `http://[::1]`, `file:///etc/passwd`, and redirects pointing to private IPs; `lib/ai/prospecting.ts` returns `{ ok: false, reason: "not_configured" }` gracefully without `GEMINI_API_KEY`; no secrets or fake prospects exist anywhere.

- [x] **Step 3: Build `prospects` DB queries and all guarded `/api/admin/prospects*` endpoints**
  - Create `lib/db/queries/admin-prospects.ts` with explicit column selects, paginated listing, dedupe helper (`maps_url` / `normalized_domain`), create/get/update/delete, `saveWebsiteSignals()`, `saveProspectDrafts()`, `markProspectEmailSent()`, and transactional `convertProspectToEnquiry()` creating a real `enquiries` row (`status: "new"`, `referralSource: "Outbound prospecting"`) and linking `converted_enquiry_id` with atomic `audit_events`.
  - Create route handlers (all enforcing `requireAdminApiSession()`, `assertSameOrigin` on every mutation, `Cache-Control: no-store`, body limits via `lib/security/body.ts`, redacted `503`/`500` errors):
    - `app/api/admin/prospects/route.ts` (`GET`, `POST`)
    - `app/api/admin/prospects/discover/route.ts` (`POST`)
    - `app/api/admin/prospects/[id]/route.ts` (`GET`, `PATCH`, `DELETE`)
    - `app/api/admin/prospects/[id]/diagnose/route.ts` (`POST`)
    - `app/api/admin/prospects/[id]/draft/route.ts` (`POST`)
    - `app/api/admin/prospects/[id]/send-email/route.ts` (`POST`, calling `sendOutreachEmail()` from `lib/email/resend.ts` and marking `contacted` only on confirmed `{ sent: true }`)
    - `app/api/admin/prospects/[id]/convert/route.ts` (`POST`)
  - *Done when:* Unauthenticated requests return `401`, cross-origin mutations return `403`, invalid IDs/bodies return `400`, duplicates return `409`, already-converted `convert` returns `409`, missing `GEMINI_API_KEY`/`RESEND_API_KEY` return honest `503`, `DELETE`/mutations record `audit_events`, and all responses send `Cache-Control: no-store`.

- [x] **Step 4: Build `/admin/prospects` UI and link it from `AdminShell`**
  - Add `{ href: "/admin/prospects", label: "Prospects", icon: Compass, exact: false }` to `components/admin/AdminShell.tsx`.
  - Create `app/admin/(protected)/prospects/page.tsx` (explicit `requireAdminPageSession()`, passing server boolean flags `geminiConfigured` and `resendConfigured` only).
  - Create `components/admin/ProspectsWorkspace.tsx` + `.module.css` and `components/admin/ProspectDetailDrawer.tsx` + `.module.css` reusing shared components (`SurfaceCard`, `FormField`, `SelectField`, `TextAreaField`, `AppButton`, `StatusBadge`, `StateView`, `useDialogFocusTrap`) with zero Tailwind and responsive `360px` to `1440px` layouts:
    - Discovery card with `"Use my location"` (`navigator.geolocation`), typed location, sector, `Find Businesses`, readiness badges, honest unavailable banner when Gemini unset, Google Maps attribution line, unmodified clickable Maps links, and per-candidate `Save Lead` button (`Already saved` badge when deduped).
    - Pipeline list/cards with search, status filter, category filter, sort (`fit_desc`/`newest`/`oldest`), pagination, fit-score badge, and honest empty/loading/error states.
    - Detail/Outreach drawer with website gap signals, `Diagnose website`, `Generate AI drafts`, editable drafts/notes/status, `Open in WhatsApp` (`wa.me`), `Copy WhatsApp`, `Copy Email`, `Open in Email` (`mailto:`), `Send via Resend` (single human-approved click, disabled with clear hint when Resend unset), `Mark Contacted`, `Convert to Enquiry` (links to `/admin/enquiries/[id]`), and `Delete` confirmation.
  - *Done when:* `/admin/prospects` appears in `AdminShell` desktop and mobile drawer, supports all required UI states (loading, empty, error, success, disabled), always displays unmodified Google Maps links/attributions for discovery results, prevents bulk blasting, and never exposes secrets.

- [x] **Step 5: Update docs and run end-to-end verification + cleanup**
  - Update `README.md` to document the `prospects` table and RLS policy plus `/admin/prospects` env dependencies (`GEMINI_API_KEY`, optional `RESEND_API_KEY`).
  - Run `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm build`, and `pnpm audit --prod`.
  - Run live QA against production build + Supabase Postgres (temporary Node `.mjs` script in scratch dir, never printing secrets):
    - Auth/CSRF/`no-store` checks across all 7 `/api/admin/prospects*` routes (`401`/`403`).
    - SSRF guard checks against loopback (`127.0.0.1`), metadata (`169.254.169.254`), private IP (`10.0.0.1`), IPv6 loopback (`[::1]`), and `file://` URLs.
    - Full owner CRUD lifecycle: `POST /api/admin/prospects` (`201`), duplicate check (`409`), `GET` filter/pagination, `PATCH` status/drafts/notes, `POST /discover` & `/draft` honest `503` when `GEMINI_API_KEY` unset (or live call if set), `POST /send-email` honest `503` when Resend unset, `POST /convert` creating linked `enquiries` row + double-convert `409`, `DELETE` cleanup, and verifying `audit_events` rows.
    - Verify `Permissions-Policy` header includes `geolocation=(self)` and `.next/static/` secret scan has `0` leaks.
    - Clean up ALL temporary QA rows (`prospects`, converted `enquiries`, `audit_events`) so Supabase DB returns to clean state.
  - *Done when:* All static gates and live QA checks pass cleanly, zero secrets leak, Supabase DB is clean, and any unavailable browser/live-Gemini/live-Resend checks are reported honestly.

## Files / areas

- Updated: `lib/db/schema.ts`, `next.config.ts`, `components/admin/AdminShell.tsx`, `README.md`
- New migration: `drizzle/migrations/0002_*.sql` (and `drizzle/migrations/meta/`)
- New: `lib/validation/admin-prospects.ts`, `lib/security/safe-fetch.ts`, `lib/ai/prospecting.ts`, `lib/db/queries/admin-prospects.ts`
- New API routes: `app/api/admin/prospects/route.ts`, `app/api/admin/prospects/discover/route.ts`, `app/api/admin/prospects/[id]/route.ts`, `app/api/admin/prospects/[id]/diagnose/route.ts`, `app/api/admin/prospects/[id]/draft/route.ts`, `app/api/admin/prospects/[id]/send-email/route.ts`, `app/api/admin/prospects/[id]/convert/route.ts`
- New admin UI: `app/admin/(protected)/prospects/page.tsx`, `components/admin/ProspectsWorkspace.tsx`, `components/admin/ProspectsWorkspace.module.css`, `components/admin/ProspectDetailDrawer.tsx`, `components/admin/ProspectDetailDrawer.module.css`

## Data / contracts

- New table `prospects` (RLS enabled, zero `anon`/`authenticated` grants): matches `project-overview.md` exactly with `status` CHECK in `('discovered','draft_ready','contacted','replied','converted','skipped')`, `fit_score` CHECK `0..100`, FK `converted_enquiry_id -> enquiries.id ON DELETE SET NULL`, and indexes on `category`, `status`, `maps_url`, `normalized_domain`, `created_at`.
- `audit_events.entity_type = 'prospect'` for prospect create/update/diagnose/draft/email_sent/convert/delete.
- `Permissions-Policy`: `camera=(), microphone=(), geolocation=(self), payment=()`.
- No new npm dependencies (reuses installed `@google/genai@3.12.0`, `zod`, `drizzle-orm`, `pg`, `lucide-react`, and native `node:dns/promises` + `fetch`).

## Testing

- No unit test runner or browser test runner is configured in `AGENTS.md`.
- Static gates: `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm build`, `pnpm audit --prod`.
- Live E2E QA script in scratch dir covering auth/CSRF/`no-store`, SSRF blocking, CRUD/dedupe/convert/`audit_events`, unconfigured Gemini/Resend `503` honesty, `Permissions-Policy` header, bundle secret scan, and full DB cleanup.
- Browser visual QA across `360px` to `1440px` when Chrome DevTools debugging is available; otherwise reported honestly as unavailable.

## Notes for the AI

- Use `apiVersion: "v1beta"` when constructing the `GoogleGenAI` client for Google Maps Grounding on `interactions.create`, pass native `timeout_ms`, and set `store: false`.
- Treat all business descriptions, Maps snippets, and fetched website HTML strictly as untrusted data inside prompts; never inject raw HTML into React UI (plain text only).
- Reuse `useDialogFocusTrap` inside `ProspectDetailDrawer` for full keyboard accessibility (`Escape`, `Tab`/`Shift+Tab`, focus restoration).
- Never use em dashes (U+2014), en dashes (U+2013), or ellipsis characters (U+2026) in code, docs, or commits.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":19674,"specSha256":"170492f01827393815cc8fa789a9e39fabadec3d6e6bdafe3eb7f9a5fa21cea0","branch":"refs/heads/feature/admin-gemini-business-prospecting-personalized-outreach-studio-admin-prospects","head":"318630c557f5e3719ac9594742522e66ef4827d2","baseRef":"refs/heads/main","baseCommit":"08ce6110040873406c4cd16ff8d7ac9b0da6a6b6","sourceTree":"5c1c1d724752269547ab547608781e17fc617625","landing":"local-merge","absentOptional":[]} -->

## Findings

### 12/F-14 [P1] closed - Grounding attribution parser reads `source` instead of `url` and drops `place_citation` annotations

**File:** lib/ai/prospecting.ts:212-228; components/admin/ProspectsWorkspace.tsx:184-205
**Found:** 2026-12-26 by /audit independent current (scope: current; lens: quality, security)
**Why it matters:** In `@google/genai@3.12.0` (`node_modules/@google/genai/dist/node/node.d.ts:16213-16248, 22045-22073`), both `URLCitation` (`type: "url_citation"`) and `PlaceCitation` (`type: "place_citation"`) define `url?: string`, not `source`. `extractGroundingAttributions()` casts annotations to `{ source?: unknown; title?: unknown }` and reads `a.source`, so `searchAttributions` is always empty and `place_citation` annotations on `model_output` content are dropped. `ProspectsWorkspace.tsx` also ignores `data.searchAttributions` and hides `mapsAttributions` whenever `candidates.length === 0`.
**Suggested fix:** Read `url` (handling both `url_citation` and `place_citation` variants by `type`) in `extractGroundingAttributions()`, append `place_citation` entries with valid URLs to `mapsAttributions`, and render returned `mapsAttributions` and `searchAttributions` in `ProspectsWorkspace.tsx` even if candidate parsing yields fewer items.
**Resolution:** Verified in `cb2a986f4b2e8724fbdca029e4bcb952fe5b458a`. `lib/ai/prospecting.ts:193-224` handles `place_citation` (via `addPlace(a)`) and `url_citation` reading `url` (matching `PlaceCitation` at `node.d.ts:16213-16246` and `URLCitation` at `node.d.ts:22045-22067`). `components/admin/ProspectsWorkspace.tsx:419-457` renders `mapsAttributions` and `searchAttributions` outside the `candidates.length > 0` conditional.

### 12/F-15 [P1] closed - `discoverProspects` falls back to unverified model-generated `mapsUrl` when no grounded attribution matches

**File:** lib/ai/prospecting.ts:346-352
**Found:** 2026-12-26 by /audit independent current (scope: current; lens: security, quality)
**Why it matters:** `const safeMapsUrl = matchMapsUrlByName(item.businessName, mapsAttributions) ?? sanitizeHttpOrHttpsUrl(item.mapsUrl);` trusts an arbitrary `http://` or `https://` URL written by the model whenever `matchMapsUrlByName()` finds no match in `google_maps_result`. That breaks the Google Maps Grounding compliance rule requiring unmodified Maps links from real tool output and allows hallucinated or non-Maps URLs to be displayed and saved as Google Maps listings.
**Suggested fix:** Remove the fallback to `item.mapsUrl`. Only assign `mapsUrl` from verified `mapsAttributions` returned by the Google Maps Grounding tool (returning `null` when no grounded place matches).
**Resolution:** Verified in `cb2a986f4b2e8724fbdca029e4bcb952fe5b458a`. `lib/ai/prospecting.ts:327-328` assigns `safeMapsUrl` solely from `matchMapsUrlByName(item.businessName, mapsAttributions)` with no fallback to `item.mapsUrl`.

### 12/F-16 [P2] closed - `safe-fetch.ts` is vulnerable to DNS rebinding (TOCTOU) and misses unnormalized, IPv4-compatible, and NAT64 IPv6 addresses

**File:** lib/security/safe-fetch.ts:30-53,86-99,179-214
**Found:** 2026-12-26 by /audit independent current (scope: current; lens: security)
**Why it matters:** First, `validatePublicTargetUrl()` resolves DNS via `lookup()` separately from `fetch()`, creating a DNS-rebinding TOCTOU window where a domain with a short TTL can return a public IP during validation and a loopback/private/metadata IP when `fetch()` connects. Second, `isBlockedIpAddress()` only checks literal `"::"`, `"::1"`, and prefix `"::ffff:"`: verified in Node v26.10.0, unnormalized forms (`0:0:0:0:0:0:0:1`, `0:0:0:0:0:ffff:127.0.0.1`), deprecated IPv4-compatible IPv6 (`::127.0.0.1` / `::7f00:1`), and NAT64 (`64:ff9b::127.0.0.1` / `64:ff9b::7f00:1`) all bypass `isBlockedIpAddress()`. Third, 3xx redirect responses are not cancelled (`response.body?.cancel()`) before following the next hop. Risk is bounded to authenticated admin triggers rather than unauthenticated callers.
**Suggested fix:** Expand IPv6 addresses to canonical 8 hextets before checking blocked ranges (additionally blocking `::/96`, `64:ff9b::/96`, `64:ff9b:1::/48`, and private-embedded `2002::/16`), cancel unread redirect bodies before looping, and pin the validated IP on the outbound connection (for example via a custom `undici` `Agent` `connect.lookup` hook or `node:http`/`node:https` request preserving `Host` and TLS `servername`).
**Resolution:** Verified in `cb2a986f4b2e8724fbdca029e4bcb952fe5b458a`. `lib/security/safe-fetch.ts` expands IPv6 to 8 canonical hextets and blocks `::/96`, `::ffff:0:0/96` (for blocked IPv4), `64:ff9b::/96`, `64:ff9b:1::/48`, private-embedded `2002::/16`, `fc00::/7`, `fe80::/10`, and `ff00::/8`. Node v26.10.0 check passed 35 blocked IPs, 12 allowed IPs, and 12 blocked URLs (`SAFE_FETCH_UNIT_FAILURES=0`). `pinnedRequest()` pins `hostname: pinnedAddress` and `family: pinnedFamily` with `Host` and TLS `servername`, and destroys 3xx/non-HTML bodies cleanly. Minor follow-ups recorded under `F-25`.

### 12/F-17 [P2] closed - Concurrent `create` and `convert` requests can bypass dedupe and double-convert guards

**File:** lib/db/queries/admin-prospects.ts:255-282,606-672; drizzle/migrations/0002_ambiguous_silver_fox.sql:33-34; drizzle/migrations/0003_parallel_fenris.sql
**Found:** 2026-12-26 by /audit independent current (scope: current; lens: quality, performance)
**Why it matters:** `createAdminProspect()` checks for duplicates with a non-locking `SELECT ... LIMIT 1` under `READ COMMITTED` and `prospects_maps_url_idx` / `prospects_normalized_domain_idx` are non-unique indexes, so concurrent saves of the same lead can insert duplicates. Similarly, `convertProspectToEnquiry()` reads `convertedEnquiryId` without `FOR UPDATE` and updates the prospect without `WHERE converted_enquiry_id IS NULL`, so two concurrent convert calls can both create `enquiries` rows and leave an orphan.
**Suggested fix:** Add partial unique indexes on `maps_url` (`WHERE maps_url IS NOT NULL`) and `normalized_domain` (`WHERE normalized_domain IS NOT NULL`) and map Postgres `23505` to `DuplicateProspectError`. In `convertProspectToEnquiry()`, lock the prospect row with `.for("update")` or guard the update with `isNull(prospects.convertedEnquiryId)` and throw `AlreadyConvertedProspectError` if no row updates.
**Resolution:** Verified in `318630c557f5e3719ac9594742522e66ef4827d2`. Partial unique indexes `prospects_maps_url_unique_idx` and `prospects_normalized_domain_unique_idx` are defined in `lib/db/schema.ts:254-259`, generated in `drizzle/migrations/0003_parallel_fenris.sql`, and registered in `drizzle/migrations/meta/_journal.json` (`idx: 3`) with matching `0003_snapshot.json`. `handleDbError()` maps `23505` to `DuplicateProspectError` for both `create` and `update` (`lib/db/queries/admin-prospects.ts:156`), and `convertProspectToEnquiry()` uses `.for("update")` plus `isNull(prospects.convertedEnquiryId)` (`lib/db/queries/admin-prospects.ts:641-689`).

### 12/F-18 [P2] closed - Client bundle imports `lib/validation/admin-prospects.ts` (and server validation schemas) into `/admin/prospects`

**File:** components/admin/ProspectsWorkspace.tsx:9; components/admin/ProspectDetailDrawer.tsx:20-23
**Found:** 2026-12-26 by /audit independent current (scope: current; lens: performance, quality)
**Why it matters:** Both `"use client"` components import `PROSPECT_STATUS_LABELS` and `buildProspectWhatsappUrl` from `lib/validation/admin-prospects.ts`, which imports `zod` and defines all server validation schemas at top level. Verified in `.next/static/chunks/2l4nw5_kaoy_2.js` (30,698 bytes): server-only validation messages (`"Invalid prospect identifier."`, `"Business name must be at least"`, `"Enter a city, area"`) are bundled into the browser chunk. This mirrors `F-08`.
**Suggested fix:** Move `PROSPECT_STATUS_LABELS`, `buildProspectWhatsappUrl`, and any client-shared helpers into a zero-dependency `lib/config/prospects.ts` module and import them from there in both client components and `lib/validation/admin-prospects.ts`.
**Resolution:** Verified in `cb2a986f4b2e8724fbdca029e4bcb952fe5b458a`. `lib/config/prospects.ts` has zero external imports, both client components import from `@/lib/config/prospects`, and `.next/static/chunks/0jv89kwpxu8lj.js` (28,314 bytes) contains zero Zod internals or validation error strings (`has_Invalid_prospect_id=False`, `has_Business_name_min=False`, `has_Enter_a_city=False`, `has_zod_too_small=False`). Separate `lib/db/schema.ts` import of `PROSPECT_STATUSES` is tracked as `F-24`.

### 12/F-19 [P2] closed - `convertProspectToEnquiry` inserts synthetic email `pending@tolulopebuilds.local` when prospect has no email

**File:** lib/db/queries/admin-prospects.ts:624-631
**Found:** 2026-12-26 by /audit independent current (scope: current; lens: quality)
**Why it matters:** When converting a prospect with `email === null` (common for Maps-discovered businesses that only list a phone or website), `convertProspectToEnquiry()` writes `"pending@tolulopebuilds.local"` into `enquiries.email`. That fabricates a fake email address in `/admin/enquiries` instead of keeping missing data honest.
**Suggested fix:** Require a real email address before converting (returning `400` with a clear message), or make `enquiries.email` nullable for outbound-converted rows so the UI displays `"No email recorded"` honestly. Obtain explicit owner approval before keeping any synthetic sentinel value.
**Resolution:** Verified in `cb2a986f4b2e8724fbdca029e4bcb952fe5b458a`. `lib/db/queries/admin-prospects.ts:650-653` throws `MissingProspectEmailError` when `existing.email?.trim()` is empty, `app/api/admin/prospects/[id]/convert/route.ts:51-56` returns `400`, and no reference to `pending@tolulopebuilds.local` remains in source or `.next/static/`.

### 12/F-20 [P3] closed - `getExistingProspectKeys()` performs an unbounded full-table scan on every discovery request

**File:** lib/db/queries/admin-prospects.ts:218-241; app/api/admin/prospects/discover/route.ts:86-91
**Found:** 2026-12-26 by /audit independent current (scope: current; lens: performance)
**Why it matters:** Every `POST /api/admin/prospects/discover` loads all `maps_url` and `normalized_domain` rows from `prospects` with no filter or limit just to badge up to 10 candidates.
**Suggested fix:** Pass the candidate `mapsUrls` and `domains` into `getExistingProspectKeys()` and filter with `inArray(...)` so Postgres uses the existing indexes.
**Resolution:** Verified in `cb2a986f4b2e8724fbdca029e4bcb952fe5b458a`. `getExistingProspectKeys()` (`lib/db/queries/admin-prospects.ts:235-272`) short-circuits on empty inputs and filters with `inArray(prospects.mapsUrl, ...)` and `inArray(prospects.normalizedDomain, ...)`.

### 12/F-21 [P3] closed - Minor prospecting workflow, validation, and duplication issues

**File:** components/admin/ProspectDetailDrawer.tsx:188-221,313-321; components/admin/ProspectsWorkspace.tsx:136-138,494-505; lib/validation/admin-prospects.ts:127-135; lib/ai/prospecting.ts:167-210
**Found:** 2026-12-26 by /audit independent current (scope: current; lens: quality, performance)
**Why it matters:** `handleDraft()` does not persist edited `opportunitySummary` or `websiteUrl` before calling `POST .../draft` (unlike `handleDiagnose()`). `copyText()` leaves a `setTimeout` active after unmount. Searching in `ProspectsWorkspace.tsx` fires a request on every keystroke without debouncing (though `AbortController` prevents stale overwrites). Deleting a saved prospect leaves `alreadySaved: true` on its discovery card. `discoverProspectsSchema` allows `latitude` without `longitude` (or vice versa). `extractGroundingAttributions()` duplicates the `google_maps_result` loop for a non-array branch even though `GoogleMapsResultStep.result` is typed `Array<GoogleMapsResult>` (`node.d.ts:9558`).
**Suggested fix:** Save unsaved `opportunitySummary`/`websiteUrl` edits before drafting (or warn clearly), clear the clipboard timeout on unmount, debounce search input (~250ms), reset matching candidate `alreadySaved` state on delete, add a `.refine()` enforcing paired `latitude`/`longitude`, and remove the dead non-array `google_maps_result` branch.
**Resolution:** Verified in `cb2a986f4b2e8724fbdca029e4bcb952fe5b458a`: `handleDraft()` persists edited `websiteUrl`/`opportunitySummary` before drafting (`ProspectDetailDrawer.tsx:188-206`), `copyTimerRef` is cleared on unmount (`ProspectDetailDrawer.tsx:86-92`), search input is debounced 250ms (`ProspectsWorkspace.tsx:90-98`), `onDeleted` clears `alreadySaved` on matching candidates (`ProspectsWorkspace.tsx:563-578`), `discoverProspectsSchema` enforces paired coordinates via `.refine()` (`lib/validation/admin-prospects.ts:94-100`), and the dead non-array `google_maps_result` branch is removed (`lib/ai/prospecting.ts:183-191`). Note: follow-up stale-state on failed draft/diagnose is tracked under `F-25`.

### 12/F-22 [P1] closed - Migration `0003_prospects_unique_dedupe.sql` is omitted from Drizzle `_journal.json` and `lib/db/schema.ts`

**File:** drizzle/migrations/meta/_journal.json:1-34; drizzle/migrations/0003_parallel_fenris.sql:1-2; lib/db/schema.ts:254-259
**Found:** 2026-12-26 by /audit independent current (scope: current; lens: quality, security)
**Why it matters:** `pnpm db:migrate` invokes `drizzle-kit migrate`, which executes only entries listed in `drizzle/migrations/meta/_journal.json`. `_journal.json` currently stops at `idx: 2` (`0002_ambiguous_silver_fox`), and there is no `0003_snapshot.json` or `uniqueIndex(...)` definition in `lib/db/schema.ts`. On any clean, preview, or production database migrated with `pnpm db:migrate`, the partial unique indexes (`prospects_maps_url_unique_idx` and `prospects_normalized_domain_unique_idx`) are silently skipped, leaving the concurrent duplicate-insert race unguarded. Subsequent `pnpm db:generate` runs will also drift from the hand-written SQL file.
**Suggested fix:** Declare `uniqueIndex("prospects_maps_url_unique_idx").on(table.mapsUrl).where(sql\`${table.mapsUrl} IS NOT NULL\`)` and `uniqueIndex("prospects_normalized_domain_unique_idx").on(table.normalizedDomain).where(sql\`${table.normalizedDomain} IS NOT NULL\`)` in `lib/db/schema.ts`, register `0003_prospects_unique_dedupe` in `drizzle/migrations/meta/_journal.json` with a matching snapshot (or regenerate cleanly via `pnpm db:generate` against the current snapshot), and verify `pnpm db:migrate` runs without error or skipped migrations.
**Resolution:** Verified in `318630c557f5e3719ac9594742522e66ef4827d2`. Unregistered `0003_prospects_unique_dedupe.sql` was removed and replaced with official Drizzle migration `drizzle/migrations/0003_parallel_fenris.sql` creating both partial unique indexes (`prospects_maps_url_unique_idx`, `prospects_normalized_domain_unique_idx`). `drizzle/migrations/meta/_journal.json` registers `idx: 3` (`0003_parallel_fenris`), `0003_snapshot.json` chains `prevId` to `0002_snapshot.json` (`b8789005-fe7f-4001-bcf4-15dfd0abb173`) and records both `isUnique: true` partial indexes, and `lib/db/schema.ts:254-259` matches them via `uniqueIndex(...).where(isNotNull(...))`.

### 12/F-23 [P2] closed - `updateAdminProspect` does not map Postgres `23505` to `DuplicateProspectError` (`409`)

**File:** lib/db/queries/admin-prospects.ts:156; app/api/admin/prospects/[id]/route.ts:147-152
**Found:** 2026-12-26 by /audit independent current (scope: current; lens: quality)
**Why it matters:** When `prospects_normalized_domain_unique_idx` is active, editing a prospect's `websiteUrl` to match another saved prospect's `normalized_domain` raises Postgres error `23505`. `handleDbError()` only maps `23505` to `DuplicateProspectError` when `context === "create"`, and `PATCH /api/admin/prospects/[id]` does not catch `DuplicateProspectError`, so the client receives a `500` instead of an honest `409`.
**Suggested fix:** Check `if (code === "23505" && (context === "create" || context === "update"))` in `handleDbError()` and catch `DuplicateProspectError` in `app/api/admin/prospects/[id]/route.ts` `PATCH` to return `409`.
**Resolution:** Verified in `318630c557f5e3719ac9594742522e66ef4827d2`. `lib/db/queries/admin-prospects.ts:156` checks `context === "create" || context === "update"` and `app/api/admin/prospects/[id]/route.ts:147-152` catches `DuplicateProspectError` in `PATCH` and returns `409`. Unnecessary catches added to `GET` and `DELETE` are tracked separately as `F-26`.

### 12/F-24 [P2] closed - Admin client components pull `drizzle-orm` into shared browser chunk via `lib/db/schema.ts`

**File:** components/admin/ProspectsWorkspace.tsx:7-11; components/admin/ProspectDetailDrawer.tsx:20-25
**Found:** 2026-12-26 by /audit independent current (scope: current; lens: performance, quality)
**Why it matters:** Both client components import the runtime array `PROSPECT_STATUSES` from `@/lib/db/schema`. Verified in `.next/static/chunks/42e5ofrdcrwq5.js` (38,208 bytes, referenced by `/admin/prospects`, `/admin/projects`, `/admin/enquiries`, and `/admin/enquiries/[id]`): the browser chunk contains `drizzle-orm`, `enquiries_status_check`, `prospects_status_check`, and `site_settings_singleton`. (The same pattern also exists in `components/admin/ProjectsWorkspace.tsx:13` and `components/admin/ProjectFormModal.tsx:18` for `PROJECT_TYPES`.)
**Suggested fix:** Move `PROSPECT_STATUSES` and `ProspectStatus` into zero-dependency `lib/config/prospects.ts` and re-export them from `lib/db/schema.ts` so client components do not import `lib/db/schema.ts` at runtime.
**Resolution:** Verified in `318630c557f5e3719ac9594742522e66ef4827d2`. `PROSPECT_STATUSES` and `ProspectStatus` moved into zero-dependency `lib/config/prospects.ts` and re-exported by `lib/db/schema.ts:32-37`. Both `ProspectsWorkspace.tsx` and `ProspectDetailDrawer.tsx` import `PROSPECT_STATUSES` from `@/lib/config/prospects` (type-only `WebsiteSignals` from `lib/db/schema.ts`). `.next/static/chunks/0d_qwwjpkic57.js` (`drizzle-orm`) is no longer referenced by `/admin/prospects` (only by `/admin/enquiries`, `/admin/enquiries/[id]`, and `/admin/projects` due to pre-existing `PROJECT_TYPES` imports outside Feature 12).

## Independent review

**Status:** passed
**Target commit:** 318630c557f5e3719ac9594742522e66ef4827d2
**Base commit:** 08ce6110040873406c4cd16ff8d7ac9b0da6a6b6
**Base ref:** refs/heads/main
**Spec hash:** 170492f01827393815cc8fa789a9e39fabadec3d6e6bdafe3eb7f9a5fa21cea0
**Prepared by:** antigravity
**Builder model:** unknown (runtime did not expose exact model)
**Requested reviewer:** antigravity
**Requested model:** unknown (runtime did not expose exact model)
**Requested execution:** automatic
**Requested at:** 2026-12-26T21:29:30Z
**Workflow:** regular
**Check required:** no
**Reviewer adapter:** antigravity
**Reviewer model:** unknown (runtime did not expose exact model)
**Reviewer context:** fresh subagent
**Actual execution:** automatic
**Reviewed at:** 2026-12-26T21:31:27Z
**Scope:** current
**Lenses:** quality, security, performance, tests
**Verdict:** passed
**Check result:** not-required

## Handoff

Review the active spec and the complete `08ce6110040873406c4cd16ff8d7ac9b0da6a6b6..318630c557f5e3719ac9594742522e66ef4827d2` delta in a fresh
session or isolated subagent without the builder conversation. Run all Audit lenses from scratch.
Run Check when required above. Do not edit product code, accept findings, or
reuse the existing findings as the review scope.

## Commands

- `git rev-parse HEAD` / `git merge-base refs/heads/main 318630c557f5e3719ac9594742522e66ef4827d2` / SHA-256 `blueprint/context/current-feature.md`: pass (exact target, base, and spec hash match; only `blueprint/context/review.md` dirty)
- `pnpm exec tsc --noEmit`: pass (`TSC_EXIT=0`)
- `pnpm lint`: pass (`LINT_EXIT=0`)
- Banned punctuation scan (U+2014, U+2013, U+2026) across complete delta: pass (`BANNED_PUNCT_COUNT=0`)
- `.next/static/` secret and bundle-leak scan (4 `.env.local` secrets checked without printing values, plus regex patterns): pass (0 secret values leaked; `/admin/prospects` excludes `0d_qwwjpkic57.js` `drizzle-orm` chunk; `GEMINI_API_KEY` label in `27-afnoqvx0bh.js` is UI instruction text only)
- Drizzle snapshot/journal integrity check (`0002_snapshot.json` -> `0003_snapshot.json` -> `_journal.json`): pass (`prevId` matches, `idx: 3` `0003_parallel_fenris` registered with both partial unique indexes)
- Unit tests: unavailable (no unit test runner declared in `AGENTS.md`)
- Browser tests: unavailable (no browser test runner declared in `AGENTS.md`)

## Evidence

- Reviewed complete `08ce6110040873406c4cd16ff8d7ac9b0da6a6b6..318630c557f5e3719ac9594742522e66ef4827d2` delta across all four lenses (`quality`, `security`, `performance`, `tests`): all 7 `/api/admin/prospects*` route handlers, `app/admin/(protected)/prospects/page.tsx`, `lib/db/schema.ts`, `lib/db/queries/admin-prospects.ts`, `lib/security/safe-fetch.ts`, `lib/ai/prospecting.ts`, `lib/config/prospects.ts`, `lib/validation/admin-prospects.ts`, `components/admin/ProspectsWorkspace.tsx`, `components/admin/ProspectDetailDrawer.tsx`, `components/admin/AdminShell.tsx`, `next.config.ts`, `README.md`, and Drizzle migrations `0002` and `0003`.
- Verified `F-22`: `drizzle/migrations/0003_prospects_unique_dedupe.sql` removed and replaced with official Drizzle migration `0003_parallel_fenris.sql`, registered at `idx: 3` in `_journal.json` with matching `0003_snapshot.json` and `lib/db/schema.ts:254-259` `uniqueIndex(...).where(isNotNull(...))`.
- Verified `F-17` and `F-23`: `handleDbError()` maps `23505` to `DuplicateProspectError` for both `create` and `update` (`lib/db/queries/admin-prospects.ts:156`), `PATCH /api/admin/prospects/[id]` returns `409`, and `convertProspectToEnquiry()` locks rows with `.for("update")` and guards with `isNull(prospects.convertedEnquiryId)`.
- Verified `F-24`: `PROSPECT_STATUSES` moved to zero-dependency `lib/config/prospects.ts`; `.next/static/chunks/0d_qwwjpkic57.js` (`drizzle-orm`) is no longer referenced by `/admin/prospects`.
- Verified security controls: `requireAdminApiSession()`, `assertSameOrigin` on all mutations, `Cache-Control: no-store`, body size caps, SSRF IPv4/IPv6 expansion plus socket-pinned connections in `lib/security/safe-fetch.ts`, unmodified grounded Google Maps URLs only in `lib/ai/prospecting.ts`, and `Permissions-Policy: camera=(), microphone=(), geolocation=(self), payment=()` in `next.config.ts`.
- Verified `F-25` partial repairs: `handleConvert()` pre-PATCHes unsaved `email` and `opportunitySummary` (`ProspectDetailDrawer.tsx:303-325`), `safe-fetch.ts:210` checks `contentType.toLowerCase().includes("html")`, and `README.md:59` documents `/admin/prospects` under `GEMINI_API_KEY`. Remaining P3 sub-items documented in `findings.md`.
- Zero P0 or P1 findings remain `open` or `fixed`.

## Findings

- Closed this pass: `F-17` (P2), `F-22` (P1), `F-23` (P2), `F-24` (P2)
- Moved from `fixed` to `open` (partial repair, P3 non-blocking): `F-25` (P3)
- Added this pass: `F-26` (P3, dead `DuplicateProspectError` catch blocks in `GET` and `DELETE` of `app/api/admin/prospects/[id]/route.ts`)
- Preserved untouched: `F-04` to `F-13` (`open`), `F-14` to `F-16` and `F-18` to `F-21` (`closed`)

## Remaining risk

- No unit test runner is configured in `AGENTS.md` (unit tests unavailable for `safe-fetch.ts`, `lib/config/prospects.ts`, `lib/validation/admin-prospects.ts`, and `lib/ai/prospecting.ts` parsers).
- No browser test runner is configured in `AGENTS.md` (browser tests unavailable for `/admin/prospects` drawer, focus trap, and responsive layouts).
- Live `pnpm db:migrate`, live `pnpm build`, live Gemini API discovery/drafting, and live Resend email sending were not executed during this read-only audit pass (`.next/static/` scan inspected the existing build dated `2026-12-26T21:28:50.671Z`).
- Reviewer model is `unknown (runtime did not expose exact model)`, so Blueprint cannot confirm whether a different model than the builder ran the review.
- Pre-existing admin chunks `/admin/enquiries`, `/admin/enquiries/[id]`, and `/admin/projects` still load `0d_qwwjpkic57.js` (`drizzle-orm`) via `PROJECT_TYPES` imports outside Feature 12, and public routes still load `0wrci9s5uervz.js` (`F-08`).
- Remaining P3 items under `F-25` and `F-26` stay open for follow-up.

## Try it now

1. Start `pnpm dev`, sign in at `http://localhost:3000/admin/login`, and open **Prospects** (`/admin/prospects`).
2. Confirm the **Gemini not configured** / **Resend optional** readiness badges and honest empty state in **Saved pipeline (0)**.
3. Add server-only `GEMINI_API_KEY` (and optionally `RESEND_API_KEY` + `RESEND_FROM_EMAIL`) to `.env.local`, restart `pnpm dev`, click **Use my location** (or type a city) + sector, click **Find Businesses**, inspect the unmodified Google Maps attribution links, click **Save Lead**, open it in the drawer, run **Diagnose website**, **Generate AI drafts**, and test **Open in WhatsApp** / **Copy** / **Convert to Enquiry**.
