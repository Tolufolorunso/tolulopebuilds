import {
  and,
  asc,
  count,
  desc,
  eq,
  ilike,
  inArray,
  isNull,
  or,
  type SQL,
} from "drizzle-orm";
import { resolveValidServiceOption } from "@/lib/config/contact";
import { getDb } from "@/lib/db";
import {
  DatabaseUnavailableError,
  extractDatabaseErrorCode,
  isDatabaseUnavailableError,
} from "@/lib/db/errors";
import {
  auditEvents,
  enquiries,
  prospects,
  type ProspectStatus,
  type WebsiteSignals,
} from "@/lib/db/schema";
import {
  normalizeDomain,
  type AdminProspectsQueryInput,
  type CreateProspectInput,
  type UpdateProspectInput,
} from "@/lib/validation/admin-prospects";

export class DuplicateProspectError extends Error {
  constructor() {
    super("This business is already saved in your prospects list.");
    this.name = "DuplicateProspectError";
  }
}

export class AlreadyConvertedProspectError extends Error {
  constructor() {
    super("This prospect has already been converted to an enquiry.");
    this.name = "AlreadyConvertedProspectError";
  }
}

export class MissingProspectEmailError extends Error {
  constructor() {
    super("Add a real email address to this prospect before converting it to an enquiry.");
    this.name = "MissingProspectEmailError";
  }
}

export interface AdminProspectRecord {
  id: string;
  businessName: string;
  category: string;
  locationQuery: string;
  address: string | null;
  mapsUrl: string | null;
  websiteUrl: string | null;
  normalizedDomain: string | null;
  phone: string | null;
  email: string | null;
  hasWebsite: boolean;
  websiteSignals: WebsiteSignals | Record<string, never>;
  opportunitySummary: string | null;
  recommendedService: string | null;
  fitScore: number;
  status: ProspectStatus;
  whatsappDraft: string | null;
  emailSubjectDraft: string | null;
  emailBodyDraft: string | null;
  adminNotes: string | null;
  lastContactedAt: string | null;
  lastContactChannel: string | null;
  convertedEnquiryId: string | null;
  createdAt: string;
  updatedAt: string;
}

const PROSPECT_SELECT = {
  id: prospects.id,
  businessName: prospects.businessName,
  category: prospects.category,
  locationQuery: prospects.locationQuery,
  address: prospects.address,
  mapsUrl: prospects.mapsUrl,
  websiteUrl: prospects.websiteUrl,
  normalizedDomain: prospects.normalizedDomain,
  phone: prospects.phone,
  email: prospects.email,
  hasWebsite: prospects.hasWebsite,
  websiteSignals: prospects.websiteSignals,
  opportunitySummary: prospects.opportunitySummary,
  recommendedService: prospects.recommendedService,
  fitScore: prospects.fitScore,
  status: prospects.status,
  whatsappDraft: prospects.whatsappDraft,
  emailSubjectDraft: prospects.emailSubjectDraft,
  emailBodyDraft: prospects.emailBodyDraft,
  adminNotes: prospects.adminNotes,
  lastContactedAt: prospects.lastContactedAt,
  lastContactChannel: prospects.lastContactChannel,
  convertedEnquiryId: prospects.convertedEnquiryId,
  createdAt: prospects.createdAt,
  updatedAt: prospects.updatedAt,
};

function mapProspectRow(row: {
  id: string;
  businessName: string;
  category: string;
  locationQuery: string;
  address: string | null;
  mapsUrl: string | null;
  websiteUrl: string | null;
  normalizedDomain: string | null;
  phone: string | null;
  email: string | null;
  hasWebsite: boolean;
  websiteSignals: WebsiteSignals;
  opportunitySummary: string | null;
  recommendedService: string | null;
  fitScore: number;
  status: string;
  whatsappDraft: string | null;
  emailSubjectDraft: string | null;
  emailBodyDraft: string | null;
  adminNotes: string | null;
  lastContactedAt: Date | null;
  lastContactChannel: string | null;
  convertedEnquiryId: string | null;
  createdAt: Date;
  updatedAt: Date;
}): AdminProspectRecord {
  return {
    ...row,
    status: row.status as ProspectStatus,
    lastContactedAt: row.lastContactedAt ? row.lastContactedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function handleDbError(error: unknown, context: string): never {
  if (
    error instanceof DuplicateProspectError ||
    error instanceof AlreadyConvertedProspectError ||
    error instanceof MissingProspectEmailError
  ) {
    throw error;
  }
  const code = extractDatabaseErrorCode(error) ?? "UNKNOWN";
  if (code === "23505" && (context === "create" || context === "update")) {
    throw new DuplicateProspectError();
  }
  if (isDatabaseUnavailableError(error)) {
    console.error(`[db/admin-prospects] ${context} unavailable (code: ${code})`);
    throw new DatabaseUnavailableError();
  }
  console.error(`[db/admin-prospects] ${context} failed (code: ${code})`);
  throw error;
}

function escapeIlikePattern(value: string): string {
  return value.replace(/[\\%_]/g, (match) => `\\${match}`);
}

export async function listAdminProspects(query: AdminProspectsQueryInput): Promise<{
  items: AdminProspectRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  try {
    const db = getDb();
    const conditions = [];

    if (query.status !== "all") {
      conditions.push(eq(prospects.status, query.status));
    }
    if (query.category) {
      conditions.push(eq(prospects.category, query.category));
    }
    if (query.q) {
      const pattern = `%${escapeIlikePattern(query.q)}%`;
      conditions.push(
        or(
          ilike(prospects.businessName, pattern),
          ilike(prospects.locationQuery, pattern),
          ilike(prospects.category, pattern),
          ilike(prospects.normalizedDomain, pattern)
        )
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const orderByClause =
      query.sort === "fit_desc"
        ? [desc(prospects.fitScore), desc(prospects.createdAt)]
        : query.sort === "oldest"
          ? [asc(prospects.createdAt)]
          : [desc(prospects.createdAt)];

    const offset = (query.page - 1) * query.pageSize;

    const [{ total }] = await db
      .select({ total: count() })
      .from(prospects)
      .where(whereClause);

    const rows = await db
      .select(PROSPECT_SELECT)
      .from(prospects)
      .where(whereClause)
      .orderBy(...orderByClause)
      .limit(query.pageSize)
      .offset(offset);

    const totalNum = Number(total ?? 0);
    return {
      items: rows.map(mapProspectRow),
      total: totalNum,
      page: query.page,
      pageSize: query.pageSize,
      totalPages: Math.max(1, Math.ceil(totalNum / query.pageSize)),
    };
  } catch (error) {
    handleDbError(error, "list");
  }
}

export async function getExistingProspectKeys(filter: {
  mapsUrls: string[];
  domains: string[];
}): Promise<{
  mapsUrls: Set<string>;
  domains: Set<string>;
}> {
  const uniqueMapsUrls = Array.from(new Set(filter.mapsUrls.filter(Boolean)));
  const uniqueDomains = Array.from(new Set(filter.domains.filter(Boolean)));
  if (uniqueMapsUrls.length === 0 && uniqueDomains.length === 0) {
    return { mapsUrls: new Set(), domains: new Set() };
  }

  try {
    const db = getDb();
    const conditions: SQL[] = [];
    if (uniqueMapsUrls.length > 0) {
      conditions.push(inArray(prospects.mapsUrl, uniqueMapsUrls));
    }
    if (uniqueDomains.length > 0) {
      conditions.push(inArray(prospects.normalizedDomain, uniqueDomains));
    }

    const rows = await db
      .select({
        mapsUrl: prospects.mapsUrl,
        normalizedDomain: prospects.normalizedDomain,
      })
      .from(prospects)
      .where(conditions.length === 1 ? conditions[0] : or(...conditions));

    const mapsUrls = new Set<string>();
    const domains = new Set<string>();
    for (const row of rows) {
      if (row.mapsUrl) mapsUrls.add(row.mapsUrl);
      if (row.normalizedDomain) domains.add(row.normalizedDomain);
    }
    return { mapsUrls, domains };
  } catch (error) {
    handleDbError(error, "dedupeKeys");
  }
}

export async function getAdminProspectById(
  id: string
): Promise<AdminProspectRecord | null> {
  try {
    const db = getDb();
    const [row] = await db
      .select(PROSPECT_SELECT)
      .from(prospects)
      .where(eq(prospects.id, id))
      .limit(1);
    return row ? mapProspectRow(row) : null;
  } catch (error) {
    handleDbError(error, "get");
  }
}

export async function createAdminProspect(
  adminUserId: string,
  input: CreateProspectInput
): Promise<AdminProspectRecord> {
  try {
    const db = getDb();
    const domain = normalizeDomain(input.websiteUrl);
    const dedupeConditions: SQL[] = [];
    if (input.mapsUrl) dedupeConditions.push(eq(prospects.mapsUrl, input.mapsUrl));
    if (domain) dedupeConditions.push(eq(prospects.normalizedDomain, domain));

    return await db.transaction(async (tx) => {
      if (dedupeConditions.length > 0) {
        const [dup] = await tx
          .select({ id: prospects.id })
          .from(prospects)
          .where(or(...dedupeConditions))
          .limit(1);
        if (dup) {
          throw new DuplicateProspectError();
        }
      }

      const [inserted] = await tx
        .insert(prospects)
        .values({
          businessName: input.businessName,
          category: input.category,
          locationQuery: input.locationQuery,
          address: input.address,
          mapsUrl: input.mapsUrl,
          websiteUrl: input.websiteUrl,
          normalizedDomain: domain,
          phone: input.phone,
          email: input.email,
          hasWebsite: Boolean(input.websiteUrl),
          opportunitySummary: input.opportunitySummary,
          recommendedService: input.recommendedService,
          fitScore: input.fitScore,
          status: "discovered",
        })
        .returning(PROSPECT_SELECT);

      if (!inserted) throw new Error("Prospect insert returned no row.");

      await tx.insert(auditEvents).values({
        adminUserId,
        entityType: "prospect",
        entityId: inserted.id,
        action: "prospect.created",
        metadata: { category: inserted.category, hasWebsite: inserted.hasWebsite },
      });

      return mapProspectRow(inserted);
    });
  } catch (error) {
    handleDbError(error, "create");
  }
}

export async function updateAdminProspect(
  adminUserId: string,
  id: string,
  input: UpdateProspectInput
): Promise<AdminProspectRecord | null> {
  try {
    const db = getDb();
    const now = new Date();

    return await db.transaction(async (tx) => {
      const [existing] = await tx
        .select(PROSPECT_SELECT)
        .from(prospects)
        .where(eq(prospects.id, id))
        .limit(1);
      if (!existing) return null;

      const patch: Record<string, unknown> = { updatedAt: now };
      const changedFields: string[] = [];

      if (input.businessName !== undefined) {
        patch.businessName = input.businessName;
        changedFields.push("businessName");
      }
      if (input.category !== undefined) {
        patch.category = input.category;
        changedFields.push("category");
      }
      if (input.address !== undefined) {
        patch.address = input.address;
        changedFields.push("address");
      }
      if (input.websiteUrl !== undefined) {
        patch.websiteUrl = input.websiteUrl;
        patch.normalizedDomain = normalizeDomain(input.websiteUrl);
        patch.hasWebsite = Boolean(input.websiteUrl);
        changedFields.push("websiteUrl");
      }
      if (input.phone !== undefined) {
        patch.phone = input.phone;
        changedFields.push("phone");
      }
      if (input.email !== undefined) {
        patch.email = input.email;
        changedFields.push("email");
      }
      if (input.opportunitySummary !== undefined) {
        patch.opportunitySummary = input.opportunitySummary;
        changedFields.push("opportunitySummary");
      }
      if (input.recommendedService !== undefined) {
        patch.recommendedService = input.recommendedService;
        changedFields.push("recommendedService");
      }
      if (input.fitScore !== undefined) {
        patch.fitScore = input.fitScore;
        changedFields.push("fitScore");
      }
      if (input.status !== undefined) {
        patch.status = input.status;
        changedFields.push("status");
      }
      if (input.whatsappDraft !== undefined) {
        patch.whatsappDraft = input.whatsappDraft;
        changedFields.push("whatsappDraft");
      }
      if (input.emailSubjectDraft !== undefined) {
        patch.emailSubjectDraft = input.emailSubjectDraft;
        changedFields.push("emailSubjectDraft");
      }
      if (input.emailBodyDraft !== undefined) {
        patch.emailBodyDraft = input.emailBodyDraft;
        changedFields.push("emailBodyDraft");
      }
      if (input.adminNotes !== undefined) {
        patch.adminNotes = input.adminNotes;
        changedFields.push("adminNotes");
      }
      if (input.markContactedChannel !== undefined) {
        patch.lastContactedAt = now;
        patch.lastContactChannel = input.markContactedChannel;
        if (existing.status === "discovered" || existing.status === "draft_ready") {
          patch.status = "contacted";
        }
        changedFields.push("lastContactedChannel");
      }

      const [updated] = await tx
        .update(prospects)
        .set(patch)
        .where(eq(prospects.id, id))
        .returning(PROSPECT_SELECT);

      if (!updated) return null;

      await tx.insert(auditEvents).values({
        adminUserId,
        entityType: "prospect",
        entityId: id,
        action: "prospect.updated",
        metadata: { changedFields, status: updated.status },
      });

      return mapProspectRow(updated);
    });
  } catch (error) {
    handleDbError(error, "update");
  }
}

export async function deleteAdminProspect(
  adminUserId: string,
  id: string
): Promise<boolean> {
  try {
    const db = getDb();
    return await db.transaction(async (tx) => {
      const [deleted] = await tx
        .delete(prospects)
        .where(eq(prospects.id, id))
        .returning({ id: prospects.id, category: prospects.category });
      if (!deleted) return false;

      await tx.insert(auditEvents).values({
        adminUserId,
        entityType: "prospect",
        entityId: id,
        action: "prospect.deleted",
        metadata: { category: deleted.category },
      });
      return true;
    });
  } catch (error) {
    handleDbError(error, "delete");
  }
}

export async function saveProspectWebsiteSignals(
  adminUserId: string,
  id: string,
  signals: WebsiteSignals
): Promise<AdminProspectRecord | null> {
  try {
    const db = getDb();
    const now = new Date();
    return await db.transaction(async (tx) => {
      const [updated] = await tx
        .update(prospects)
        .set({
          websiteSignals: signals,
          hasWebsite: signals.reachable || Boolean(signals.finalUrl),
          updatedAt: now,
        })
        .where(eq(prospects.id, id))
        .returning(PROSPECT_SELECT);

      if (!updated) return null;

      await tx.insert(auditEvents).values({
        adminUserId,
        entityType: "prospect",
        entityId: id,
        action: "prospect.diagnosed",
        metadata: {
          reachable: signals.reachable,
          statusCode: signals.statusCode,
          usesHttps: signals.usesHttps,
        },
      });

      return mapProspectRow(updated);
    });
  } catch (error) {
    handleDbError(error, "diagnose");
  }
}

export async function saveProspectDrafts(
  adminUserId: string,
  id: string,
  drafts: {
    whatsappDraft: string;
    emailSubjectDraft: string;
    emailBodyDraft: string;
    opportunitySummary: string;
    recommendedService: string;
    fitScore: number;
  }
): Promise<AdminProspectRecord | null> {
  try {
    const db = getDb();
    const now = new Date();
    return await db.transaction(async (tx) => {
      const [existing] = await tx
        .select({ id: prospects.id, status: prospects.status })
        .from(prospects)
        .where(eq(prospects.id, id))
        .limit(1);
      if (!existing) return null;

      const nextStatus: ProspectStatus =
        existing.status === "discovered"
          ? "draft_ready"
          : (existing.status as ProspectStatus);

      const [updated] = await tx
        .update(prospects)
        .set({
          whatsappDraft: drafts.whatsappDraft,
          emailSubjectDraft: drafts.emailSubjectDraft,
          emailBodyDraft: drafts.emailBodyDraft,
          opportunitySummary: drafts.opportunitySummary,
          recommendedService: drafts.recommendedService,
          fitScore: drafts.fitScore,
          status: nextStatus,
          updatedAt: now,
        })
        .where(eq(prospects.id, id))
        .returning(PROSPECT_SELECT);

      if (!updated) return null;

      await tx.insert(auditEvents).values({
        adminUserId,
        entityType: "prospect",
        entityId: id,
        action: "prospect.drafted",
        metadata: { recommendedService: drafts.recommendedService, fitScore: drafts.fitScore },
      });

      return mapProspectRow(updated);
    });
  } catch (error) {
    handleDbError(error, "draft");
  }
}

export async function markProspectEmailSent(
  adminUserId: string,
  id: string,
  payload: { subject: string; body: string; to: string; messageId?: string }
): Promise<AdminProspectRecord | null> {
  try {
    const db = getDb();
    const now = new Date();
    return await db.transaction(async (tx) => {
      const [existing] = await tx
        .select({ id: prospects.id, status: prospects.status })
        .from(prospects)
        .where(eq(prospects.id, id))
        .limit(1);
      if (!existing) return null;

      const nextStatus: ProspectStatus =
        existing.status === "discovered" || existing.status === "draft_ready"
          ? "contacted"
          : (existing.status as ProspectStatus);

      const [updated] = await tx
        .update(prospects)
        .set({
          email: payload.to,
          emailSubjectDraft: payload.subject,
          emailBodyDraft: payload.body,
          status: nextStatus,
          lastContactedAt: now,
          lastContactChannel: "email",
          updatedAt: now,
        })
        .where(eq(prospects.id, id))
        .returning(PROSPECT_SELECT);

      if (!updated) return null;

      await tx.insert(auditEvents).values({
        adminUserId,
        entityType: "prospect",
        entityId: id,
        action: "prospect.email_sent",
        metadata: {
          channel: "resend",
          hasMessageId: Boolean(payload.messageId),
        },
      });

      return mapProspectRow(updated);
    });
  } catch (error) {
    handleDbError(error, "emailSent");
  }
}

export async function convertProspectToEnquiry(
  adminUserId: string,
  id: string
): Promise<{ prospect: AdminProspectRecord; enquiryId: string } | null> {
  try {
    const db = getDb();
    const now = new Date();

    return await db.transaction(async (tx) => {
      const [existing] = await tx
        .select(PROSPECT_SELECT)
        .from(prospects)
        .where(eq(prospects.id, id))
        .for("update")
        .limit(1);
      if (!existing) return null;

      if (existing.convertedEnquiryId) {
        throw new AlreadyConvertedProspectError();
      }

      const realEmail = existing.email?.trim();
      if (!realEmail) {
        throw new MissingProspectEmailError();
      }

      const validService =
        resolveValidServiceOption(existing.recommendedService) ||
        "Other / Not sure yet";
      const description =
        existing.opportunitySummary?.trim() ||
        `Outbound prospect from ${existing.locationQuery} (${existing.category}).`;

      const [createdEnquiry] = await tx
        .insert(enquiries)
        .values({
          fullName: existing.businessName,
          email: realEmail,
          company: existing.businessName,
          country: existing.locationQuery,
          service: validService,
          budgetRange: null,
          projectDescription: description,
          timeline: null,
          referralSource: "Outbound prospecting",
          status: "new",
          adminNotes: existing.adminNotes,
        })
        .returning({ id: enquiries.id });

      if (!createdEnquiry) {
        throw new Error("Enquiry insert returned no row during conversion.");
      }

      const [updatedProspect] = await tx
        .update(prospects)
        .set({
          status: "converted",
          convertedEnquiryId: createdEnquiry.id,
          updatedAt: now,
        })
        .where(and(eq(prospects.id, id), isNull(prospects.convertedEnquiryId)))
        .returning(PROSPECT_SELECT);

      if (!updatedProspect) {
        throw new AlreadyConvertedProspectError();
      }

      await tx.insert(auditEvents).values([
        {
          adminUserId,
          entityType: "prospect",
          entityId: id,
          action: "prospect.converted",
          metadata: { enquiryId: createdEnquiry.id },
        },
        {
          adminUserId,
          entityType: "enquiry",
          entityId: createdEnquiry.id,
          action: "enquiry.created_from_prospect",
          metadata: { prospectId: id },
        },
      ]);

      return {
        prospect: mapProspectRow(updatedProspect),
        enquiryId: createdEnquiry.id,
      };
    });
  } catch (error) {
    handleDbError(error, "convert");
  }
}
