# Feature: Public Gemini AI Solution Finder & 1-Click /contact Scope Handoff

**From build-plan:** feature 11
**Build attempt:** 1
**Branch:** feature/public-gemini-ai-solution-finder-1-click-contact-scope-handoff
**Status:** verified

## Goal

Give prospective clients a fast, grounded, light-first interactive **AI Solution Finder** on `/` and `/services/ai-solutions` powered by the official `@google/genai` SDK (`gemini-helium`, server-only `GEMINI_API_KEY`, Interactions API, `store: false`, strict structured JSON output) that turns a visitor's operational bottleneck into a practical 3-point website/automation/AI/app blueprint and pre-fills `/contact` in one click.

## Design reference

- `blueprint/reference/design-system.png` and `blueprint/reference/home.png` (locked light-first `#FFFFFF` / `#F7F6FB` surfaces, `#17152B` ink, restrained `#6554D9` purple accent, `Inter` font).
- Reuse existing shared components (`Section`, `SectionHeader`, `SurfaceCard`, `FormField`, `SelectField`, `TextAreaField`, `AppButton`, `StatusBadge`, `StateView`, `EditorialReveal`, `HoverLift`). No Tailwind CSS.

## Requirements

Exact lines copied from `blueprint/build-plan.md`, `blueprint/context/project-overview.md`, and `blueprint/project-plan.md`:

- `Integrate @google/genai (GEMINI_API_KEY server-only) with a rate-limited, Zod-validated POST /api/ai/solution-finder endpoint and an interactive light-first AiSolutionFinder section on / and /services/ai-solutions that recommends a grounded 3-point website/automation/AI/app blueprint for a visitor's bottleneck and pre-fills /contact in one click.` (build-plan item 11)
- `POST /api/contact and POST /api/ai/solution-finder enforce body size caps (lib/security/body.ts), Zod validation, honeypots, sliding-window IP rate limits, prompt-injection containment (strict structured JSON output, no tool or DB write access from public AI calls), and redacted error responses.` (project-overview Usage model)
- `Explicit non-goals: Open-ended general-purpose public AI chat widget, ... money/budget fields on /contact` (project-overview Usage model)
- `Avoid generic AI cliches ("revolutionising the future", "cutting-edge solutions", "one-stop solution", "unlock your potential", robot stock art, or glowing neon dark-mode tropes). Show AI through concrete, grounded business workflows.` (project-plan Brand voice and honesty rules)
- `Never fabricate clients, testimonials, client logos, reviews, revenue or performance metrics, company history, awards, office addresses, placeholder social links, or fake phone numbers.` (project-plan Brand voice and honesty rules)

Model substitution note (from installed `gemini-api-dev` skill):
- Older `build-plan.md` / `project-overview.md` text referenced `gemini-2.5-flash`, which is **legacy and deprecated**. Per the installed `gemini-api-dev` skill, use **`gemini-helium`** via the modern Interactions API (`ai.interactions.create`, `store: false`, `response_format` JSON schema) with `@google/genai` >= `3.8.0`.

Applicable recorded decisions from `blueprint/context/decisions.md`:

- `[1-7] Compulsory design references: Every page and interface build must use reference images stored in blueprint/reference/.`
- `[1-7] Compulsory reusable components: Build shared reusable layout, navigation, section, card, button, badge, form, table/list, and state components once and reuse them across all public and admin pages for visual and functional consistency. Avoid one-off duplicated page UI.`
- `[1-7] Styling stack: Follow TOLULOPEBUILDS_WEBSITE_GUIDE.md strictly - do not use Tailwind CSS.`
- `[4, 5] Contact form budget field: Do not put money or budget ranges on the public /contact enquiry form ("Dont put money").`

## In scope

- Installing `@google/genai` (`>= 3.8.0`) as a runtime dependency in `package.json`.
- Adding `getAiFinderRateLimiter()` to `lib/security/rate-limit.ts` (sliding window: `6` requests per `15 * 60 * 1000` ms per IP, bounded `maxEntries: 2000`).
- Creating `lib/validation/ai-solution-finder.ts` with:
  - Input Zod schema (`sector`, `bottleneck`, optional `currentSetup`, optional `website` honeypot) and `MAX_AI_FINDER_BODY_BYTES = 4 * 1024`.
  - Output Zod schema (`recommendedService` constrained to `CONTACT_SERVICE_OPTIONS`, `headline`, `summary`, `blueprint` tuple/array of exactly 3 `{ title, action, whyItHelps }` items, `aiHonestyNote`, `suggestedBrief`).
  - JSON Schema export matching the output schema for Gemini `response_format`.
- Creating server-only `lib/ai/solution-finder.ts`:
  - Uses `new GoogleGenAI({ apiKey })` reading `process.env.GEMINI_API_KEY` strictly server-side (never hardcoded, never `NEXT_PUBLIC_`).
  - Uses `ai.interactions.create({ model: "gemini-helium", store: false, system_instruction, input, response_format: { type: "text", mime_type: "application/json", schema } })`.
  - Prompt-injection containment: strict system instruction framing visitor input as untrusted data, zero tools, zero DB access, forbids pricing/budget quotes, fake metrics, or off-topic instructions.
  - Parses and validates model output with Zod before returning; returns typed result (`ok` | `not_configured` | `provider_error` | `invalid_output` | `timeout`) with redacted error logging (no API key, no full user text).
  - Enforces a `15000ms` timeout guard.
- Creating `POST /api/ai/solution-finder` (`app/api/ai/solution-finder/route.ts`):
  - `Cache-Control: no-store` on every response.
  - Enforces body limit (`413`), sliding-window IP rate limit (`429` + `Retry-After`), JSON parsing (`400`), honeypot rejection (`400` without calling Gemini), Zod input validation (`400` + `fieldErrors`).
  - Returns `503` (with honest fallback message directing visitor to `/contact`, never fake AI output) when `GEMINI_API_KEY` is missing or provider fails/times out.
  - Returns `200` `{ success: true, result }` when valid blueprint is generated.
- Creating `components/sections/AiSolutionFinder.tsx` and `AiSolutionFinder.module.css`:
  - Light-first 1-step scoping interface (not a free-form chat widget) with Sector selector, Bottleneck textarea, optional current setup input, isolated honeypot, accessible labels/errors, honest AI disclosure note, all 5 interface states (idle, loading, error with `/contact` fallback, success with 3-point blueprint + `aiHonestyNote` + `recommendedService` badge + reset button, disabled while running).
  - 1-click **`Start This Project`** handoff button linking to `/contact?service=<encoded>&description=<encoded>` (plain text, capped length).
- Mounting `<AiSolutionFinder />` on `app/page.tsx` (right after `<AiOperationsSection />`) and on `app/services/[slug]/page.tsx` when `service.slug === "ai-solutions"`.
- Updating `app/contact/page.tsx` and `components/forms/ContactForm.tsx` to accept optional `initialDescription` from URL `searchParams.description` (sanitized plain text, capped at `1500` chars, never auto-submitted, with a subtle inline note that the draft was pre-filled from the AI Solution Finder).
- Documenting server-only `GEMINI_API_KEY` in `.env.example` and `README.md`.

## Out of scope

- Open-ended multi-turn public chat widget.
- Persisting anonymous visitor prompts or AI blueprints in Supabase Postgres.
- Admin `/admin/prospects` prospecting studio, Google Maps Grounding, or Google Search Grounding (Feature 12).
- Budget/money estimates or fixed-price quotes in prompts, outputs, or `/contact`.
- Fabricating fake blueprint responses when `GEMINI_API_KEY` is absent or failing.
- Fixing unrelated open P3 findings `F-04` to `F-07`.

## Build loop

Per `blueprint/config.json`:
- `workflow.stepReview`: `feature` (build all ordered steps cleanly on the feature branch, verify each step, and present one complete review packet before `/complete`).
- `workflow.checkpointCommits`: `disabled` (no automatic step commits; `/complete` creates the final work commit).

## Build steps

- [x] **Step 1: Install `@google/genai`, add rate limiter, validation schemas, and server-only Gemini helper**
  - Install `@google/genai` (`pnpm add @google/genai`) and verify `package.json` version is `>= 3.8.0`.
  - Add `getAiFinderRateLimiter()` (`limit: 6`, `windowMs: 15 * 60 * 1000`, `maxEntries: 2000`) to `lib/security/rate-limit.ts`.
  - Create `lib/validation/ai-solution-finder.ts` exporting `AI_FINDER_SECTORS`, `MAX_AI_FINDER_BODY_BYTES = 4 * 1024`, `MAX_HANDOFF_DESCRIPTION_CHARS = 1500`, `aiFinderInputSchema`, `aiFinderResultSchema` (requiring `recommendedService` in `CONTACT_SERVICE_OPTIONS`, exactly 3 blueprint steps, `aiHonestyNote`, `suggestedBrief`), `AI_FINDER_RESPONSE_JSON_SCHEMA`, and `extractAiFinderFieldErrors()`.
  - Create `lib/ai/solution-finder.ts` exporting `isGeminiConfigured()` and `generateSolutionBlueprint(input)` using `GoogleGenAI` + `ai.interactions.create` (`model: "gemini-helium"`, `store: false`, strict prompt-injection containment system instruction, zero tools, JSON `response_format`, `15000ms` timeout, Zod validation of parsed output, redacted error logging).
  - *Done when:* `@google/genai` (`>= 3.8.0`) is installed; `lib/ai/solution-finder.ts` returns `{ ok: false, reason: "not_configured" }` gracefully when `GEMINI_API_KEY` is unset; invalid/prompt-injected inputs fail Zod or stay strictly constrained to the JSON output schema; zero keys are hardcoded or prefixed with `NEXT_PUBLIC_`.

- [x] **Step 2: Build guarded `POST /api/ai/solution-finder` route**
  - Create `app/api/ai/solution-finder/route.ts` with `Cache-Control: no-store`.
  - Enforce `readUtf8BodyWithLimit(request, MAX_AI_FINDER_BODY_BYTES)` (`413`), `getAiFinderRateLimiter().check(getClientIpKey(request.headers))` (`429` + `Retry-After`), JSON parse (`400`), honeypot check (`400` without calling Gemini), and `aiFinderInputSchema.safeParse()` (`400` + `fieldErrors`).
  - Call `generateSolutionBlueprint(parsed.data)`: return `200` `{ success: true, result }` on success, `503` with safe fallback message on `not_configured` / `provider_error` / `invalid_output`, and `504` on `timeout`.
  - *Done when:* Oversized bodies return `413`, rate-limited IPs return `429` with `Retry-After`, invalid payloads return `400` with `fieldErrors`, filled honeypot returns `400` without invoking Gemini, missing `GEMINI_API_KEY` returns honest `503` (never fake data), and all responses include `Cache-Control: no-store`.

- [x] **Step 3: Build light-first `AiSolutionFinder` component and mount on `/` and `/services/ai-solutions`**
  - Create `components/sections/AiSolutionFinder.tsx` and `AiSolutionFinder.module.css` using centralized CSS tokens and shared UI/form/motion primitives (zero Tailwind, zero dark-mode robot hype).
  - Support `defaultSector` / `compact` props if helpful for embedding on `/services/ai-solutions`.
  - Render all 5 states cleanly: idle form (Sector, Bottleneck, optional current setup, visually isolated honeypot), loading (`disabled`, `aria-busy`, spinner/label), error (`role="alert"` + direct `Start a Project` link to `/contact`), success (3-point numbered blueprint cards, `recommendedService` `StatusBadge`, `aiHonestyNote`, **`Start This Project`** button linking to `/contact?service=<encoded>&description=<encoded>`, and **`Try Another Scenario`** reset button), and disabled controls during submission.
  - Include concise honest disclosure note that output is an initial Gemini scoping suggestion with no pricing promises and direct founder review.
  - Export from `components/sections/index.ts`, mount on `app/page.tsx` right after `<AiOperationsSection />`, and mount on `app/services/[slug]/page.tsx` when `service.slug === "ai-solutions"`.
  - *Done when:* `/` and `/services/ai-solutions` render `AiSolutionFinder` cleanly in the light-first editorial palette across `360px` to `1440px`, client validation highlights missing/short fields accessibly, unconfigured/error API states show an honest fallback with a working `/contact` link, and success renders the 3-point blueprint with a working 1-click `/contact` scope handoff link.

- [x] **Step 4: Wire 1-click `/contact` scope pre-fill and update docs**
  - Update `app/contact/page.tsx` (`searchParams` accepts optional `description?: string | string[]`) and pass `initialDescription` to `ContactForm`.
  - Update `components/forms/ContactForm.tsx` to accept `initialDescription?: string`, safely slice/trim plain text to `MAX_HANDOFF_DESCRIPTION_CHARS` (`1500`), pre-fill `projectDescription` (never auto-submit, never inject HTML), and show a subtle info note when pre-filled from the AI Solution Finder (`"Pre-filled from your AI Solution Finder blueprint. Review and edit any details before submitting."`).
  - Update `.env.example` and `README.md` to document server-only `GEMINI_API_KEY` (never `NEXT_PUBLIC_`).
  - *Done when:* Opening `/contact?service=AI%20assistant%20%2F%20chatbot&description=Test%20scope` pre-selects the valid service, populates the project description textarea with plain text, displays the subtle review note, ignores invalid service strings safely, caps overly long descriptions at `1500` chars, and never introduces any money/budget field.

- [x] **Step 5: Verify build, API guardrails, bundle secret scan, and routes**
  - Run `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm build`, and `pnpm audit --prod`.
  - Run live QA against production build (temporary Node `.mjs` script in artifact scratch dir, killed in `finally`):
    - `POST /api/ai/solution-finder`: oversized body (`413`), invalid JSON (`400`), short bottleneck/invalid sector (`400` + `fieldErrors`), honeypot filled (`400`), valid request with unconfigured/missing key (`503` honest fallback, `Cache-Control: no-store`), and rate limit trigger (`429` + `Retry-After` on 7th request).
    - If `GEMINI_API_KEY` is present in `.env.local`, also verify 1 real live blueprint call against `gemini-helium` returning valid 3-point Zod-matching JSON; if absent, report clearly as not exercised.
    - Verify `/`, `/services/ai-solutions`, and `/contact?service=...&description=...` return HTTP `200` and render expected markup (including plain-text escaping of `<script>` in `description`!).
    - Scan `.next/static/` for `GEMINI_API_KEY` and real env secret values (`0` leaks).
  - *Done when:* All static gates and live QA checks pass cleanly, zero secrets leak into client bundles, zero banned punctuation is introduced, and unavailable browser/live-key checks are documented honestly.

## Files / areas

- Updated: `package.json`, `pnpm-lock.yaml` (`@google/genai`)
- Updated: `lib/security/rate-limit.ts`
- New: `lib/validation/ai-solution-finder.ts`
- New: `lib/ai/solution-finder.ts`
- New: `app/api/ai/solution-finder/route.ts`
- New: `components/sections/AiSolutionFinder.tsx`
- New: `components/sections/AiSolutionFinder.module.css`
- Updated: `components/sections/index.ts`
- Updated: `app/page.tsx`
- Updated: `app/services/[slug]/page.tsx`
- Updated: `app/contact/page.tsx`
- Updated: `components/forms/ContactForm.tsx`
- Updated: `.env.example`
- Updated: `README.md`

## Data / contracts

- `POST /api/ai/solution-finder` request (`<= 4 KB`):
  `{ sector: "Business / SMB" | "School / Education" | "NGO / Foundation" | "Startup / Founder" | "Other", bottleneck: string (15..800), currentSetup?: string (<=300), website?: string }`
- `POST /api/ai/solution-finder` `200` response (`Cache-Control: no-store`):
  `{ success: true, result: { recommendedService: ContactServiceOption, headline: string, summary: string, blueprint: [Step, Step, Step], aiHonestyNote: string, suggestedBrief: string } }`
- Error responses (`Cache-Control: no-store`): `400` (`fieldErrors` or honeypot), `413` (oversized), `429` (`Retry-After`), `503` (`not_configured` / provider unavailable with `/contact` fallback), `504` (timeout).
- Contact handoff URL: `/contact?service=<encodeURIComponent(recommendedService)>&description=<encodeURIComponent(suggestedBrief.slice(0, 1500))>`.
- Env var: `GEMINI_API_KEY` (server-only, never `NEXT_PUBLIC_`).

## Testing

- No unit test runner or browser test runner is configured in `AGENTS.md`.
- Static gates: `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm build`, `pnpm audit --prod`.
- Live API/guardrail/handoff/bundle-scan QA script in scratch dir (plus 1 live Gemini call only if `GEMINI_API_KEY` is configured in `.env.local`).
- Browser visual QA across `360px` to `1440px` when Chrome DevTools debugging is available; otherwise reported honestly as unavailable.

## Notes for the AI

- Use **`gemini-helium`** via the modern Interactions API (`ai.interactions.create`, `store: false`, `response_format`), NOT deprecated `gemini-2.5-flash`.
- Never pass visitor input into `system_instruction`; wrap it strictly as untrusted data inside `input`.
- Because `components/forms/ContactForm.tsx` renders controlled React textarea state, URL query `description` is safely rendered as plain text (zero `dangerouslySetInnerHTML`).
- Never use em dashes (U+2014), en dashes (U+2013), or ellipsis characters (U+2026) in code, docs, or commits.


<!-- blueprint:completion {"schemaVersion":2,"specBytes":16985,"specSha256":"3af4a2642bc29b19f540d24a7ac98b5be169a53173cb1cbf00a911d05e0d7011","branch":"refs/heads/feature/public-gemini-ai-solution-finder-1-click-contact-scope-handoff","head":"e449ccc5a6ae045611e7635eeb01587318cef4f0","baseRef":"refs/heads/main","baseCommit":"f37ca856e819ee9a92be624504468e807069ba5c","sourceTree":"f5adfcaa3803d3e30b5986a74a214a3f6ffb46e1","landing":"local-merge","absentOptional":[]} -->

## Independent review

**Status:** passed
**Target commit:** e449ccc5a6ae045611e7635eeb01587318cef4f0
**Base commit:** f37ca856e819ee9a92be624504468e807069ba5c
**Base ref:** refs/heads/main
**Spec hash:** 3af4a2642bc29b19f540d24a7ac98b5be169a53173cb1cbf00a911d05e0d7011
**Prepared by:** antigravity
**Builder model:** unknown (runtime did not expose exact model)
**Requested reviewer:** antigravity
**Requested model:** unknown (runtime did not expose exact model)
**Requested execution:** automatic
**Requested at:** 2026-12-26T20:59:00Z
**Workflow:** regular
**Check required:** no
**Reviewer adapter:** antigravity
**Reviewer model:** unknown (runtime did not expose exact model)
**Reviewer context:** fresh subagent
**Actual execution:** automatic
**Reviewed at:** 2026-12-26T21:00:50Z
**Scope:** current
**Lenses:** quality, security, performance, tests
**Verdict:** passed
**Check result:** not-required

## Commands

- `git rev-parse HEAD` / `git merge-base refs/heads/main HEAD` / `Get-FileHash blueprint/context/current-feature.md -Algorithm SHA256` / `git diff --name-status e449ccc5a6ae045611e7635eeb01587318cef4f0`: pass (target, base, spec hash, and allowed diff path verified)
- `pnpm exec tsc --noEmit`: pass (exit 0)
- `pnpm lint`: pass (exit 0)
- Banned punctuation scan (U+2014, U+2013, U+2026 across 16 changed files): pass (0 matches)
- Raw hex scan (8 changed `.tsx`/`.css` files): pass (0 matches)
- `.next/static` secret and env-value scan (without printing secret values): pass (0 env-name hits, 0 env-value hits, 0 `AIza` hits)
- `.next/static` and `.next/server/app` Zod bundle check: pass (evidence captured for F-08)
- `theme/tokens.css` custom property check for changed CSS modules: pass (0 missing tokens)
- `pnpm build`: unavailable (not re-run in read-only audit pass; existing `.next/` artifacts inspected directly)
- `pnpm audit --prod`: unavailable (network-backed audit not run in this pass)
- Unit test runner: unavailable (none configured in `AGENTS.md`)
- Browser test runner / visual QA (`360px` to `1440px`): unavailable (none configured in `AGENTS.md` and no browser automation run in this subagent)
- Live Gemini API call (`gemini-helium`): unavailable (`GEMINI_API_KEY` not set in `.env.local` and no external API calls made)

## Evidence

- Verified `lib/ai/solution-finder.ts` uses `@google/genai@3.12.0` Interactions API (`model: "gemini-helium"`, `store: false`, zero tools, zero DB access, strict system instruction wrapping visitor JSON as untrusted data, `response_format` JSON Schema, Zod output validation, redacted error logging, server-only `GEMINI_API_KEY`).
- Verified `lib/validation/ai-solution-finder.ts` uses `.strict()`, enforces `MAX_AI_FINDER_BODY_BYTES = 4096`, `MAX_HANDOFF_DESCRIPTION_CHARS = 1500`, `recommendedService` enum constrained to `CONTACT_SERVICE_OPTIONS`, and exact 3-step `z.tuple` blueprint schema.
- Verified `app/api/ai/solution-finder/route.ts` and `lib/security/rate-limit.ts` enforce `413` body cap (`readUtf8BodyWithLimit`), `429` + `Retry-After` sliding-window IP limit (`6` per `15m`, `maxEntries: 2000`), `400` honeypot rejection before calling Gemini, `400` with `fieldErrors`, honest `503` unconfigured fallback, `504` timeout, and `Cache-Control: no-store` on all responses.
- Verified `app/contact/page.tsx` and `components/forms/ContactForm.tsx` safely pre-fill controlled React textarea state with plain text capped at `1500` chars, validate `service` against `CONTACT_SERVICE_OPTIONS`, never auto-submit, and contain no money/budget fields.
- Verified `components/sections/AiSolutionFinder.tsx` and `AiSolutionFinder.module.css` use light-first design tokens only (no Tailwind, no raw hex, no banned punctuation) and render idle, loading, error, success, and disabled states with accessible labels/alerts.
- Verified `pnpm-workspace.yaml` sets `protobufjs: false` to block untrusted transitive postinstall execution (`protobufjs@7.6.6` in `pnpm-lock.yaml`).
- Verified `node_modules/@google/genai/dist/node/node.d.ts` lines 1635, 3201, 9355, 17220, and 17266-17267 for `RequestOptions.timeout_ms`, `automatic_continuation`, `RequestTimeoutError`, and `ContinuationInterruptedError` (evidence for F-09).
- Verified `.next/static/chunks/1jr1rnbfimty0.js` (121,723 bytes) contains Zod internals and `School / Education` and is referenced by 9 prerendered HTML routes (evidence for F-08).

## Findings

- Added `F-08` [P2] open (performance): Client bundle ships `zod` across 9 public routes via `AiSolutionFinder` importing `lib/validation/ai-solution-finder.ts`.
- Added `F-09` [P2] open (performance): `withTimeout()` does not abort the underlying `interactions.create()` HTTP request or bound SDK `automatic_continuation`.
- Added `F-10` [P2] open (quality): 3-column blueprint step grid is cramped at tablet and `1024px` desktop widths.
- Added `F-11` [P3] open (quality): `ContactForm` retains AI pre-fill notice after successful submission reset.
- Added `F-12` [P3] open (security): Public `503` response exposes internal failure reason `code`.
- Added `F-13` [P3] open (quality): Minor form-error UX and touch-target gaps in `AiSolutionFinder`.
- Pre-existing unrelated P3 findings `F-04` to `F-07` preserved untouched.
- Zero P0 or P1 findings open or fixed.

## Remaining risk

- Unit test runner is unavailable (`AGENTS.md` declares none), so pure validation, rate-limit, and Gemini helper logic lacks automated unit test coverage.
- Browser test runner is unavailable (`AGENTS.md` declares none), and live visual QA across `360px` to `1440px` was not run in this subagent; F-10 should be visually confirmed after adjustment.
- `Verify` command is not configured in `AGENTS.md`.
- `pnpm build` and live HTTP route probing (`413`, `429`, `400`, `503`, `/contact` XSS escaping) were unavailable in this read-only review pass (only existing `.next/` build artifacts were inspected).
- `pnpm audit --prod` was unavailable because network-backed audit commands were not run.
- Live `gemini-helium` API execution was unavailable because `GEMINI_API_KEY` is not configured in `.env.local` (mock/live JSON conformance from the real Gemini endpoint remains unverified until a key is set).
- Pre-existing `lib/security/rate-limit.ts` uses an in-memory single-instance `Map` and trusts single-IP proxy headers (`x-nf-client-connection-ip`, `cf-connecting-ip`, `x-real-ip`) if the deployment host does not overwrite/strip them.
- Reviewer model identifier was not exposed by the runtime (`unknown (runtime did not expose exact model)`).

## Try it now

1. Start `pnpm dev` and scroll to **Try the AI Solution Finder** on `/` or `/services/ai-solutions`.
2. Submit a short description (under 15 characters) to confirm inline validation appears.
3. Submit a valid bottleneck without `GEMINI_API_KEY` to confirm the honest unavailable fallback + **Go to Contact Form** button (or add `GEMINI_API_KEY` to `.env.local` and restart `pnpm dev` to generate a live 3-point blueprint and click **Start This Project**).
4. Visit `/contact?service=AI%20assistant%20%2F%20chatbot&description=Test%20project%20scope` to confirm the service, pre-filled description, and review banner appear cleanly.
