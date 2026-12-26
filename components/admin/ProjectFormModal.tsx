"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Upload, X } from "lucide-react";
import {
  FormField,
  SelectField,
  SwitchField,
  TextAreaField,
} from "@/components/forms";
import { AppButton } from "@/components/ui";
import { formatAdminDate } from "@/lib/config/enquiries";
import {
  PROJECT_CATEGORIES,
  PROJECT_TYPE_LABELS,
} from "@/lib/config/projects";
import { sanitizeImageSrc } from "@/lib/config/site";
import { PROJECT_TYPES, type ProjectType } from "@/lib/db/schema";
import styles from "./ProjectFormModal.module.css";

export interface AdminProjectItem {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string | null;
  category: string;
  projectType: ProjectType;
  coverImageUrl: string | null;
  gallery: string[];
  technologies: string[];
  isFeatured: boolean;
  isPublished: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

interface ProjectAuditEvent {
  id: string;
  action: string;
  metadata: Record<string, unknown>;
  createdAt: string;
  actorName: string;
}

interface ProjectMutationResponse {
  success: boolean;
  project?: AdminProjectItem;
  error?: string;
  fieldErrors?: Record<string, string>;
}

interface ProjectDetailResponse {
  success: boolean;
  project?: AdminProjectItem;
  auditEvents?: ProjectAuditEvent[];
}

export interface ProjectFormModalProps {
  project: AdminProjectItem | null;
  onClose: () => void;
  onSaved: (project: AdminProjectItem, mode: "created" | "updated") => void;
}

const CATEGORY_OPTIONS = PROJECT_CATEGORIES.map((item) => ({
  value: item,
  label: item,
}));

const TYPE_OPTIONS = PROJECT_TYPES.map((type) => ({
  value: type,
  label: PROJECT_TYPE_LABELS[type],
}));

function slugifyTitle(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

function parseLineList(value: string): string[] {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function parseCommaList(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function formatAuditAction(action: string): string {
  if (action === "project_created") return "Project created";
  if (action === "project_updated") return "Project updated";
  return action.replace(/_/g, " ");
}

export function ProjectFormModal({
  project,
  onClose,
  onSaved,
}: ProjectFormModalProps) {
  const isEditing = Boolean(project);

  const [title, setTitle] = useState(project?.title ?? "");
  const [slug, setSlug] = useState(project?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(isEditing);
  const [category, setCategory] = useState<string>(
    project?.category ?? PROJECT_CATEGORIES[0]
  );
  const [projectType, setProjectType] = useState<ProjectType>(
    project?.projectType ?? "client"
  );
  const [summary, setSummary] = useState(project?.summary ?? "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [coverImageUrl, setCoverImageUrl] = useState(
    project?.coverImageUrl ?? ""
  );
  const [galleryText, setGalleryText] = useState(
    project?.gallery.join("\n") ?? ""
  );
  const [technologiesText, setTechnologiesText] = useState(
    project?.technologies.join(", ") ?? ""
  );
  const [displayOrder, setDisplayOrder] = useState(
    String(project?.displayOrder ?? 0)
  );
  const [isPublished, setIsPublished] = useState(project?.isPublished ?? false);
  const [isFeatured, setIsFeatured] = useState(project?.isFeatured ?? false);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [auditEvents, setAuditEvents] = useState<ProjectAuditEvent[]>([]);
  const [loadingAudit, setLoadingAudit] = useState(isEditing);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [coverUploadError, setCoverUploadError] = useState<string | null>(null);
  const [coverUploadSuccess, setCoverUploadSuccess] = useState<string | null>(null);
  const [galleryUploadError, setGalleryUploadError] = useState<string | null>(null);
  const [galleryUploadSuccess, setGalleryUploadSuccess] = useState<string | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const safeCoverPreview = sanitizeImageSrc(coverImageUrl);
  const isBusy = submitting || uploadingCover || uploadingGallery;

  async function uploadProjectImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch("/api/admin/projects/upload", {
      method: "POST",
      body: formData,
    });
    const payload = (await response.json().catch(() => null)) as {
      success?: boolean;
      url?: string;
      error?: string;
    } | null;

    if (!response.ok || !payload?.success || !payload.url) {
      throw new Error(payload?.error ?? "Image upload failed. Please try again.");
    }
    return payload.url;
  }

  async function handleCoverUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || uploadingCover) return;

    setUploadingCover(true);
    setCoverUploadError(null);
    setCoverUploadSuccess(null);

    try {
      const url = await uploadProjectImage(file);
      setCoverImageUrl(url);
      setCoverUploadSuccess("Cover image uploaded.");
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.coverImageUrl;
        return next;
      });
    } catch (error) {
      setCoverUploadError(
        error instanceof Error ? error.message : "Image upload failed."
      );
    } finally {
      setUploadingCover(false);
    }
  }

  async function handleGalleryUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || uploadingGallery) return;

    const existingItems = parseLineList(galleryText);
    if (existingItems.length >= 12) {
      setGalleryUploadError("Maximum of 12 gallery images reached.");
      return;
    }

    setUploadingGallery(true);
    setGalleryUploadError(null);
    setGalleryUploadSuccess(null);

    try {
      const url = await uploadProjectImage(file);
      setGalleryText((prev) => {
        const trimmed = prev.trim();
        return trimmed ? `${trimmed}\n${url}` : url;
      });
      setGalleryUploadSuccess("Gallery image added.");
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.gallery;
        return next;
      });
    } catch (error) {
      setGalleryUploadError(
        error instanceof Error ? error.message : "Image upload failed."
      );
    } finally {
      setUploadingGallery(false);
    }
  }

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !submitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose, submitting]);

  useEffect(() => {
    if (!project) return;
    const controller = new AbortController();

    async function loadDetail() {
      try {
        const res = await fetch(`/api/admin/projects/${project?.id}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        const data = (await res.json().catch(() => null)) as
          | ProjectDetailResponse
          | null;
        if (controller.signal.aborted) return;
        if (res.ok && data?.success && Array.isArray(data.auditEvents)) {
          setAuditEvents(data.auditEvents);
          setAuditError(null);
        } else {
          setAuditError("We couldn't load recent audit activity right now.");
        }
      } catch {
        if (controller.signal.aborted) return;
        setAuditError("We couldn't load recent audit activity right now.");
      } finally {
        if (!controller.signal.aborted) {
          setLoadingAudit(false);
        }
      }
    }

    void loadDetail();
    return () => controller.abort();
  }, [project]);

  function handleTitleChange(nextTitle: string) {
    setTitle(nextTitle);
    if (!slugTouched) {
      setSlug(slugifyTitle(nextTitle));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setFormError(null);
    setFieldErrors({});

    const parsedOrder = Number.parseInt(displayOrder.trim() || "0", 10);
    if (Number.isNaN(parsedOrder) || parsedOrder < 0 || parsedOrder > 9999) {
      setFieldErrors({
        displayOrder: "Display order must be a whole number between 0 and 9999.",
      });
      setFormError("Please check the project details below.");
      setSubmitting(false);
      return;
    }

    const payload = {
      title: title.trim(),
      slug: slug.trim().toLowerCase(),
      summary: summary.trim(),
      description: description.trim() || null,
      category,
      projectType,
      coverImageUrl: coverImageUrl.trim() || null,
      gallery: parseLineList(galleryText),
      technologies: parseCommaList(technologiesText),
      isFeatured,
      isPublished,
      displayOrder: parsedOrder,
    };

    const url = project
      ? `/api/admin/projects/${project.id}`
      : "/api/admin/projects";
    const method = project ? "PATCH" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json().catch(() => null)) as
        | ProjectMutationResponse
        | null;

      if (!response.ok || !result?.success || !result.project) {
        setFormError(
          result?.error ??
            "We couldn’t save your changes right now. Please try again."
        );
        if (result?.fieldErrors) {
          setFieldErrors(result.fieldErrors);
        }
        setSubmitting(false);
        return;
      }

      onSaved(result.project, project ? "updated" : "created");
    } catch {
      setFormError("We couldn’t save your changes right now. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div
      className={styles.backdrop}
      onClick={(event) => {
        if (event.target === event.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        className={styles.dialog}
      >
        <div className={styles.dialogHeader}>
          <h2 id="project-modal-title" className={styles.dialogTitle}>
            {isEditing ? "Edit project" : "New project"}
          </h2>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            disabled={submitting}
            aria-label="Close project form"
          >
            <X size={18} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className={styles.dialogBody}>
            {formError ? (
              <div role="alert" className={styles.alertError}>
                {formError}
              </div>
            ) : null}

            <div className={styles.formGrid}>
              <FormField
                id="project-title"
                label="Project title"
                required
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                error={fieldErrors.title}
                disabled={submitting}
                placeholder="e.g. Greenfield School Portal"
              />

              <FormField
                id="project-slug"
                label="URL slug"
                required
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value);
                }}
                error={fieldErrors.slug}
                helperText="Published at /work/{slug}. Lowercase letters, numbers, and hyphens."
                disabled={submitting}
                placeholder="greenfield-school-portal"
              />

              <SelectField
                id="project-category"
                label="Category"
                required
                options={CATEGORY_OPTIONS}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                error={fieldErrors.category}
                disabled={submitting}
              />

              <SelectField
                id="project-type"
                label="Project type"
                required
                options={TYPE_OPTIONS}
                value={projectType}
                onChange={(e) => setProjectType(e.target.value as ProjectType)}
                error={fieldErrors.projectType}
                helperText="Displayed honestly on the public site."
                disabled={submitting}
              />

              <div className={styles.fullSpan}>
                <TextAreaField
                  id="project-summary"
                  label="Short summary"
                  required
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  error={fieldErrors.summary}
                  helperText="Shown on project cards and page metadata (10 to 400 characters)."
                  disabled={submitting}
                />
              </div>

              <div className={styles.fullSpan}>
                <TextAreaField
                  id="project-description"
                  label="Full description"
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  error={fieldErrors.description}
                  helperText="Separate paragraphs with a blank line."
                  disabled={submitting}
                />
              </div>

              <div className={styles.fullSpan}>
                <FormField
                  id="project-cover-url"
                  label="Cover image"
                  value={coverImageUrl}
                  onChange={(e) => {
                    setCoverImageUrl(e.target.value);
                    setCoverUploadSuccess(null);
                  }}
                  error={fieldErrors.coverImageUrl}
                  helperText="Upload an image to Supabase Storage or paste an https:// URL or /images/... path."
                  disabled={isBusy}
                  placeholder="https://... or /images/..."
                />
                <div className={styles.uploadRow}>
                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className={styles.hiddenFileInput}
                    aria-label="Upload cover image file"
                    onChange={handleCoverUpload}
                    disabled={isBusy}
                  />
                  <button
                    type="button"
                    className={styles.uploadTrigger}
                    disabled={isBusy}
                    onClick={() => coverInputRef.current?.click()}
                  >
                    <Upload size={16} strokeWidth={2} aria-hidden="true" />
                    <span>
                      {uploadingCover ? "Uploading cover..." : "Upload cover image"}
                    </span>
                  </button>
                  {coverImageUrl ? (
                    <button
                      type="button"
                      className={styles.uploadTrigger}
                      disabled={isBusy}
                      onClick={() => {
                        setCoverImageUrl("");
                        setCoverUploadSuccess(null);
                        setCoverUploadError(null);
                      }}
                    >
                      Remove cover
                    </button>
                  ) : null}
                  <p className={styles.uploadHint}>JPEG, PNG, WebP, or AVIF (max 5 MB).</p>
                </div>
                {coverUploadError ? (
                  <p className={styles.uploadError} role="alert">
                    {coverUploadError}
                  </p>
                ) : coverUploadSuccess ? (
                  <p className={styles.uploadSuccess} role="status">
                    {coverUploadSuccess}
                  </p>
                ) : null}
                {safeCoverPreview ? (
                  <div className={styles.coverPreviewWrap}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={safeCoverPreview}
                      alt="Cover preview"
                      className={styles.coverPreviewImage}
                    />
                  </div>
                ) : null}
              </div>

              <FormField
                id="project-display-order"
                label="Display order"
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(e.target.value)}
                error={fieldErrors.displayOrder}
                helperText="Lower numbers appear first (0 to 9999)."
                disabled={isBusy}
              />

              <div className={styles.fullSpan}>
                <TextAreaField
                  id="project-gallery"
                  label="Gallery image URLs"
                  rows={3}
                  value={galleryText}
                  onChange={(e) => {
                    setGalleryText(e.target.value);
                    setGalleryUploadSuccess(null);
                  }}
                  error={fieldErrors.gallery}
                  helperText="Optional. Upload images below or enter one https:// URL or /images/... path per line (up to 12)."
                  disabled={isBusy}
                />
                <div className={styles.uploadRow}>
                  <input
                    ref={galleryInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className={styles.hiddenFileInput}
                    aria-label="Upload gallery image file"
                    onChange={handleGalleryUpload}
                    disabled={isBusy}
                  />
                  <button
                    type="button"
                    className={styles.uploadTrigger}
                    disabled={isBusy}
                    onClick={() => galleryInputRef.current?.click()}
                  >
                    <Upload size={16} strokeWidth={2} aria-hidden="true" />
                    <span>
                      {uploadingGallery ? "Uploading image..." : "Upload gallery image"}
                    </span>
                  </button>
                  <p className={styles.uploadHint}>JPEG, PNG, WebP, or AVIF (max 5 MB each).</p>
                </div>
                {galleryUploadError ? (
                  <p className={styles.uploadError} role="alert">
                    {galleryUploadError}
                  </p>
                ) : galleryUploadSuccess ? (
                  <p className={styles.uploadSuccess} role="status">
                    {galleryUploadSuccess}
                  </p>
                ) : null}
              </div>

              <div className={styles.fullSpan}>
                <FormField
                  id="project-technologies"
                  label="Technologies"
                  value={technologiesText}
                  onChange={(e) => setTechnologiesText(e.target.value)}
                  error={fieldErrors.technologies}
                  helperText="Comma-separated list (for example: Next.js, TypeScript, Postgres)."
                  disabled={submitting}
                />
              </div>
            </div>

            <div className={styles.switches}>
              <SwitchField
                id="project-published"
                label="Published"
                checked={isPublished}
                onChange={(_event, checked) => setIsPublished(checked)}
                helperText="Visible on /work and /work/{slug}."
                disabled={submitting}
              />

              <SwitchField
                id="project-featured"
                label="Featured"
                checked={isFeatured}
                onChange={(_event, checked) => setIsFeatured(checked)}
                helperText="Highlighted when published."
                disabled={submitting}
              />
            </div>

            {isEditing ? (
              <div className={styles.auditSection}>
                <h3 className={styles.auditHeading}>Recent audit activity</h3>
                {loadingAudit ? (
                  <p className={styles.auditMeta}>Loading audit history...</p>
                ) : auditError ? (
                  <p className={styles.auditMeta} role="status">
                    {auditError}
                  </p>
                ) : auditEvents.length === 0 ? (
                  <p className={styles.auditMeta}>No audit events recorded yet.</p>
                ) : (
                  <ul className={styles.auditList}>
                    {auditEvents.slice(0, 6).map((event) => (
                      <li key={event.id} className={styles.auditItem}>
                        <span>
                          {formatAuditAction(event.action)} by {event.actorName}
                        </span>
                        <span className={styles.auditMeta}>
                          {formatAdminDate(event.createdAt)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : null}
          </div>

          <div className={styles.dialogFooter}>
            <AppButton
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={isBusy}
            >
              Cancel
            </AppButton>
            <AppButton type="submit" variant="primary" disabled={isBusy}>
              {submitting
                ? "Saving..."
                : isEditing
                  ? "Save changes"
                  : "Create project"}
            </AppButton>
          </div>
        </form>
      </div>
    </div>
  );
}
