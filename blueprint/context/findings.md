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
