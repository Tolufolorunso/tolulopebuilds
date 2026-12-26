import { cache } from "react";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/lib/db";
import {
  DatabaseUnavailableError,
  extractDatabaseErrorCode,
  isDatabaseUnavailableError,
} from "@/lib/db/errors";
import { projects, type ProjectType } from "@/lib/db/schema";

const MAX_PUBLIC_PROJECTS_LIMIT = 100;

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

async function runPublicQuery<T>(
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
    console.error(`[db] public query failed (${operation}, code: ${code})`);
    throw new Error(
      "We couldn't load this information right now. Please try again."
    );
  }
}

export interface GetPublishedProjectsOptions {
  featuredOnly?: boolean;
  category?: string;
  categories?: string[];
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
    if (options.categories && options.categories.length > 0) {
      conditions.push(inArray(projects.category, options.categories));
    } else if (options.category) {
      conditions.push(eq(projects.category, options.category));
    }

    const truncatedLimit =
      typeof options.limit === "number" && Number.isFinite(options.limit)
        ? Math.trunc(options.limit)
        : 0;
    const effectiveLimit =
      truncatedLimit >= 1
        ? Math.min(truncatedLimit, MAX_PUBLIC_PROJECTS_LIMIT)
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

export const getPublishedProjectBySlug = cache(
  async function getPublishedProjectBySlug(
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
);
