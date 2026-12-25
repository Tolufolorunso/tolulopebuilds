import type { ProjectType } from "@/lib/db/schema";

export const PROJECT_CATEGORIES = [
  "Websites",
  "Web applications",
  "Mobile applications",
  "AI and automation",
] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

export const PROJECT_TYPE_LABELS: Record<ProjectType, string> = {
  client: "Client project",
  concept: "Concept project",
  internal: "Internal project",
};
