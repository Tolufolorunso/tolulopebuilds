"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ExternalLink, Pencil, Plus, Star } from "lucide-react";
import { FormField, SelectField } from "@/components/forms";
import { AppButton, StateView, StatusBadge, SurfaceCard } from "@/components/ui";
import { formatAdminDate } from "@/lib/config/enquiries";
import {
  PROJECT_CATEGORIES,
  PROJECT_TYPE_LABELS,
} from "@/lib/config/projects";
import { PROJECT_TYPES } from "@/lib/db/schema";
import {
  ProjectFormModal,
  type AdminProjectItem,
} from "./ProjectFormModal";
import styles from "./ProjectsWorkspace.module.css";

interface ProjectsResponse {
  success: boolean;
  items?: AdminProjectItem[];
  total?: number;
  page?: number;
  pageSize?: number;
  totalPages?: number;
  error?: string;
}

interface ProjectPatchResponse {
  success: boolean;
  project?: AdminProjectItem;
  error?: string;
}

const TYPE_FILTER_OPTIONS = PROJECT_TYPES.map((type) => ({
  value: type,
  label: PROJECT_TYPE_LABELS[type],
}));

const PUBLISHED_FILTER_OPTIONS = [
  { value: "published", label: "Published" },
  { value: "draft", label: "Draft" },
];

const CATEGORY_FILTER_OPTIONS = PROJECT_CATEGORIES.map((category) => ({
  value: category,
  label: category,
}));

const SORT_OPTIONS = [
  { value: "display_order", label: "Display order" },
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
];

export function ProjectsWorkspace() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [projectType, setProjectType] = useState("");
  const [published, setPublished] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("display_order");
  const [page, setPage] = useState(1);

  const [items, setItems] = useState<AdminProjectItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<AdminProjectItem | null>(
    null
  );
  const [busyIds, setBusyIds] = useState<Record<string, boolean>>({});
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 280);
    return () => clearTimeout(timer);
  }, [search]);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (debouncedSearch) params.set("q", debouncedSearch);
    if (projectType) params.set("projectType", projectType);
    if (published) params.set("published", published);
    if (category) params.set("category", category);
    params.set("sort", sort);
    params.set("page", String(page));
    params.set("pageSize", "20");
    return params.toString();
  }, [debouncedSearch, projectType, published, category, sort, page]);

  const requestKey = `${queryString}&_r=${reloadNonce}`;
  const loading = loadedKey !== requestKey;

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch(`/api/admin/projects?${queryString}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        const payload = (await response.json().catch(() => null)) as
          | ProjectsResponse
          | null;
        if (controller.signal.aborted) return;

        if (!response.ok || !payload?.success) {
          setError(
            payload?.error ??
              "We couldn’t load this information. Please try again."
          );
          setLoadedKey(requestKey);
          return;
        }

        setItems(payload.items ?? []);
        setTotal(payload.total ?? 0);
        setTotalPages(payload.totalPages ?? 1);
        setError(null);
        setLoadedKey(requestKey);
      } catch {
        if (controller.signal.aborted) return;
        setError("We couldn’t load this information. Please try again.");
        setLoadedKey(requestKey);
      }
    }

    void load();
    return () => controller.abort();
  }, [queryString, requestKey]);

  const hasActiveFilters = Boolean(
    debouncedSearch ||
      projectType ||
      published ||
      category ||
      sort !== "display_order"
  );

  function resetFilters() {
    setSearch("");
    setDebouncedSearch("");
    setProjectType("");
    setPublished("");
    setCategory("");
    setSort("display_order");
    setPage(1);
  }

  function openCreateModal() {
    setEditingProject(null);
    setModalOpen(true);
  }

  function openEditModal(project: AdminProjectItem) {
    setEditingProject(project);
    setModalOpen(true);
  }

  async function toggleField(
    project: AdminProjectItem,
    field: "isPublished" | "isFeatured"
  ) {
    if (busyIds[project.id]) return;

    const nextValue = !project[field];
    setBusyIds((prev) => ({ ...prev, [project.id]: true }));
    setFeedback(null);

    try {
      const response = await fetch(`/api/admin/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: nextValue }),
      });
      const payload = (await response.json().catch(() => null)) as
        | ProjectPatchResponse
        | null;

      if (!response.ok || !payload?.success || !payload.project) {
        setFeedback({
          tone: "error",
          message:
            payload?.error ??
            "We couldn’t save your changes right now. Please try again.",
        });
        return;
      }

      const updated = payload.project;
      setItems((prev) =>
        prev.map((row) => (row.id === updated.id ? updated : row))
      );
      setFeedback({
        tone: "success",
        message:
          field === "isPublished"
            ? nextValue
              ? `Published "${updated.title}".`
              : `Unpublished "${updated.title}".`
            : nextValue
              ? `Featured "${updated.title}".`
              : `Removed "${updated.title}" from featured projects.`,
      });
    } catch {
      setFeedback({
        tone: "error",
        message: "We couldn’t save your changes right now. Please try again.",
      });
    } finally {
      setBusyIds((prev) => ({ ...prev, [project.id]: false }));
    }
  }

  function handleSaved(project: AdminProjectItem, mode: "created" | "updated") {
    setModalOpen(false);
    setEditingProject(null);
    setFeedback({
      tone: "success",
      message:
        mode === "created"
          ? `Created "${project.title}".`
          : `Saved changes to "${project.title}".`,
    });
    setReloadNonce((n) => n + 1);
  }

  return (
    <>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Projects</h1>
          <p className={styles.subtitle}>
            Create, edit, feature, and publish portfolio entries for the public
            Our Work showcase.
          </p>
        </div>

        <AppButton variant="primary" pill onClick={openCreateModal}>
          <Plus size={16} strokeWidth={2} aria-hidden="true" />
          <span>New project</span>
        </AppButton>
      </div>

      {feedback ? (
        <div
          role={feedback.tone === "error" ? "alert" : "status"}
          className={
            feedback.tone === "error"
              ? styles.bannerError
              : styles.bannerSuccess
          }
        >
          {feedback.message}
        </div>
      ) : null}

      <SurfaceCard tone="paper" className={styles.filtersCard}>
        <div className={styles.filterGrid}>
          <FormField
            id="projects-search"
            label="Search"
            placeholder="Title, slug, or summary"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <SelectField
            id="projects-type"
            label="Project type"
            placeholder="All types"
            options={TYPE_FILTER_OPTIONS}
            value={projectType}
            onChange={(e) => {
              setProjectType(e.target.value);
              setPage(1);
            }}
          />

          <SelectField
            id="projects-published"
            label="Visibility"
            placeholder="All statuses"
            options={PUBLISHED_FILTER_OPTIONS}
            value={published}
            onChange={(e) => {
              setPublished(e.target.value);
              setPage(1);
            }}
          />

          <SelectField
            id="projects-category"
            label="Category"
            placeholder="All categories"
            options={CATEGORY_FILTER_OPTIONS}
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
          />

          <SelectField
            id="projects-sort"
            label="Sort"
            options={SORT_OPTIONS}
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <div className={styles.filterActions}>
          <p className={styles.resultCount}>
            {loading
              ? "Loading projects..."
              : `${total} ${total === 1 ? "project" : "projects"} found`}
          </p>
          {hasActiveFilters ? (
            <AppButton variant="secondary" size="small" onClick={resetFilters}>
              Clear filters
            </AppButton>
          ) : null}
        </div>
      </SurfaceCard>

      {loading ? (
        <StateView
          variant="loading"
          title="Loading projects"
          description="Fetching portfolio entries from the studio database."
        />
      ) : error ? (
        <StateView
          variant="error"
          title="We couldn’t load this information. Please try again."
          description={error}
          action={
            <AppButton
              variant="secondary"
              pill
              onClick={() => setReloadNonce((n) => n + 1)}
            >
              Try again
            </AppButton>
          }
        />
      ) : items.length === 0 ? (
        hasActiveFilters ? (
          <StateView
            variant="empty"
            title="No matching projects"
            description="No projects match your current search or filter settings."
            action={
              <AppButton variant="secondary" pill onClick={resetFilters}>
                Clear filters
              </AppButton>
            }
          />
        ) : (
          <StateView
            variant="empty"
            title="No projects have been published yet."
            description="Create a client, concept, or internal project to publish it to the Our Work page."
            action={
              <AppButton variant="primary" pill onClick={openCreateModal}>
                Create first project
              </AppButton>
            }
          />
        )
      ) : (
        <>
          <SurfaceCard tone="paper" className={styles.desktopTableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Category &amp; Type</th>
                  <th>Status</th>
                  <th>Order</th>
                  <th>Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const isBusy = Boolean(busyIds[item.id]);
                  return (
                    <tr key={item.id}>
                      <td>
                        <div className={styles.projectCell}>
                          <span className={styles.projectTitle}>{item.title}</span>
                          <span className={styles.projectSlug}>/work/{item.slug}</span>
                        </div>
                      </td>
                      <td>
                        <div className={styles.projectCell}>
                          <span>{item.category}</span>
                          <div className={styles.badgeGroup}>
                            <StatusBadge
                              tone={item.projectType}
                              label={PROJECT_TYPE_LABELS[item.projectType]}
                            />
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className={styles.badgeGroup}>
                          <StatusBadge
                            tone={item.isPublished ? "success" : "neutral"}
                            label={item.isPublished ? "Published" : "Draft"}
                          />
                          {item.isFeatured ? (
                            <StatusBadge tone="primary" label="Featured" />
                          ) : null}
                        </div>
                      </td>
                      <td>{item.displayOrder}</td>
                      <td>{formatAdminDate(item.updatedAt)}</td>
                      <td>
                        <div className={styles.rowActions}>
                          <button
                            type="button"
                            className={styles.actionBtn}
                            onClick={() => openEditModal(item)}
                            disabled={isBusy}
                          >
                            <Pencil size={14} strokeWidth={2} aria-hidden="true" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            className={styles.actionBtn}
                            onClick={() => void toggleField(item, "isPublished")}
                            disabled={isBusy}
                          >
                            {item.isPublished ? "Unpublish" : "Publish"}
                          </button>

                          <button
                            type="button"
                            className={styles.actionBtn}
                            onClick={() => void toggleField(item, "isFeatured")}
                            disabled={isBusy}
                          >
                            <Star size={14} strokeWidth={2} aria-hidden="true" />
                            <span>{item.isFeatured ? "Unfeature" : "Feature"}</span>
                          </button>

                          {item.isPublished ? (
                            <Link
                              href={`/work/${item.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={styles.actionBtn}
                            >
                              <ExternalLink
                                size={14}
                                strokeWidth={2}
                                aria-hidden="true"
                              />
                              <span>View</span>
                            </Link>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </SurfaceCard>

          <div className={styles.mobileCards}>
            {items.map((item) => {
              const isBusy = Boolean(busyIds[item.id]);
              return (
                <SurfaceCard key={item.id} tone="paper">
                  <div className={styles.mobileCardTop}>
                    <div className={styles.projectCell}>
                      <span className={styles.projectTitle}>{item.title}</span>
                      <span className={styles.projectSlug}>/work/{item.slug}</span>
                    </div>
                    <StatusBadge
                      tone={item.isPublished ? "success" : "neutral"}
                      label={item.isPublished ? "Published" : "Draft"}
                    />
                  </div>

                  <p className={styles.mobileSummary}>{item.summary}</p>

                  <div className={styles.badgeGroup}>
                    <StatusBadge
                      tone={item.projectType}
                      label={PROJECT_TYPE_LABELS[item.projectType]}
                    />
                    {item.isFeatured ? (
                      <StatusBadge tone="primary" label="Featured" />
                    ) : null}
                  </div>

                  <p className={styles.mobileMeta}>
                    {item.category} · Order {item.displayOrder} · Updated{" "}
                    {formatAdminDate(item.updatedAt)}
                  </p>

                  <div className={styles.rowActions}>
                    <button
                      type="button"
                      className={styles.actionBtn}
                      onClick={() => openEditModal(item)}
                      disabled={isBusy}
                    >
                      <Pencil size={14} strokeWidth={2} aria-hidden="true" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      className={styles.actionBtn}
                      onClick={() => void toggleField(item, "isPublished")}
                      disabled={isBusy}
                    >
                      {item.isPublished ? "Unpublish" : "Publish"}
                    </button>

                    <button
                      type="button"
                      className={styles.actionBtn}
                      onClick={() => void toggleField(item, "isFeatured")}
                      disabled={isBusy}
                    >
                      <Star size={14} strokeWidth={2} aria-hidden="true" />
                      <span>{item.isFeatured ? "Unfeature" : "Feature"}</span>
                    </button>

                    {item.isPublished ? (
                      <Link
                        href={`/work/${item.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.actionBtn}
                      >
                        <ExternalLink
                          size={14}
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                        <span>View</span>
                      </Link>
                    ) : null}
                  </div>
                </SurfaceCard>
              );
            })}
          </div>

          {totalPages > 1 ? (
            <div className={styles.pagination}>
              <p className={styles.pageInfo}>
                Page {page} of {totalPages}
              </p>
              <div className={styles.pageButtons}>
                <AppButton
                  variant="secondary"
                  size="small"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </AppButton>
                <AppButton
                  variant="secondary"
                  size="small"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </AppButton>
              </div>
            </div>
          ) : null}
        </>
      )}

      {modalOpen ? (
        <ProjectFormModal
          project={editingProject}
          onClose={() => {
            setModalOpen(false);
            setEditingProject(null);
          }}
          onSaved={handleSaved}
        />
      ) : null}
    </>
  );
}
