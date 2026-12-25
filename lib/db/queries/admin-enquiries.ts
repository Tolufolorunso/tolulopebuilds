import { and, asc, count, desc, eq, gte, ilike, lte, or, sql } from "drizzle-orm";
import { getDb } from "@/lib/db";
import {
  DatabaseUnavailableError,
  extractDatabaseErrorCode,
  isDatabaseUnavailableError,
} from "@/lib/db/errors";
import {
  adminUsers,
  auditEvents,
  enquiries,
  projects,
  type EnquiryStatus,
} from "@/lib/db/schema";
import type {
  AdminEnquiriesQueryInput,
  UpdateEnquiryInput,
} from "@/lib/validation/admin-enquiries";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface AdminEnquiryListItem {
  id: string;
  fullName: string;
  email: string;
  company: string | null;
  country: string;
  service: string;
  status: EnquiryStatus;
  createdAt: Date;
  updatedAt: Date;
  archivedAt: Date | null;
}

export interface AdminEnquiryDetail extends AdminEnquiryListItem {
  budgetRange: string | null;
  projectDescription: string;
  timeline: string | null;
  referralSource: string | null;
  adminNotes: string | null;
}

export interface AdminAuditEventItem {
  id: string;
  action: string;
  metadata: Record<string, unknown>;
  createdAt: Date;
  actorName: string;
}

export interface AdminDashboardOverview {
  counts: {
    total: number;
    newCount: number;
    inProgressCount: number;
    wonCount: number;
    publishedProjectsCount: number;
  };
  recentEnquiries: AdminEnquiryListItem[];
  enquiriesByService: Array<{ service: string; count: number }>;
}

export interface AdminEnquiriesPage {
  items: AdminEnquiryListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

function escapeIlikePattern(value: string): string {
  return value.replace(/[\\%_]/g, (match) => `\\${match}`);
}

async function runAdminQuery<T>(
  operation: string,
  execute: () => Promise<T>
): Promise<T> {
  try {
    return await execute();
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      throw new DatabaseUnavailableError();
    }
    const code = extractDatabaseErrorCode(error) ?? "UNKNOWN";
    console.error(`[db] admin query failed (${operation}, code: ${code})`);
    throw new Error("We couldn’t load this information. Please try again.");
  }
}

export async function getAdminDashboardOverview(): Promise<AdminDashboardOverview> {
  return runAdminQuery("getAdminDashboardOverview", async () => {
    const db = getDb();

    const [
      statusCountsRows,
      publishedProjectsRows,
      recentRows,
      serviceBreakdownRows,
    ] = await Promise.all([
      db
        .select({
          total: sql<number>`count(*)::int`,
          newCount: sql<number>`count(*) filter (where ${enquiries.status} = 'new')::int`,
          inProgressCount: sql<number>`count(*) filter (where ${enquiries.status} in ('reviewing', 'contacted', 'proposal_sent', 'in_progress'))::int`,
          wonCount: sql<number>`count(*) filter (where ${enquiries.status} = 'won')::int`,
        })
        .from(enquiries),
      db
        .select({ value: count() })
        .from(projects)
        .where(eq(projects.isPublished, true)),
      db
        .select({
          id: enquiries.id,
          fullName: enquiries.fullName,
          email: enquiries.email,
          company: enquiries.company,
          country: enquiries.country,
          service: enquiries.service,
          status: enquiries.status,
          createdAt: enquiries.createdAt,
          updatedAt: enquiries.updatedAt,
          archivedAt: enquiries.archivedAt,
        })
        .from(enquiries)
        .orderBy(desc(enquiries.createdAt))
        .limit(6),
      db
        .select({
          service: enquiries.service,
          value: count(),
        })
        .from(enquiries)
        .groupBy(enquiries.service)
        .orderBy(desc(count()), asc(enquiries.service)),
    ]);

    const statusCounts = statusCountsRows[0];

    return {
      counts: {
        total: Number(statusCounts?.total ?? 0),
        newCount: Number(statusCounts?.newCount ?? 0),
        inProgressCount: Number(statusCounts?.inProgressCount ?? 0),
        wonCount: Number(statusCounts?.wonCount ?? 0),
        publishedProjectsCount: Number(publishedProjectsRows[0]?.value ?? 0),
      },
      recentEnquiries: recentRows.map((row) => ({
        ...row,
        status: row.status as EnquiryStatus,
      })),
      enquiriesByService: serviceBreakdownRows.map((row) => ({
        service: row.service,
        count: Number(row.value),
      })),
    };
  });
}

export async function listAdminEnquiries(
  filters: AdminEnquiriesQueryInput
): Promise<AdminEnquiriesPage> {
  return runAdminQuery("listAdminEnquiries", async () => {
    const db = getDb();
    const conditions = [];

    if (filters.status) {
      conditions.push(eq(enquiries.status, filters.status));
    }

    if (filters.service) {
      conditions.push(eq(enquiries.service, filters.service));
    }

    if (filters.from) {
      const fromDate = new Date(`${filters.from}T00:00:00.000Z`);
      if (!Number.isNaN(fromDate.getTime())) {
        conditions.push(gte(enquiries.createdAt, fromDate));
      }
    }

    if (filters.to) {
      const toDate = new Date(`${filters.to}T23:59:59.999Z`);
      if (!Number.isNaN(toDate.getTime())) {
        conditions.push(lte(enquiries.createdAt, toDate));
      }
    }

    if (filters.q) {
      const pattern = `%${escapeIlikePattern(filters.q)}%`;
      const searchConds = [
        ilike(enquiries.fullName, pattern),
        ilike(enquiries.email, pattern),
        ilike(enquiries.company, pattern),
      ];
      if (UUID_RE.test(filters.q)) {
        searchConds.push(eq(enquiries.id, filters.q));
      }
      conditions.push(or(...searchConds));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const orderBy =
      filters.sort === "oldest"
        ? asc(enquiries.createdAt)
        : desc(enquiries.createdAt);
    const offset = (filters.page - 1) * filters.pageSize;

    const [totalRows, rows] = await Promise.all([
      db.select({ value: count() }).from(enquiries).where(whereClause),
      db
        .select({
          id: enquiries.id,
          fullName: enquiries.fullName,
          email: enquiries.email,
          company: enquiries.company,
          country: enquiries.country,
          service: enquiries.service,
          status: enquiries.status,
          createdAt: enquiries.createdAt,
          updatedAt: enquiries.updatedAt,
          archivedAt: enquiries.archivedAt,
        })
        .from(enquiries)
        .where(whereClause)
        .orderBy(orderBy)
        .limit(filters.pageSize)
        .offset(offset),
    ]);

    const total = Number(totalRows[0]?.value ?? 0);
    const totalPages = Math.max(1, Math.ceil(total / filters.pageSize));

    return {
      items: rows.map((row) => ({
        ...row,
        status: row.status as EnquiryStatus,
      })),
      total,
      page: filters.page,
      pageSize: filters.pageSize,
      totalPages,
    };
  });
}

export async function getAdminEnquiryDetail(id: string): Promise<{
  enquiry: AdminEnquiryDetail;
  auditEvents: AdminAuditEventItem[];
} | null> {
  return runAdminQuery("getAdminEnquiryDetail", async () => {
    const db = getDb();

    const rows = await db
      .select({
        id: enquiries.id,
        fullName: enquiries.fullName,
        email: enquiries.email,
        company: enquiries.company,
        country: enquiries.country,
        service: enquiries.service,
        budgetRange: enquiries.budgetRange,
        projectDescription: enquiries.projectDescription,
        timeline: enquiries.timeline,
        referralSource: enquiries.referralSource,
        status: enquiries.status,
        adminNotes: enquiries.adminNotes,
        createdAt: enquiries.createdAt,
        updatedAt: enquiries.updatedAt,
        archivedAt: enquiries.archivedAt,
      })
      .from(enquiries)
      .where(eq(enquiries.id, id))
      .limit(1);

    const row = rows[0];
    if (!row) return null;

    const eventRows = await db
      .select({
        id: auditEvents.id,
        action: auditEvents.action,
        metadata: auditEvents.metadata,
        createdAt: auditEvents.createdAt,
        actorDisplayName: adminUsers.displayName,
        actorEmail: adminUsers.email,
      })
      .from(auditEvents)
      .innerJoin(adminUsers, eq(auditEvents.adminUserId, adminUsers.id))
      .where(
        and(
          eq(auditEvents.entityType, "enquiry"),
          eq(auditEvents.entityId, id)
        )
      )
      .orderBy(desc(auditEvents.createdAt))
      .limit(50);

    return {
      enquiry: {
        ...row,
        status: row.status as EnquiryStatus,
      },
      auditEvents: eventRows.map((event) => ({
        id: event.id,
        action: event.action,
        metadata: event.metadata,
        createdAt: event.createdAt,
        actorName: event.actorDisplayName?.trim() || event.actorEmail,
      })),
    };
  });
}

export async function updateAdminEnquiry(
  id: string,
  adminUserId: string,
  input: UpdateEnquiryInput
): Promise<{
  enquiry: AdminEnquiryDetail;
  auditEvent: AdminAuditEventItem;
} | null> {
  return runAdminQuery("updateAdminEnquiry", async () => {
    const db = getDb();

    return db.transaction(async (tx) => {
      const existingRows = await tx
        .select({
          id: enquiries.id,
          status: enquiries.status,
          adminNotes: enquiries.adminNotes,
          archivedAt: enquiries.archivedAt,
        })
        .from(enquiries)
        .where(eq(enquiries.id, id))
        .limit(1);

      const existing = existingRows[0];
      if (!existing) return null;

      const now = new Date();
      let nextStatus: EnquiryStatus =
        input.status ?? (existing.status as EnquiryStatus);
      let nextArchivedAt: Date | null = existing.archivedAt;

      if (input.archived === true) {
        nextStatus = "archived";
        nextArchivedAt = existing.archivedAt ?? now;
      } else if (input.archived === false) {
        nextArchivedAt = null;
        if (nextStatus === "archived") {
          nextStatus = "reviewing";
        }
      } else if (input.status === "archived") {
        nextArchivedAt = existing.archivedAt ?? now;
      } else if (input.status && existing.archivedAt) {
        nextArchivedAt = null;
      }

      const nextNotes =
        input.adminNotes !== undefined ? input.adminNotes : existing.adminNotes;

      const [updated] = await tx
        .update(enquiries)
        .set({
          status: nextStatus,
          adminNotes: nextNotes,
          archivedAt: nextArchivedAt,
          updatedAt: now,
        })
        .where(eq(enquiries.id, id))
        .returning({
          id: enquiries.id,
          fullName: enquiries.fullName,
          email: enquiries.email,
          company: enquiries.company,
          country: enquiries.country,
          service: enquiries.service,
          budgetRange: enquiries.budgetRange,
          projectDescription: enquiries.projectDescription,
          timeline: enquiries.timeline,
          referralSource: enquiries.referralSource,
          status: enquiries.status,
          adminNotes: enquiries.adminNotes,
          createdAt: enquiries.createdAt,
          updatedAt: enquiries.updatedAt,
          archivedAt: enquiries.archivedAt,
        });

      const metadata: Record<string, unknown> = {
        previousStatus: existing.status,
        nextStatus,
        notesUpdated:
          input.adminNotes !== undefined &&
          input.adminNotes !== existing.adminNotes,
        archivedChanged: Boolean(existing.archivedAt) !== Boolean(nextArchivedAt),
      };

      const action =
        input.archived === true
          ? "enquiry.archived"
          : input.archived === false
            ? "enquiry.unarchived"
            : "enquiry.updated";

      const [createdEvent] = await tx
        .insert(auditEvents)
        .values({
          adminUserId,
          entityType: "enquiry",
          entityId: id,
          action,
          metadata,
        })
        .returning({
          id: auditEvents.id,
          action: auditEvents.action,
          metadata: auditEvents.metadata,
          createdAt: auditEvents.createdAt,
        });

      const actorRows = await tx
        .select({
          displayName: adminUsers.displayName,
          email: adminUsers.email,
        })
        .from(adminUsers)
        .where(eq(adminUsers.id, adminUserId))
        .limit(1);

      const actorName =
        actorRows[0]?.displayName?.trim() || actorRows[0]?.email || "Admin";

      return {
        enquiry: {
          ...updated,
          status: updated.status as EnquiryStatus,
        },
        auditEvent: {
          id: createdEvent.id,
          action: createdEvent.action,
          metadata: createdEvent.metadata,
          createdAt: createdEvent.createdAt,
          actorName,
        },
      };
    });
  });
}
