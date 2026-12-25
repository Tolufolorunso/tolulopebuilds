import { and, asc, count, desc, eq, ilike, or } from "drizzle-orm";
import { getDb } from "@/lib/db";
import {
  DatabaseUnavailableError,
  extractDatabaseErrorCode,
  isDatabaseUnavailableError,
} from "@/lib/db/errors";
import {
  adminUsers,
  auditEvents,
  projects,
  type ProjectType,
} from "@/lib/db/schema";
import type {
  AdminProjectsQueryInput,
  CreateProjectInput,
  UpdateProjectInput,
} from "@/lib/validation/admin-projects";

export class DuplicateProjectSlugError extends Error {
  constructor() {
    super("A project with this slug already exists.");
    this.name = "DuplicateProjectSlugError";
  }
}

export interface AdminProjectRecord {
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
  createdAt: Date;
  updatedAt: Date;
}

export interface AdminProjectAuditEvent {
  id: string;
  action: string;
  metadata: Record<string, unknown>;
  createdAt: Date;
  actorName: string;
}

export interface AdminProjectsPage {
  items: AdminProjectRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

const PROJECT_SELECT = {
  id: projects.id,
  title: projects.title,
  slug: projects.slug,
  summary: projects.summary,
  description: projects.description,
  category: projects.category,
  projectType: projects.projectType,
  coverImageUrl: projects.coverImageUrl,
  gallery: projects.gallery,
  technologies: projects.technologies,
  isFeatured: projects.isFeatured,
  isPublished: projects.isPublished,
  displayOrder: projects.displayOrder,
  createdAt: projects.createdAt,
  updatedAt: projects.updatedAt,
};

function escapeIlikePattern(value: string): string {
  return value.replace(/[\\%_]/g, (match) => `\\${match}`);
}

function toAdminProjectRecord(row: {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string | null;
  category: string;
  projectType: string;
  coverImageUrl: string | null;
  gallery: string[];
  technologies: string[];
  isFeatured: boolean;
  isPublished: boolean;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}): AdminProjectRecord {
  return {
    ...row,
    projectType: row.projectType as ProjectType,
    gallery: Array.isArray(row.gallery) ? row.gallery : [],
    technologies: Array.isArray(row.technologies) ? row.technologies : [],
  };
}

async function runAdminProjectQuery<T>(
  operation: string,
  fallbackMessage: string,
  execute: () => Promise<T>
): Promise<T> {
  try {
    return await execute();
  } catch (error) {
    if (error instanceof DuplicateProjectSlugError) {
      throw error;
    }
    if (isDatabaseUnavailableError(error)) {
      throw new DatabaseUnavailableError();
    }
    const code = extractDatabaseErrorCode(error) ?? "UNKNOWN";
    if (code === "23505") {
      throw new DuplicateProjectSlugError();
    }
    console.error(`[db] admin project query failed (${operation}, code: ${code})`);
    throw new Error(fallbackMessage);
  }
}

export async function listAdminProjects(
  filters: AdminProjectsQueryInput
): Promise<AdminProjectsPage> {
  return runAdminProjectQuery(
    "listAdminProjects",
    "We couldn’t load this information. Please try again.",
    async () => {
      const db = getDb();
      const conditions = [];

      if (filters.projectType !== "all") {
        conditions.push(eq(projects.projectType, filters.projectType));
      }

      if (filters.category) {
        conditions.push(eq(projects.category, filters.category));
      }

      if (filters.published === "published") {
        conditions.push(eq(projects.isPublished, true));
      } else if (filters.published === "draft") {
        conditions.push(eq(projects.isPublished, false));
      }

      if (filters.q) {
        const pattern = `%${escapeIlikePattern(filters.q)}%`;
        conditions.push(
          or(
            ilike(projects.title, pattern),
            ilike(projects.slug, pattern),
            ilike(projects.summary, pattern)
          )
        );
      }

      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
      const orderBy =
        filters.sort === "oldest"
          ? [asc(projects.createdAt)]
          : filters.sort === "newest"
            ? [desc(projects.createdAt)]
            : [asc(projects.displayOrder), desc(projects.createdAt)];

      const offset = (filters.page - 1) * filters.pageSize;

      const [totalRows, rows] = await Promise.all([
        db.select({ value: count() }).from(projects).where(whereClause),
        db
          .select(PROJECT_SELECT)
          .from(projects)
          .where(whereClause)
          .orderBy(...orderBy)
          .limit(filters.pageSize)
          .offset(offset),
      ]);

      const total = Number(totalRows[0]?.value ?? 0);
      const totalPages = Math.max(1, Math.ceil(total / filters.pageSize));

      return {
        items: rows.map(toAdminProjectRecord),
        total,
        page: filters.page,
        pageSize: filters.pageSize,
        totalPages,
      };
    }
  );
}

export async function getAdminProjectDetail(id: string): Promise<{
  project: AdminProjectRecord;
  auditEvents: AdminProjectAuditEvent[];
} | null> {
  return runAdminProjectQuery(
    "getAdminProjectDetail",
    "We couldn’t load this information. Please try again.",
    async () => {
      const db = getDb();
      const [projectRows, eventRows] = await Promise.all([
        db
          .select(PROJECT_SELECT)
          .from(projects)
          .where(eq(projects.id, id))
          .limit(1),
        db
          .select({
            id: auditEvents.id,
            action: auditEvents.action,
            metadata: auditEvents.metadata,
            createdAt: auditEvents.createdAt,
            displayName: adminUsers.displayName,
            email: adminUsers.email,
          })
          .from(auditEvents)
          .innerJoin(adminUsers, eq(auditEvents.adminUserId, adminUsers.id))
          .where(
            and(
              eq(auditEvents.entityType, "project"),
              eq(auditEvents.entityId, id)
            )
          )
          .orderBy(desc(auditEvents.createdAt))
          .limit(20),
      ]);

      const row = projectRows[0];
      if (!row) return null;

      return {
        project: toAdminProjectRecord(row),
        auditEvents: eventRows.map((ev) => ({
          id: ev.id,
          action: ev.action,
          metadata: ev.metadata,
          createdAt: ev.createdAt,
          actorName: ev.displayName?.trim() || ev.email,
        })),
      };
    }
  );
}

export async function createAdminProject(
  adminId: string,
  input: CreateProjectInput
): Promise<{
  project: AdminProjectRecord;
  auditEvent: AdminProjectAuditEvent;
}> {
  return runAdminProjectQuery(
    "createAdminProject",
    "We couldn’t save your changes right now. Please try again.",
    async () => {
      const db = getDb();

      return db.transaction(async (tx) => {
        const [created] = await tx
          .insert(projects)
          .values({
            title: input.title,
            slug: input.slug,
            summary: input.summary,
            description: input.description,
            category: input.category,
            projectType: input.projectType,
            coverImageUrl: input.coverImageUrl,
            gallery: input.gallery,
            technologies: input.technologies,
            isFeatured: input.isFeatured,
            isPublished: input.isPublished,
            displayOrder: input.displayOrder,
          })
          .returning(PROJECT_SELECT);

        const metadata: Record<string, unknown> = {
          slug: created.slug,
          category: created.category,
          projectType: created.projectType,
          isPublished: created.isPublished,
          isFeatured: created.isFeatured,
          displayOrder: created.displayOrder,
        };

        const [auditRow] = await tx
          .insert(auditEvents)
          .values({
            adminUserId: adminId,
            entityType: "project",
            entityId: created.id,
            action: "project_created",
            metadata,
          })
          .returning({
            id: auditEvents.id,
            action: auditEvents.action,
            metadata: auditEvents.metadata,
            createdAt: auditEvents.createdAt,
          });

        const [actor] = await tx
          .select({
            displayName: adminUsers.displayName,
            email: adminUsers.email,
          })
          .from(adminUsers)
          .where(eq(adminUsers.id, adminId))
          .limit(1);

        return {
          project: toAdminProjectRecord(created),
          auditEvent: {
            id: auditRow.id,
            action: auditRow.action,
            metadata: auditRow.metadata,
            createdAt: auditRow.createdAt,
            actorName: actor?.displayName?.trim() || actor?.email || "Admin",
          },
        };
      });
    }
  );
}

export async function updateAdminProject(
  id: string,
  adminId: string,
  input: UpdateProjectInput
): Promise<{
  project: AdminProjectRecord;
  auditEvent: AdminProjectAuditEvent;
} | null> {
  return runAdminProjectQuery(
    "updateAdminProject",
    "We couldn’t save your changes right now. Please try again.",
    async () => {
      const db = getDb();

      return db.transaction(async (tx) => {
        const [existing] = await tx
          .select(PROJECT_SELECT)
          .from(projects)
          .where(eq(projects.id, id))
          .limit(1);

        if (!existing) {
          return null;
        }

        const updates: Partial<typeof projects.$inferInsert> = {
          updatedAt: new Date(),
        };
        const changedFields: string[] = [];

        if (input.title !== undefined && input.title !== existing.title) {
          updates.title = input.title;
          changedFields.push("title");
        }
        if (input.slug !== undefined && input.slug !== existing.slug) {
          updates.slug = input.slug;
          changedFields.push("slug");
        }
        if (input.summary !== undefined && input.summary !== existing.summary) {
          updates.summary = input.summary;
          changedFields.push("summary");
        }
        if (
          input.description !== undefined &&
          input.description !== existing.description
        ) {
          updates.description = input.description;
          changedFields.push("description");
        }
        if (
          input.category !== undefined &&
          input.category !== existing.category
        ) {
          updates.category = input.category;
          changedFields.push("category");
        }
        if (
          input.projectType !== undefined &&
          input.projectType !== existing.projectType
        ) {
          updates.projectType = input.projectType;
          changedFields.push("projectType");
        }
        if (
          input.coverImageUrl !== undefined &&
          input.coverImageUrl !== existing.coverImageUrl
        ) {
          updates.coverImageUrl = input.coverImageUrl;
          changedFields.push("coverImageUrl");
        }
        if (input.gallery !== undefined) {
          updates.gallery = input.gallery;
          if (JSON.stringify(input.gallery) !== JSON.stringify(existing.gallery)) {
            changedFields.push("gallery");
          }
        }
        if (input.technologies !== undefined) {
          updates.technologies = input.technologies;
          if (
            JSON.stringify(input.technologies) !==
            JSON.stringify(existing.technologies)
          ) {
            changedFields.push("technologies");
          }
        }
        if (
          input.isFeatured !== undefined &&
          input.isFeatured !== existing.isFeatured
        ) {
          updates.isFeatured = input.isFeatured;
          changedFields.push("isFeatured");
        }
        if (
          input.isPublished !== undefined &&
          input.isPublished !== existing.isPublished
        ) {
          updates.isPublished = input.isPublished;
          changedFields.push("isPublished");
        }
        if (
          input.displayOrder !== undefined &&
          input.displayOrder !== existing.displayOrder
        ) {
          updates.displayOrder = input.displayOrder;
          changedFields.push("displayOrder");
        }

        const [updated] = await tx
          .update(projects)
          .set(updates)
          .where(eq(projects.id, id))
          .returning(PROJECT_SELECT);

        const metadata: Record<string, unknown> = {
          slug: updated.slug,
          changedFields,
          previousPublished: existing.isPublished,
          nextPublished: updated.isPublished,
          previousFeatured: existing.isFeatured,
          nextFeatured: updated.isFeatured,
          previousType: existing.projectType,
          nextType: updated.projectType,
        };

        const [auditRow] = await tx
          .insert(auditEvents)
          .values({
            adminUserId: adminId,
            entityType: "project",
            entityId: updated.id,
            action: "project_updated",
            metadata,
          })
          .returning({
            id: auditEvents.id,
            action: auditEvents.action,
            metadata: auditEvents.metadata,
            createdAt: auditEvents.createdAt,
          });

        const [actor] = await tx
          .select({
            displayName: adminUsers.displayName,
            email: adminUsers.email,
          })
          .from(adminUsers)
          .where(eq(adminUsers.id, adminId))
          .limit(1);

        return {
          project: toAdminProjectRecord(updated),
          auditEvent: {
            id: auditRow.id,
            action: auditRow.action,
            metadata: auditRow.metadata,
            createdAt: auditRow.createdAt,
            actorName: actor?.displayName?.trim() || actor?.email || "Admin",
          },
        };
      });
    }
  );
}
