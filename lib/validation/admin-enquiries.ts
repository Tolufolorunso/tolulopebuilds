import { z } from "zod";
import { ENQUIRY_STATUSES } from "@/lib/db/schema";

export const MAX_ADMIN_MUTATION_BODY_BYTES = 16 * 1024;
export const DEFAULT_ENQUIRIES_PAGE_SIZE = 20;
export const MAX_ENQUIRIES_PAGE_SIZE = 50;

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export const enquiryIdSchema = z
  .string()
  .uuid("Invalid enquiry identifier.");

export const adminEnquiriesQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .max(120, "Search query is too long.")
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
  status: z
    .enum(ENQUIRY_STATUSES)
    .optional(),
  service: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
  from: z
    .string()
    .trim()
    .regex(ISO_DATE_RE, "Invalid start date.")
    .optional(),
  to: z
    .string()
    .trim()
    .regex(ISO_DATE_RE, "Invalid end date.")
    .optional(),
  sort: z.enum(["newest", "oldest"]).default("newest"),
  page: z.coerce.number().int().min(1).max(10000).default(1),
  pageSize: z.coerce
    .number()
    .int()
    .min(1)
    .max(MAX_ENQUIRIES_PAGE_SIZE)
    .default(DEFAULT_ENQUIRIES_PAGE_SIZE),
});

export type AdminEnquiriesQueryInput = z.infer<typeof adminEnquiriesQuerySchema>;

export const updateEnquirySchema = z
  .object({
    status: z.enum(ENQUIRY_STATUSES).optional(),
    adminNotes: z
      .string()
      .max(10000, "Internal notes must be 10,000 characters or fewer.")
      .nullable()
      .optional()
      .transform((value) => {
        if (value === undefined) return undefined;
        if (value === null) return null;
        const trimmed = value.trim();
        return trimmed.length > 0 ? trimmed : null;
      }),
    archived: z.boolean().optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.status !== undefined ||
      data.adminNotes !== undefined ||
      data.archived !== undefined,
    { message: "Provide at least one field to update." }
  );

export type UpdateEnquiryInput = z.infer<typeof updateEnquirySchema>;
