import { z } from "zod";
import { CONTACT_SERVICE_OPTIONS } from "@/lib/config/contact";

export const MAX_AI_FINDER_BODY_BYTES = 4 * 1024;
export const MAX_HANDOFF_DESCRIPTION_CHARS = 1500;

export const AI_FINDER_SECTORS = [
  "Business / SMB",
  "School / Education",
  "NGO / Foundation",
  "Startup / Founder",
  "Other",
] as const;

export type AiFinderSector = (typeof AI_FINDER_SECTORS)[number];

export const aiFinderInputSchema = z
  .object({
    sector: z.enum(AI_FINDER_SECTORS, {
      error: "Please select the option that best describes your organisation.",
    }),
    bottleneck: z
      .string({ error: "Please describe the problem or bottleneck you want to solve." })
      .trim()
      .min(15, "Please share at least 15 characters about the workflow or problem.")
      .max(800, "Please keep your description to 800 characters or fewer."),
    currentSetup: z
      .string()
      .trim()
      .max(300, "Current setup note must be 300 characters or fewer.")
      .optional()
      .transform((value) => (value && value.length > 0 ? value : undefined)),
    website: z.string().max(200).optional(),
  })
  .strict();

export type AiFinderInput = z.infer<typeof aiFinderInputSchema>;

const blueprintStepSchema = z.object({
  title: z.string().trim().min(3).max(90),
  action: z.string().trim().min(10).max(260),
  whyItHelps: z.string().trim().min(10).max(220),
});

export const aiFinderResultSchema = z.object({
  recommendedService: z.enum(CONTACT_SERVICE_OPTIONS),
  headline: z.string().trim().min(8).max(110),
  summary: z.string().trim().min(16).max(340),
  blueprint: z.tuple([
    blueprintStepSchema,
    blueprintStepSchema,
    blueprintStepSchema,
  ]),
  aiHonestyNote: z.string().trim().min(12).max(260),
  suggestedBrief: z.string().trim().min(30).max(MAX_HANDOFF_DESCRIPTION_CHARS),
});

export type AiFinderResult = z.infer<typeof aiFinderResultSchema>;

export const AI_FINDER_RESPONSE_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: [
    "recommendedService",
    "headline",
    "summary",
    "blueprint",
    "aiHonestyNote",
    "suggestedBrief",
  ],
  properties: {
    recommendedService: {
      type: "string",
      enum: [...CONTACT_SERVICE_OPTIONS],
    },
    headline: { type: "string" },
    summary: { type: "string" },
    blueprint: {
      type: "array",
      minItems: 3,
      maxItems: 3,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "action", "whyItHelps"],
        properties: {
          title: { type: "string" },
          action: { type: "string" },
          whyItHelps: { type: "string" },
        },
      },
    },
    aiHonestyNote: { type: "string" },
    suggestedBrief: { type: "string" },
  },
} as const;

export function extractAiFinderFieldErrors(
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
