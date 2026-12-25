import type { Metadata } from "next";

const STUDIO_NAME = "Tolulopebuilds";

export function getSiteBaseUrl(): string | null {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

export interface BuildPageMetadataOptions {
  title: string;
  description: string;
  path?: string;
  noIndex?: boolean;
}

export function buildPageMetadata({
  title,
  description,
  path,
  noIndex = false,
}: BuildPageMetadataOptions): Metadata {
  const fullTitle = title.includes(STUDIO_NAME)
    ? title
    : `${title} | ${STUDIO_NAME}`;
  const baseUrl = getSiteBaseUrl();
  const normalizedPath = path
    ? path.startsWith("/")
      ? path
      : `/${path}`
    : undefined;
  const canonicalUrl =
    baseUrl && normalizedPath ? `${baseUrl}${normalizedPath}` : undefined;

  return {
    title,
    description,
    ...(canonicalUrl
      ? {
          alternates: {
            canonical: canonicalUrl,
          },
        }
      : {}),
    openGraph: {
      title: fullTitle,
      description,
      siteName: STUDIO_NAME,
      type: "website",
      locale: "en_US",
      ...(canonicalUrl ? { url: canonicalUrl } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {}),
  };
}
