import { z } from "zod";
import { PROJECT_CATEGORIES } from "@/lib/config/projects";
import { sanitizeImageSrc } from "@/lib/config/site";
import { PROJECT_TYPES } from "@/lib/db/schema";

export const MAX_ADMIN_PROJECT_BODY_BYTES = 32 * 1024;
export const DEFAULT_PROJECTS_PAGE_SIZE = 20;
export const MAX_PROJECTS_PAGE_SIZE = 50;
export const MAX_GALLERY_ITEMS = 12;
export const MAX_TECHNOLOGY_ITEMS = 20;

const PROJECT_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const projectIdSchema = z
  .string()
  .uuid("Invalid project identifier.");

const projectSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, "Slug must be at least 2 characters.")
  .max(120, "Slug must be 120 characters or fewer.")
  .regex(
    PROJECT_SLUG_RE,
    "Use lowercase letters, numbers, and single hyphens only (for example, school-portal)."
  );

const coverImageUrlSchema = z
  .string()
  .trim()
  .max(500, "Cover image URL must be 500 characters or fewer.")
  .nullable()
  .optional()
  .transform((value) => {
    if (value === undefined) return undefined;
    if (value === null || value.length === 0) return null;
    return value;
  })
  .refine(
    (value) => value === undefined || value === null || sanitizeImageSrc(value) !== null,
    "Cover image must be a valid https:// URL or a root-relative path starting with /."
  )
  .transform((value) => {
    if (value === undefined || value === null) return value;
    return sanitizeImageSrc(value);
  });

const galleryItemSchema = z
  .string()
  .trim()
  .min(1, "Gallery image URL cannot be empty.")
  .max(500, "Gallery image URL must be 500 characters or fewer.")
  .refine(
    (value) => sanitizeImageSrc(value) !== null,
    "Each gallery image must be a valid https:// URL or a root-relative path starting with /."
  )
  .transform((value) => sanitizeImageSrc(value) as string);

const gallerySchema = z
  .array(galleryItemSchema)
  .max(MAX_GALLERY_ITEMS, `Add up to ${MAX_GALLERY_ITEMS} gallery images.`)
  .transform((items) => Array.from(new Set(items)));

const technologyItemSchema = z
  .string()
  .trim()
  .min(1, "Technology name cannot be empty.")
  .max(48, "Each technology name must be 48 characters or fewer.");

const technologiesSchema = z
  .array(technologyItemSchema)
  .max(MAX_TECHNOLOGY_ITEMS, `Add up to ${MAX_TECHNOLOGY_ITEMS} technologies.`)
  .transform((items) => Array.from(new Set(items)));

const descriptionSchema = z
  .string()
  .max(12000, "Description must be 12,000 characters or fewer.")
  .nullable()
  .optional()
  .transform((value) => {
    if (value === undefined) return undefined;
    if (value === null) return null;
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  });

export const adminProjectsQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .max(120, "Search query is too long.")
    .optional()
    .transform((value) => (value && value.length > 0 ? value : undefined)),
  projectType: z.enum(["all", ...PROJECT_TYPES]).default("all"),
  category: z.enum(PROJECT_CATEGORIES).optional(),
  published: z.enum(["all", "published", "draft"]).default("all"),
  sort: z.enum(["display_order", "newest", "oldest"]).default("display_order"),
  page: z.coerce.number().int().min(1).max(10000).default(1),
  pageSize: z.coerce
    .number()
    .int()
    .min(1)
    .max(MAX_PROJECTS_PAGE_SIZE)
    .default(DEFAULT_PROJECTS_PAGE_SIZE),
});

export type AdminProjectsQueryInput = z.infer<typeof adminProjectsQuerySchema>;

export const createProjectSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Title must be at least 2 characters.")
      .max(140, "Title must be 140 characters or fewer."),
    slug: projectSlugSchema,
    summary: z
      .string()
      .trim()
      .min(10, "Summary must be at least 10 characters.")
      .max(400, "Summary must be 400 characters or fewer."),
    description: descriptionSchema.transform((value) => value ?? null),
    category: z.enum(PROJECT_CATEGORIES, {
      message: "Select a valid project category.",
    }),
    projectType: z.enum(PROJECT_TYPES, {
      message: "Project type must be client, concept, or internal.",
    }),
    coverImageUrl: coverImageUrlSchema.transform((value) => value ?? null),
    gallery: gallerySchema.default([]),
    technologies: technologiesSchema.default([]),
    isFeatured: z.boolean().default(false),
    isPublished: z.boolean().default(false),
    displayOrder: z.coerce
      .number()
      .int("Display order must be a whole number.")
      .min(0, "Display order must be 0 or greater.")
      .max(9999, "Display order must be 9999 or fewer.")
      .default(0),
  })
  .strict();

export type CreateProjectInput = z.infer<typeof createProjectSchema>;

export const updateProjectSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Title must be at least 2 characters.")
      .max(140, "Title must be 140 characters or fewer.")
      .optional(),
    slug: projectSlugSchema.optional(),
    summary: z
      .string()
      .trim()
      .min(10, "Summary must be at least 10 characters.")
      .max(400, "Summary must be 400 characters or fewer.")
      .optional(),
    description: descriptionSchema,
    category: z
      .enum(PROJECT_CATEGORIES, {
        message: "Select a valid project category.",
      })
      .optional(),
    projectType: z
      .enum(PROJECT_TYPES, {
        message: "Project type must be client, concept, or internal.",
      })
      .optional(),
    coverImageUrl: coverImageUrlSchema,
    gallery: gallerySchema.optional(),
    technologies: technologiesSchema.optional(),
    isFeatured: z.boolean().optional(),
    isPublished: z.boolean().optional(),
    displayOrder: z.coerce
      .number()
      .int("Display order must be a whole number.")
      .min(0, "Display order must be 0 or greater.")
      .max(9999, "Display order must be 9999 or fewer.")
      .optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.title !== undefined ||
      data.slug !== undefined ||
      data.summary !== undefined ||
      data.description !== undefined ||
      data.category !== undefined ||
      data.projectType !== undefined ||
      data.coverImageUrl !== undefined ||
      data.gallery !== undefined ||
      data.technologies !== undefined ||
      data.isFeatured !== undefined ||
      data.isPublished !== undefined ||
      data.displayOrder !== undefined,
    { message: "Provide at least one field to update." }
  );

export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
