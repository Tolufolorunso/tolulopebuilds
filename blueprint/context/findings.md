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
