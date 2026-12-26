# Findings

> **Generated file.** The findings ledger: review findings raised by `/audit`
> against the work in progress, each with a durable ID, severity (P0-P3), and
> status. `/implement` marks repaired findings `fixed`, a later `/audit` pass
> moves them to `closed`, and `/complete` refuses to land while any P0 or P1
> finding is `open` or `fixed`, then archives resolved findings with the work
> and resets this file.

### F-01 [P2] open - Unhandled promise rejection in ProjectFormModal audit-history fetch

**File:** components/admin/ProjectFormModal.tsx:176-195
**Found:** 2026-12-25 by /audit (scope: current; lens: quality)
**Why it matters:** `loadDetail()` uses `try ... finally` without a `catch` block and is invoked with `void loadDetail()`. Closing the edit modal while the `/api/admin/projects/[id]` fetch is still in flight triggers `controller.abort()`, rejecting `fetch()` with `AbortError` as an unhandled promise rejection. A transient network error also surfaces as an unhandled rejection rather than a handled fallback.
**Suggested fix:** Add a `catch` block in `loadDetail()` that returns silently when `controller.signal.aborted` is true and handles non-aborted failures gracefully (matching `ProjectsWorkspace.tsx`), optionally surfacing a brief fallback message when audit history cannot be loaded.
**Resolution:**

### F-02 [P2] open - Mobile navigation drawers lack Tab focus trapping

**File:** components/admin/AdminShell.tsx:179-203
**Found:** 2026-12-26 by /audit (scope: current; lens: quality)
**Why it matters:** The mobile admin drawer renders with `role="dialog"` and `aria-modal="true"`, moves initial focus to the close button, handles `Escape`, and restores focus to the menu button on close, but does not trap `Tab` or `Shift+Tab` inside the drawer. Keyboard users can tab into obscured page content behind the backdrop while body scroll is locked. (`components/navigation/MobileNav.tsx:118-167` has the same missing focus trap and also lacks focus return to its trigger button.)
**Suggested fix:** Extract a small shared focus-trap handler (or use MUI `Drawer`/`Dialog` focus management) so `Tab`/`Shift+Tab` cycles within focusable controls inside `AdminShell` and `MobileNav` while open, and return focus to the menu trigger when `MobileNav` closes.
**Resolution:**

### F-03 [P3] open - Duplicate request-body size reader in contact API route

**File:** app/api/contact/route.ts:23-71
**Found:** 2026-12-26 by /audit (scope: current; lens: quality)
**Why it matters:** `app/api/contact/route.ts` re-implements `PayloadTooLargeError` and `readUtf8BodyWithLimit` locally, whereas `app/api/auth/*` and `app/api/admin/*` reuse the shared helper in `lib/security/body.ts`. Duplicate streaming body-limit logic risks drifting if limits or error handling change later.
**Suggested fix:** Delete the local `PayloadTooLargeError` and `readUtf8BodyWithLimit` declarations in `app/api/contact/route.ts` and import them from `@/lib/security/body`. No current requirement would be lost.
**Resolution:**
