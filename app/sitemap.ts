import type { MetadataRoute } from "next";
import { getStaticServices } from "@/lib/config/services";
import { getPublishedProjects } from "@/lib/db/queries/public";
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
    priority:
      route === ""
        ? 1
        : route === "/services" || route === "/contact"
          ? 0.9
          : 0.7,
  }));

  for (const service of getStaticServices()) {
    entries.push({
      url: `${baseUrl}/services/${encodeURIComponent(service.slug)}`,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  try {
    const publishedProjects = await getPublishedProjects();
    for (const project of publishedProjects) {
      entries.push({
        url: `${baseUrl}/work/${encodeURIComponent(project.slug)}`,
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  } catch {
    // Fall back gracefully to static public routes and static services if Postgres is unreachable.
  }

  return entries;
}
