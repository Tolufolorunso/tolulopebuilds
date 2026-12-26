import { eq } from "drizzle-orm";
import { sanitizeEmail, sanitizeHttpsUrl } from "@/lib/config/site";
import { getDb } from "@/lib/db";
import {
  DatabaseUnavailableError,
  extractDatabaseErrorCode,
  isDatabaseUnavailableError,
} from "@/lib/db/errors";
import { auditEvents, siteSettings } from "@/lib/db/schema";
import {
  DEFAULT_STUDIO_NAME,
  SOCIAL_LINK_KEYS,
  type AdminSocialLinks,
  type UpdateSiteSettingsInput,
} from "@/lib/validation/admin-settings";

// site_settings uses integer PK id = 1 while audit_events.entity_id is UUID NOT NULL.
export const SITE_SETTINGS_AUDIT_ENTITY_ID =
  "00000000-0000-4000-8000-000000000001";

export interface AdminSiteSettingsRecord {
  studioName: string;
  contactEmail: string | null;
  whatsappNumber: string | null;
  socialLinks: AdminSocialLinks;
  defaultMetaTitle: string | null;
  defaultMetaDescription: string | null;
  updatedAt: string | null;
}

export interface EnvFallbackStatus {
  contactEmail: boolean;
  whatsappNumber: boolean;
  socialLinks: boolean;
}

export interface AdminSiteSettingsSnapshot {
  settings: AdminSiteSettingsRecord;
  hasPersistedRow: boolean;
  envFallbackConfigured: EnvFallbackStatus;
}

const SITE_SETTINGS_SELECT = {
  id: siteSettings.id,
  studioName: siteSettings.studioName,
  contactEmail: siteSettings.contactEmail,
  whatsappNumber: siteSettings.whatsappNumber,
  socialLinks: siteSettings.socialLinks,
  defaultMetaTitle: siteSettings.defaultMetaTitle,
  defaultMetaDescription: siteSettings.defaultMetaDescription,
  updatedAt: siteSettings.updatedAt,
};

function sanitizeStoredSocialLinks(
  raw: Record<string, string> | null | undefined
): AdminSocialLinks {
  const cleaned: AdminSocialLinks = {};
  if (!raw || typeof raw !== "object") {
    return cleaned;
  }

  for (const key of SOCIAL_LINK_KEYS) {
    const href = sanitizeHttpsUrl(raw[key]);
    if (href) {
      cleaned[key] = href;
    }
  }
  return cleaned;
}

function getEnvFallbackStatus(): EnvFallbackStatus {
  const hasSocial = Boolean(
    sanitizeHttpsUrl(process.env.SOCIAL_LINKEDIN_URL) ||
      sanitizeHttpsUrl(process.env.SOCIAL_X_URL) ||
      sanitizeHttpsUrl(process.env.SOCIAL_GITHUB_URL) ||
      sanitizeHttpsUrl(process.env.SOCIAL_INSTAGRAM_URL)
  );

  return {
    contactEmail: Boolean(sanitizeEmail(process.env.ADMIN_CONTACT_EMAIL)),
    whatsappNumber: Boolean(process.env.WHATSAPP_NUMBER?.trim()),
    socialLinks: hasSocial,
  };
}

function emptySettingsRecord(): AdminSiteSettingsRecord {
  return {
    studioName: DEFAULT_STUDIO_NAME,
    contactEmail: null,
    whatsappNumber: null,
    socialLinks: {},
    defaultMetaTitle: null,
    defaultMetaDescription: null,
    updatedAt: null,
  };
}

function mapRowToRecord(row: {
  studioName: string;
  contactEmail: string | null;
  whatsappNumber: string | null;
  socialLinks: Record<string, string>;
  defaultMetaTitle: string | null;
  defaultMetaDescription: string | null;
  updatedAt: Date;
}): AdminSiteSettingsRecord {
  return {
    studioName: row.studioName?.trim() || DEFAULT_STUDIO_NAME,
    contactEmail: row.contactEmail?.trim() || null,
    whatsappNumber: row.whatsappNumber?.trim() || null,
    socialLinks: sanitizeStoredSocialLinks(row.socialLinks),
    defaultMetaTitle: row.defaultMetaTitle?.trim() || null,
    defaultMetaDescription: row.defaultMetaDescription?.trim() || null,
    updatedAt: row.updatedAt.toISOString(),
  };
}

function handleDbError(error: unknown, context: string): never {
  if (isDatabaseUnavailableError(error)) {
    const code = extractDatabaseErrorCode(error) ?? "UNAVAILABLE";
    console.error(`[db/admin-settings] ${context} unavailable (code: ${code})`);
    throw new DatabaseUnavailableError();
  }
  const code = extractDatabaseErrorCode(error) ?? "UNKNOWN";
  console.error(`[db/admin-settings] ${context} failed (code: ${code})`);
  throw error;
}

function computeChangedFields(
  previous: AdminSiteSettingsRecord,
  next: UpdateSiteSettingsInput
): string[] {
  const changed: string[] = [];
  if (previous.studioName !== next.studioName) changed.push("studioName");
  if (previous.contactEmail !== next.contactEmail) changed.push("contactEmail");
  if (previous.whatsappNumber !== next.whatsappNumber) {
    changed.push("whatsappNumber");
  }
  if (previous.defaultMetaTitle !== next.defaultMetaTitle) {
    changed.push("defaultMetaTitle");
  }
  if (previous.defaultMetaDescription !== next.defaultMetaDescription) {
    changed.push("defaultMetaDescription");
  }

  for (const key of SOCIAL_LINK_KEYS) {
    const prevValue = previous.socialLinks[key] ?? null;
    const nextValue = next.socialLinks[key] ?? null;
    if (prevValue !== nextValue) {
      changed.push(`socialLinks.${key}`);
    }
  }

  return changed;
}

export async function getRawPublicSiteSettingsRow(): Promise<AdminSiteSettingsRecord | null> {
  const db = getDb();
  const [row] = await db
    .select(SITE_SETTINGS_SELECT)
    .from(siteSettings)
    .where(eq(siteSettings.id, 1))
    .limit(1);

  return row ? mapRowToRecord(row) : null;
}

export async function getAdminSiteSettings(): Promise<AdminSiteSettingsSnapshot> {
  try {
    const row = await getRawPublicSiteSettingsRow();
    return {
      settings: row ?? emptySettingsRecord(),
      hasPersistedRow: Boolean(row),
      envFallbackConfigured: getEnvFallbackStatus(),
    };
  } catch (error) {
    handleDbError(error, "load");
  }
}

export async function updateAdminSiteSettings(
  adminUserId: string,
  input: UpdateSiteSettingsInput
): Promise<AdminSiteSettingsRecord> {
  try {
    const db = getDb();
    const now = new Date();

    const updated = await db.transaction(async (tx) => {
      const [existingRow] = await tx
        .select(SITE_SETTINGS_SELECT)
        .from(siteSettings)
        .where(eq(siteSettings.id, 1))
        .limit(1);

      const previous = existingRow
        ? mapRowToRecord(existingRow)
        : emptySettingsRecord();
      const changedFields = computeChangedFields(previous, input);

      const [saved] = await tx
        .insert(siteSettings)
        .values({
          id: 1,
          studioName: input.studioName,
          contactEmail: input.contactEmail,
          whatsappNumber: input.whatsappNumber,
          socialLinks: input.socialLinks as Record<string, string>,
          defaultMetaTitle: input.defaultMetaTitle,
          defaultMetaDescription: input.defaultMetaDescription,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: siteSettings.id,
          set: {
            studioName: input.studioName,
            contactEmail: input.contactEmail,
            whatsappNumber: input.whatsappNumber,
            socialLinks: input.socialLinks as Record<string, string>,
            defaultMetaTitle: input.defaultMetaTitle,
            defaultMetaDescription: input.defaultMetaDescription,
            updatedAt: now,
          },
        })
        .returning(SITE_SETTINGS_SELECT);

      if (!saved) {
        throw new Error("Site settings upsert returned no row.");
      }

      await tx.insert(auditEvents).values({
        adminUserId,
        entityType: "site_settings",
        entityId: SITE_SETTINGS_AUDIT_ENTITY_ID,
        action: "settings.updated",
        metadata: {
          changedFields,
          createdInitialRow: !existingRow,
        },
      });

      return mapRowToRecord(saved);
    });

    return updated;
  } catch (error) {
    handleDbError(error, "update");
  }
}

export async function getOwnerNotificationEmail(): Promise<string | null> {
  try {
    const row = await getRawPublicSiteSettingsRow();
    const dbEmail = sanitizeEmail(row?.contactEmail);
    if (dbEmail) {
      return dbEmail;
    }
  } catch (error) {
    const code = extractDatabaseErrorCode(error) ?? "UNAVAILABLE";
    console.error(
      `[db/admin-settings] owner email lookup fallback (code: ${code})`
    );
  }

  return sanitizeEmail(process.env.ADMIN_CONTACT_EMAIL);
}
