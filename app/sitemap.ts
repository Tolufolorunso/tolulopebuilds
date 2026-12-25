import type { MetadataRoute } from "next";
import {
  getPublishedProjects,
  getVisibleServices,
} from "@/lib/db/queries/public";
import { getSiteBaseUrl } from "@/lib/seo/metadata";

const STATIC_PUBLIC_ROUTES = [
  "",
  "/services",
  "/solutions",
  "/work",
  "/about",
  "/contact",
  "/privacy",
  "/terms",
] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const configuredBaseUrl = getSiteBaseUrl();
  if (!configuredBaseUrl && process.env.NODE_ENV === "production") {
    return [];
  }
  const baseUrl = configuredBaseUrl ?? "http://localhost:3000";

  const entries: MetadataRoute.Sitemap = STATIC_PUBLIC_ROUTES.map((route) => ({
    url: `${baseUrl}${route || "/"}`,
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : route === "/services" || route === "/contact" ? 0.9 : 0.7,
  }));

  try {
    const [visibleServices, publishedProjects] = await Promise.all([
      getVisibleServices(),
      getPublishedProjects(),
    ]);

    for (const service of visibleServices) {
      entries.push({
        url: `${baseUrl}/services/${encodeURIComponent(service.slug)}`,
        changeFrequency: "monthly",
        priority: 0.8,
      });
    }

    for (const project of publishedProjects) {
      entries.push({
        url: `${baseUrl}/work/${encodeURIComponent(project.slug)}`,
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  } catch {
    // Fall back gracefully to static public routes if Postgres is temporarily unreachable.
  }

  return entries;
}
