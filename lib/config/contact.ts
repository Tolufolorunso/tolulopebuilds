export const CONTACT_SERVICE_OPTIONS = [
  "Business website",
  "Website redesign",
  "Website and business automation",
  "AI assistant / chatbot",
  "Web application",
  "Mobile application",
  "Other / Not sure yet",
] as const;

export type ContactServiceOption = (typeof CONTACT_SERVICE_OPTIONS)[number];

export const CONTACT_TIMELINE_OPTIONS = [
  "As soon as possible",
  "Within 1 month",
  "1 to 3 months",
  "3+ months",
  "Flexible / Not sure yet",
] as const;

export const CONTACT_REFERRAL_OPTIONS = [
  "Search engine (Google, Bing, etc.)",
  "Social media",
  "Referral / Word of mouth",
  "Direct website visit",
  "Other",
] as const;

export const CONTACT_INTRO_TEXT =
  "Tell us a little about your project. Share what you want to build or improve, and we’ll review your enquiry.";

export const CONTACT_SUCCESS_MESSAGE =
  "Thank you for reaching out. Your project enquiry has been received. We’ll review the details and get back to you.";

export function resolveValidServiceOption(
  value: string | null | undefined
): ContactServiceOption | "" {
  if (!value) return "";
  const matched = CONTACT_SERVICE_OPTIONS.find((item) => item === value);
  return matched ?? "";
}
