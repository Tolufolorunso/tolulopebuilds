import { z } from "zod";
import {
  buildWhatsappUrl,
  sanitizeEmail,
  sanitizeHttpsUrl,
} from "@/lib/config/site";

export const MAX_ADMIN_SETTINGS_BODY_BYTES = 8 * 1024;
export const DEFAULT_STUDIO_NAME = "Tolulopebuilds";

export const SOCIAL_LINK_KEYS = [
  "linkedin",
  "x",
  "github",
  "instagram",
] as const;

export type SocialLinkKey = (typeof SOCIAL_LINK_KEYS)[number];

export interface AdminSocialLinks {
  linkedin?: string;
  x?: string;
  github?: string;
  instagram?: string;
}

const WHATSAPP_CHARS_RE = /^\+?[\d\s().-]+$/;

const optionalEmailSchema = z
  .string()
  .trim()
  .max(254, "Contact email must be 254 characters or fewer.")
  .nullable()
  .optional()
  .transform((value) => {
    if (value === undefined || value === null || value.length === 0) {
      return null;
    }
    return value.toLowerCase();
  })
  .refine(
    (value) => value === null || sanitizeEmail(value) !== null,
    "Enter a valid email address."
  );

const optionalWhatsappSchema = z
  .string()
  .trim()
  .max(32, "WhatsApp number must be 32 characters or fewer.")
  .nullable()
  .optional()
  .transform((value) => {
    if (value === undefined || value === null || value.length === 0) {
      return null;
    }
    return value;
  })
  .refine(
    (value) =>
      value === null ||
      (WHATSAPP_CHARS_RE.test(value) && buildWhatsappUrl(value) !== null),
    "Enter a valid international WhatsApp number with 8 to 15 digits (for example, +2348012345678)."
  );

const optionalHttpsUrlSchema = (label: string) =>
  z
    .string()
    .trim()
    .max(500, `${label} URL must be 500 characters or fewer.`)
    .nullable()
    .optional()
    .transform((value) => {
      if (value === undefined || value === null || value.length === 0) {
        return null;
      }
      return value;
    })
    .refine(
      (value) => value === null || sanitizeHttpsUrl(value) !== null,
      `${label} URL must be a valid https:// address.`
    )
    .transform((value) => (value === null ? null : sanitizeHttpsUrl(value)));

const socialLinksSchema = z
  .object({
    linkedin: optionalHttpsUrlSchema("LinkedIn"),
    x: optionalHttpsUrlSchema("X"),
    github: optionalHttpsUrlSchema("GitHub"),
    instagram: optionalHttpsUrlSchema("Instagram"),
  })
  .strict()
  .default({
    linkedin: null,
    x: null,
    github: null,
    instagram: null,
  })
  .transform((raw): AdminSocialLinks => {
    const cleaned: AdminSocialLinks = {};
    for (const key of SOCIAL_LINK_KEYS) {
      const value = raw[key];
      if (value) {
        cleaned[key] = value;
      }
    }
    return cleaned;
  });

const optionalMetaTextSchema = (label: string, maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxLength, `${label} must be ${maxLength} characters or fewer.`)
    .nullable()
    .optional()
    .transform((value) => {
      if (value === undefined || value === null || value.length === 0) {
        return null;
      }
      return value;
    });

export const updateSiteSettingsSchema = z
  .object({
    studioName: z
      .string()
      .trim()
      .min(2, "Studio display name must be at least 2 characters.")
      .max(80, "Studio display name must be 80 characters or fewer.")
      .default(DEFAULT_STUDIO_NAME),
    contactEmail: optionalEmailSchema,
    whatsappNumber: optionalWhatsappSchema,
    socialLinks: socialLinksSchema,
    defaultMetaTitle: optionalMetaTextSchema("Default meta title", 70),
    defaultMetaDescription: optionalMetaTextSchema(
      "Default meta description",
      160
    ),
  })
  .strict();

export type UpdateSiteSettingsInput = z.infer<typeof updateSiteSettingsSchema>;

export function extractSettingsFieldErrors(
  issues: z.ZodIssue[]
): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of issues) {
    const pathKey = issue.path.join(".");
    const key = pathKey || "_form";
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}
