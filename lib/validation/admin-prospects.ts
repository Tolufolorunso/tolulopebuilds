import { z } from "zod";
import {
  buildProspectWhatsappUrl,
  normalizeDomain,
  PROSPECT_STATUS_LABELS,
  sanitizeHttpOrHttpsUrl,
} from "@/lib/config/prospects";
import { sanitizeEmail } from "@/lib/config/site";
import { PROSPECT_STATUSES } from "@/lib/db/schema";

export {
  buildProspectWhatsappUrl,
  normalizeDomain,
  PROSPECT_STATUS_LABELS,
  sanitizeHttpOrHttpsUrl,
};

export const MAX_ADMIN_PROSPECT_BODY_BYTES = 24 * 1024;
export const DEFAULT_PROSPECTS_PAGE_SIZE = 20;
export const MAX_PROSPECTS_PAGE_SIZE = 50;

export const PROSPECT_ID_SCHEMA = z.string().uuid("Invalid prospect identifier.");

const optionalTrimmed = (maxLength: number, label: string) =>
  z
    .string()
    .trim()
    .max(maxLength, `${label} must be ${maxLength} characters or fewer.`)
    .nullable()
    .optional()
    .transform((value) => {
      if (value === undefined) return undefined;
      if (value === null || value.length === 0) return null;
      return value;
    });

const optionalHttpUrl = (label: string) =>
  z
    .string()
    .trim()
    .max(600, `${label} must be 600 characters or fewer.`)
    .nullable()
    .optional()
    .transform((value) => {
      if (value === undefined) return undefined;
      if (value === null || value.length === 0) return null;
      return value;
    })
    .refine(
      (value) =>
        value === undefined ||
        value === null ||
        sanitizeHttpOrHttpsUrl(value) !== null,
      `${label} must be a valid http:// or https:// URL.`
    )
    .transform((value) => {
      if (value === undefined || value === null) return value;
      return sanitizeHttpOrHttpsUrl(value);
    });

const optionalEmail = z
  .string()
  .trim()
  .max(254, "Email must be 254 characters or fewer.")
  .nullable()
  .optional()
  .transform((value) => {
    if (value === undefined) return undefined;
    if (value === null || value.length === 0) return null;
    return value.toLowerCase();
  })
  .refine(
    (value) =>
      value === undefined || value === null || sanitizeEmail(value) !== null,
    "Enter a valid email address."
  );

export const discoverProspectsSchema = z
  .object({
    locationQuery: z
      .string()
      .trim()
      .min(2, "Enter a city, area, or neighbourhood.")
      .max(140, "Location must be 140 characters or fewer."),
    category: z
      .string()
      .trim()
      .min(2, "Enter a business category or sector.")
      .max(100, "Category must be 100 characters or fewer."),
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
    maxResults: z.coerce.number().int().min(1).max(10).default(6),
  })
  .strict()
  .refine(
    (data) => (data.latitude === undefined) === (data.longitude === undefined),
    {
      message: "Provide both latitude and longitude together.",
      path: ["latitude"],
    }
  );

export type DiscoverProspectsInput = z.infer<typeof discoverProspectsSchema>;

export const createProspectSchema = z
  .object({
    businessName: z
      .string()
      .trim()
      .min(2, "Business name must be at least 2 characters.")
      .max(160, "Business name must be 160 characters or fewer."),
    category: z
      .string()
      .trim()
      .min(2, "Category must be at least 2 characters.")
      .max(100, "Category must be 100 characters or fewer."),
    locationQuery: z
      .string()
      .trim()
      .min(2, "Location must be at least 2 characters.")
      .max(140, "Location must be 140 characters or fewer."),
    address: optionalTrimmed(300, "Address").transform((v) => v ?? null),
    mapsUrl: optionalHttpUrl("Google Maps URL").transform((v) => v ?? null),
    websiteUrl: optionalHttpUrl("Website URL").transform((v) => v ?? null),
    phone: optionalTrimmed(40, "Phone number").transform((v) => v ?? null),
    email: optionalEmail.transform((v) => v ?? null),
    opportunitySummary: optionalTrimmed(1200, "Opportunity summary").transform(
      (v) => v ?? null
    ),
    recommendedService: optionalTrimmed(120, "Recommended service").transform(
      (v) => v ?? null
    ),
    fitScore: z.coerce.number().int().min(0).max(100).default(50),
  })
  .strict();

export type CreateProspectInput = z.infer<typeof createProspectSchema>;

export const updateProspectSchema = z
  .object({
    businessName: z
      .string()
      .trim()
      .min(2, "Business name must be at least 2 characters.")
      .max(160, "Business name must be 160 characters or fewer.")
      .optional(),
    category: z.string().trim().min(2).max(100).optional(),
    address: optionalTrimmed(300, "Address"),
    websiteUrl: optionalHttpUrl("Website URL"),
    phone: optionalTrimmed(40, "Phone number"),
    email: optionalEmail,
    opportunitySummary: optionalTrimmed(1200, "Opportunity summary"),
    recommendedService: optionalTrimmed(120, "Recommended service"),
    fitScore: z.coerce.number().int().min(0).max(100).optional(),
    status: z.enum(PROSPECT_STATUSES).optional(),
    whatsappDraft: optionalTrimmed(1500, "WhatsApp draft"),
    emailSubjectDraft: optionalTrimmed(160, "Email subject"),
    emailBodyDraft: optionalTrimmed(4000, "Email body"),
    adminNotes: optionalTrimmed(4000, "Admin notes"),
    markContactedChannel: z.enum(["whatsapp", "email", "phone", "other"]).optional(),
  })
  .strict();

export type UpdateProspectInput = z.infer<typeof updateProspectSchema>;

export const sendProspectEmailSchema = z
  .object({
    to: z
      .string()
      .trim()
      .max(254)
      .transform((v) => v.toLowerCase())
      .refine((v) => sanitizeEmail(v) !== null, "Enter a valid recipient email address.")
      .optional(),
    subject: z
      .string()
      .trim()
      .min(3, "Subject must be at least 3 characters.")
      .max(160, "Subject must be 160 characters or fewer.")
      .optional(),
    body: z
      .string()
      .trim()
      .min(10, "Email body must be at least 10 characters.")
      .max(4000, "Email body must be 4000 characters or fewer.")
      .optional(),
  })
  .strict();

export type SendProspectEmailInput = z.infer<typeof sendProspectEmailSchema>;

export const adminProspectsQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
  status: z.enum(["all", ...PROSPECT_STATUSES]).default("all"),
  category: z
    .string()
    .trim()
    .max(100)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
  sort: z.enum(["fit_desc", "newest", "oldest"]).default("newest"),
  page: z.coerce.number().int().min(1).max(10000).default(1),
  pageSize: z.coerce
    .number()
    .int()
    .min(1)
    .max(MAX_PROSPECTS_PAGE_SIZE)
    .default(DEFAULT_PROSPECTS_PAGE_SIZE),
});

export type AdminProspectsQueryInput = z.infer<typeof adminProspectsQuerySchema>;

export function extractProspectFieldErrors(
  issues: z.core.$ZodIssue[]
): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of issues) {
    const key = issue.path.join(".") || "_form";
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}
