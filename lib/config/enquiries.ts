import type { StatusBadgeTone } from "@/components/ui";
import { ENQUIRY_STATUSES, type EnquiryStatus } from "@/lib/db/schema";

export const ENQUIRY_STATUS_META: Record<
  EnquiryStatus,
  { label: string; tone: StatusBadgeTone }
> = {
  new: { label: "New", tone: "primary" },
  reviewing: { label: "Reviewing", tone: "warning" },
  contacted: { label: "Contacted", tone: "concept" },
  proposal_sent: { label: "Proposal sent", tone: "client" },
  in_progress: { label: "In progress", tone: "primary" },
  won: { label: "Won", tone: "success" },
  lost: { label: "Lost", tone: "danger" },
  archived: { label: "Archived", tone: "neutral" },
};

export const ENQUIRY_STATUS_OPTIONS = ENQUIRY_STATUSES.map((status) => ({
  value: status,
  label: ENQUIRY_STATUS_META[status].label,
}));

export function formatAdminDate(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatAdminDateTime(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
