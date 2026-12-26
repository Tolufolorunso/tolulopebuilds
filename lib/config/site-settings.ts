import { cacheLife, cacheTag } from "next/cache";
import {
  buildWhatsappUrl,
  getPublicSiteConfig,
  sanitizeEmail,
  sanitizeHttpsUrl,
  type PublicSiteConfig,
  type SocialLink,
} from "@/lib/config/site";
import { extractDatabaseErrorCode } from "@/lib/db/errors";
import {
  getRawPublicSiteSettingsRow,
  type AdminSiteSettingsRecord,
} from "@/lib/db/queries/admin-settings";

export const SITE_SETTINGS_CACHE_TAG = "site-settings";

export const DEFAULT_META_TITLE =
  "Tolulopebuilds | Websites, Software & AI Solutions";
export const DEFAULT_META_DESCRIPTION =
  "Tolulopebuilds builds professional websites, workflow automation, practical AI solutions, and custom web and mobile applications that help businesses and organisations move forward.";

export interface PublicSiteMetadata {
  studioName: string;
  defaultMetaTitle: string;
  defaultMetaDescription: string;
}

const SOCIAL_LABEL_MAP: Array<{
  key: keyof AdminSiteSettingsRecord["socialLinks"];
  label: string;
}> = [
  { key: "linkedin", label: "LinkedIn" },
  { key: "x", label: "X" },
  { key: "github", label: "GitHub" },
  { key: "instagram", label: "Instagram" },
];

async function readSiteSettingsCached(): Promise<AdminSiteSettingsRecord | null> {
  "use cache";
  cacheTag(SITE_SETTINGS_CACHE_TAG);
  cacheLife("hours");
  // Let DB errors throw out of the cached scope so transient outages are never cached.
  return getRawPublicSiteSettingsRow();
}

async function readSiteSettingsWithFallback(): Promise<AdminSiteSettingsRecord | null> {
  try {
    return await readSiteSettingsCached();
  } catch (error) {
    const code = extractDatabaseErrorCode(error) ?? "UNAVAILABLE";
    console.error(
      `[site-settings] falling back to env defaults (code: ${code})`
    );
    return null;
  }
}

function mergeSocialLinks(
  stored: AdminSiteSettingsRecord["socialLinks"] | undefined,
  envLinks: SocialLink[]
): SocialLink[] {
  const fromDb: SocialLink[] = [];
  if (stored) {
    for (const entry of SOCIAL_LABEL_MAP) {
      const href = sanitizeHttpsUrl(stored[entry.key]);
      if (href) {
        fromDb.push({ label: entry.label, href });
      }
    }
  }
  return fromDb.length > 0 ? fromDb : envLinks;
}

export async function getCachedPublicSiteConfig(): Promise<PublicSiteConfig> {
  const envConfig = getPublicSiteConfig();
  const stored = await readSiteSettingsWithFallback();

  if (!stored) {
    return envConfig;
  }

  return {
    ...envConfig,
    studioName: stored.studioName || envConfig.studioName,
    contactEmail: sanitizeEmail(stored.contactEmail) ?? envConfig.contactEmail,
    whatsappUrl: buildWhatsappUrl(stored.whatsappNumber) ?? envConfig.whatsappUrl,
    socialLinks: mergeSocialLinks(stored.socialLinks, envConfig.socialLinks),
  };
}

export async function getCachedPublicSiteMetadata(): Promise<PublicSiteMetadata> {
  const envConfig = getPublicSiteConfig();
  const stored = await readSiteSettingsWithFallback();

  return {
    studioName: stored?.studioName || envConfig.studioName,
    defaultMetaTitle: stored?.defaultMetaTitle || DEFAULT_META_TITLE,
    defaultMetaDescription:
      stored?.defaultMetaDescription || DEFAULT_META_DESCRIPTION,
  };
}
