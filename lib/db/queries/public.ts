import { and, asc, desc, eq } from "drizzle-orm";
import {
  buildWhatsappUrl,
  getPublicSiteConfig,
  sanitizeEmail,
  sanitizeHttpsUrl,
  type SocialLink,
} from "@/lib/config/site";
import { getDb } from "@/lib/db";
import {
  DatabaseUnavailableError,
  extractDatabaseErrorCode,
  isDatabaseUnavailableError,
} from "@/lib/db/errors";
import { projects, services, siteSettings, type ProjectType } from "@/lib/db/schema";

const MAX_PUBLIC_PROJECTS_LIMIT = 100;

export interface PublicServiceRecord {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: string | null;
  deliverables: string[];
  displayOrder: number;
}

export interface PublicProjectSummary {
  id: string;
  title: string;
  slug: string;
  summary: string;
  category: string;
  projectType: ProjectType;
  coverImageUrl: string | null;
  technologies: string[];
  isFeatured: boolean;
  displayOrder: number;
}

export interface PublicProjectDetail extends PublicProjectSummary {
  description: string | null;
  gallery: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface PublicSiteSettingsRecord {
  studioName: string;
  contactEmail: string | null;
  whatsappUrl: string | null;
  socialLinks: SocialLink[];
  defaultMetaTitle: string | null;
  defaultMetaDescription: string | null;
}

async function runPublicQuery<T>(operation: string, execute: () => Promise<T>): Promise<T> {
  try {
    return await execute();
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      throw new DatabaseUnavailableError();
    }
    const code = extractDatabaseErrorCode(error) ?? "UNKNOWN";
    console.error(`[db] public query failed (${operation}, code: ${code})`);
    throw new Error("We couldn't load this information right now. Please try again.");
  }
}

function mapSocialLinks(raw: Record<string, string> | null | undefined): SocialLink[] {
  if (!raw || typeof raw !== "object") return [];
  const results: SocialLink[] = [];
  for (const [label, url] of Object.entries(raw)) {
    if (typeof url !== "string") continue;
    const href = sanitizeHttpsUrl(url);
    if (href) {
      results.push({ label, href });
    }
  }
  return results;
}

export async function getVisibleServices(): Promise<PublicServiceRecord[]> {
  return runPublicQuery("getVisibleServices", async () => {
    const db = getDb();
    return db
      .select({
        id: services.id,
        title: services.title,
        slug: services.slug,
        shortDescription: services.shortDescription,
        description: services.description,
        deliverables: services.deliverables,
        displayOrder: services.displayOrder,
      })
      .from(services)
      .where(eq(services.isVisible, true))
      .orderBy(asc(services.displayOrder), asc(services.title));
  });
}

export async function getServiceBySlug(
  slug: string
): Promise<PublicServiceRecord | null> {
  return runPublicQuery("getServiceBySlug", async () => {
    const db = getDb();
    const rows = await db
      .select({
        id: services.id,
        title: services.title,
        slug: services.slug,
        shortDescription: services.shortDescription,
        description: services.description,
        deliverables: services.deliverables,
        displayOrder: services.displayOrder,
      })
      .from(services)
      .where(and(eq(services.slug, slug), eq(services.isVisible, true)))
      .limit(1);

    return rows[0] ?? null;
  });
}

export interface GetPublishedProjectsOptions {
  featuredOnly?: boolean;
  category?: string;
  limit?: number;
}

export async function getPublishedProjects(
  options: GetPublishedProjectsOptions = {}
): Promise<PublicProjectSummary[]> {
  return runPublicQuery("getPublishedProjects", async () => {
    const db = getDb();
    const conditions = [eq(projects.isPublished, true)];

    if (options.featuredOnly) {
      conditions.push(eq(projects.isFeatured, true));
    }
    if (options.category) {
      conditions.push(eq(projects.category, options.category));
    }

    const effectiveLimit =
      typeof options.limit === "number" &&
      Number.isFinite(options.limit) &&
      options.limit > 0
        ? Math.min(Math.trunc(options.limit), MAX_PUBLIC_PROJECTS_LIMIT)
        : MAX_PUBLIC_PROJECTS_LIMIT;

    const rows = await db
      .select({
        id: projects.id,
        title: projects.title,
        slug: projects.slug,
        summary: projects.summary,
        category: projects.category,
        projectType: projects.projectType,
        coverImageUrl: projects.coverImageUrl,
        technologies: projects.technologies,
        isFeatured: projects.isFeatured,
        displayOrder: projects.displayOrder,
      })
      .from(projects)
      .where(and(...conditions))
      .orderBy(asc(projects.displayOrder), desc(projects.createdAt))
      .limit(effectiveLimit);

    return rows.map((row) => ({
      ...row,
      projectType: row.projectType as ProjectType,
    }));
  });
}

export async function getPublishedProjectBySlug(
  slug: string
): Promise<PublicProjectDetail | null> {
  return runPublicQuery("getPublishedProjectBySlug", async () => {
    const db = getDb();
    const rows = await db
      .select({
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
        displayOrder: projects.displayOrder,
        createdAt: projects.createdAt,
        updatedAt: projects.updatedAt,
      })
      .from(projects)
      .where(and(eq(projects.slug, slug), eq(projects.isPublished, true)))
      .limit(1);

    const row = rows[0];
    if (!row) return null;

    return {
      ...row,
      projectType: row.projectType as ProjectType,
    };
  });
}

export async function getPublicSiteSettings(): Promise<PublicSiteSettingsRecord> {
  return runPublicQuery("getPublicSiteSettings", async () => {
    const fallback = getPublicSiteConfig();
    const db = getDb();

    const rows = await db
      .select({
        studioName: siteSettings.studioName,
        contactEmail: siteSettings.contactEmail,
        whatsappNumber: siteSettings.whatsappNumber,
        socialLinks: siteSettings.socialLinks,
        defaultMetaTitle: siteSettings.defaultMetaTitle,
        defaultMetaDescription: siteSettings.defaultMetaDescription,
      })
      .from(siteSettings)
      .where(eq(siteSettings.id, 1))
      .limit(1);

    const row = rows[0];
    if (!row) {
      return {
        studioName: fallback.studioName,
        contactEmail: fallback.contactEmail,
        whatsappUrl: fallback.whatsappUrl,
        socialLinks: fallback.socialLinks,
        defaultMetaTitle: null,
        defaultMetaDescription: null,
      };
    }

    const dbSocials = mapSocialLinks(row.socialLinks);
    return {
      studioName: row.studioName.trim() || fallback.studioName,
      contactEmail: sanitizeEmail(row.contactEmail) ?? fallback.contactEmail,
      whatsappUrl: buildWhatsappUrl(row.whatsappNumber) ?? fallback.whatsappUrl,
      socialLinks: dbSocials.length > 0 ? dbSocials : fallback.socialLinks,
      defaultMetaTitle: row.defaultMetaTitle?.trim() || null,
      defaultMetaDescription: row.defaultMetaDescription?.trim() || null,
    };
  });
}
