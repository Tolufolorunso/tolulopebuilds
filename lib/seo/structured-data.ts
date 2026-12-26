import type { FaqItem } from "@/components/ui";
import type { StaticServiceRecord } from "@/lib/config/services";
import {
  getPublicSiteConfig,
  type PublicSiteConfig,
} from "@/lib/config/site";
import { getSiteBaseUrl } from "./metadata";

export interface BreadcrumbSchemaItem {
  name: string;
  path: string;
}

function resolveUrl(path: string): string {
  const baseUrl = getSiteBaseUrl();
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return baseUrl ? `${baseUrl}${normalized}` : normalized;
}

export function buildOrganizationJsonLd(
  config: PublicSiteConfig = getPublicSiteConfig()
): Record<string, unknown> {
  const baseUrl = getSiteBaseUrl();

  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: config.studioName,
    description: config.shortDescription,
    slogan: config.tagline,
    ...(baseUrl ? { url: baseUrl, logo: `${baseUrl}/icon.svg` } : {}),
    ...(config.contactEmail ? { email: config.contactEmail } : {}),
    ...(config.socialLinks.length > 0
      ? { sameAs: config.socialLinks.map((item) => item.href) }
      : {}),
    areaServed: "Worldwide",
    serviceType: [
      "Business Websites",
      "Website and Business Automation",
      "AI Solutions",
      "Web and Mobile Applications",
    ],
  };
}

export function buildWebsiteJsonLd(
  config: PublicSiteConfig = getPublicSiteConfig()
): Record<string, unknown> {
  const baseUrl = getSiteBaseUrl();

  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: config.studioName,
    description: config.shortDescription,
    ...(baseUrl ? { url: baseUrl } : {}),
  };
}

export function buildServiceJsonLd(
  service: StaticServiceRecord
): Record<string, unknown> {
  const baseUrl = getSiteBaseUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.description,
    serviceType: service.title,
    provider: {
      "@type": "Organization",
      name: "Tolulopebuilds",
      ...(baseUrl ? { url: baseUrl } : {}),
    },
    areaServed: "Worldwide",
    ...(baseUrl ? { url: `${baseUrl}/services/${service.slug}` } : {}),
  };
}

export function buildFaqJsonLd(items: FaqItem[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildBreadcrumbJsonLd(
  items: BreadcrumbSchemaItem[]
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: resolveUrl(item.path),
    })),
  };
}
