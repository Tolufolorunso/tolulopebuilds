# Findings

> **Generated file.** The findings ledger: review findings raised by `/audit`
> against the work in progress, each with a durable ID, severity (P0-P3), and
> status. `/implement` marks repaired findings `fixed`, a later `/audit` pass
> moves them to `closed`, and `/complete` refuses to land while any P0 or P1
> finding is `open` or `fixed`, then archives resolved findings with the work
> and resets this file.

### F-08 [P3] open - Fractional positive limit truncates to LIMIT 0 in getPublishedProjects

**File:** lib/db/queries/public.ts:146
**Found:** 2026-12-25 by /audit independent current (scope: current; lens: quality)
**Why it matters:** `effectiveLimit` checks `options.limit > 0` before calling `Math.trunc(options.limit)`. If a caller passes a fractional value in `(0, 1)` (for example `0.5`), `Math.trunc(0.5)` evaluates to `0`, causing Drizzle to emit `LIMIT 0` and return an empty array instead of falling back to `MAX_PUBLIC_PROJECTS_LIMIT`.
**Suggested fix:** Check `Math.trunc(options.limit) >= 1` (or `options.limit >= 1`) before applying `Math.min(Math.trunc(options.limit), MAX_PUBLIC_PROJECTS_LIMIT)`, falling back to `MAX_PUBLIC_PROJECTS_LIMIT` otherwise.
**Resolution:**
