import { z } from "zod";
import { CONTACT_SERVICE_OPTIONS } from "@/lib/config/contact";

export const MAX_CONTACT_BODY_BYTES = 16 * 1024;

const optionalTrimmedString = (maxLength: number, message: string) =>
  z
    .string()
    .trim()
    .max(maxLength, message)
    .optional()
    .transform((value) => (value && value.length > 0 ? value : null));

export const contactEnquirySchema = z.object({
  fullName: z
    .string({ error: "Please enter your full name." })
    .trim()
    .min(2, "Please enter your full name.")
    .max(120, "Full name must be 120 characters or fewer."),
  email: z
    .string({ error: "Please enter your work email address." })
    .trim()
    .max(254, "Please enter a valid work email address.")
    .email("Please enter a valid work email address.")
    .transform((value) => value.toLowerCase()),
  company: optionalTrimmedString(
    160,
    "Company or organisation must be 160 characters or fewer."
  ),
  country: z
    .string({ error: "Please enter your country." })
    .trim()
    .min(2, "Please enter your country.")
    .max(100, "Country must be 100 characters or fewer."),
  service: z.enum(CONTACT_SERVICE_OPTIONS, {
    error: "Please select the service you need.",
  }),
  projectDescription: z
    .string({ error: "Please describe your project." })
    .trim()
    .min(20, "Please share at least 20 characters about your project.")
    .max(5000, "Project description must be 5,000 characters or fewer."),
  timeline: optionalTrimmedString(
    120,
    "Desired timeline must be 120 characters or fewer."
  ),
  referralSource: optionalTrimmedString(
    120,
    "Referral source must be 120 characters or fewer."
  ),
  website: z.string().max(200).optional(),
});

export type ValidatedContactEnquiry = z.infer<typeof contactEnquirySchema>;

export function extractFieldErrors(
  issues: z.core.$ZodIssue[]
): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of issues) {
    const key = issue.path[0];
    if (typeof key === "string" && !fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}
