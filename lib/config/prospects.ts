export const PROSPECT_STATUSES = [
  "discovered",
  "draft_ready",
  "contacted",
  "replied",
  "converted",
  "skipped",
] as const;

export type ProspectStatus = (typeof PROSPECT_STATUSES)[number];

export const PROSPECT_STATUS_LABELS = {
  discovered: "Discovered",
  draft_ready: "Draft ready",
  contacted: "Contacted",
  replied: "Replied",
  converted: "Converted",
  skipped: "Skipped",
} as const;

export function sanitizeHttpOrHttpsUrl(
  value: string | null | undefined
): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function normalizeDomain(
  value: string | null | undefined
): string | null {
  const safeUrl = sanitizeHttpOrHttpsUrl(value);
  if (!safeUrl) return null;
  try {
    const hostname = new URL(safeUrl).hostname.toLowerCase().trim();
    return hostname.replace(/^www\./, "") || null;
  } catch {
    return null;
  }
}

export function buildProspectWhatsappUrl(
  phone: string | null | undefined,
  message?: string | null
): string | null {
  const trimmed = phone?.trim();
  if (!trimmed) return null;
  const digits = trimmed.replace(/[^\d]/g, "");
  if (digits.length < 8 || digits.length > 15) return null;
  const base = `https://wa.me/${digits}`;
  const cleanText = message?.trim();
  return cleanText ? `${base}?text=${encodeURIComponent(cleanText)}` : base;
}
