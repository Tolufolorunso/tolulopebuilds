"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Lock } from "lucide-react";
import { FormField, TextAreaField } from "@/components/forms";
import { AppButton, StatusBadge, SurfaceCard } from "@/components/ui";
import type {
  AdminSiteSettingsRecord,
  EnvFallbackStatus,
} from "@/lib/db/queries/admin-settings";
import styles from "./SettingsForm.module.css";

export interface SettingsFormProps {
  initialSettings: AdminSiteSettingsRecord;
  initialHasPersistedRow: boolean;
  envFallbackConfigured: EnvFallbackStatus;
  emailNotificationsConfigured: boolean;
}

interface FormValues {
  studioName: string;
  contactEmail: string;
  whatsappNumber: string;
  linkedin: string;
  x: string;
  github: string;
  instagram: string;
  defaultMetaTitle: string;
  defaultMetaDescription: string;
}

function toFormValues(settings: AdminSiteSettingsRecord): FormValues {
  return {
    studioName: settings.studioName,
    contactEmail: settings.contactEmail ?? "",
    whatsappNumber: settings.whatsappNumber ?? "",
    linkedin: settings.socialLinks.linkedin ?? "",
    x: settings.socialLinks.x ?? "",
    github: settings.socialLinks.github ?? "",
    instagram: settings.socialLinks.instagram ?? "",
    defaultMetaTitle: settings.defaultMetaTitle ?? "",
    defaultMetaDescription: settings.defaultMetaDescription ?? "",
  };
}

function formatUpdatedAt(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function SettingsForm({
  initialSettings,
  initialHasPersistedRow,
  envFallbackConfigured,
  emailNotificationsConfigured,
}: SettingsFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<FormValues>(() =>
    toFormValues(initialSettings)
  );
  const [hasPersistedRow, setHasPersistedRow] = useState(initialHasPersistedRow);
  const [updatedAt, setUpdatedAt] = useState<string | null>(
    initialSettings.updatedAt
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function updateField<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
    setSuccessMessage(null);
    const errorKey =
      key === "linkedin" ||
      key === "x" ||
      key === "github" ||
      key === "instagram"
        ? `socialLinks.${key}`
        : key;
    if (fieldErrors[errorKey]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[errorKey];
        return next;
      });
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    setSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    setFieldErrors({});

    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studioName: values.studioName,
          contactEmail: values.contactEmail,
          whatsappNumber: values.whatsappNumber,
          socialLinks: {
            linkedin: values.linkedin,
            x: values.x,
            github: values.github,
            instagram: values.instagram,
          },
          defaultMetaTitle: values.defaultMetaTitle,
          defaultMetaDescription: values.defaultMetaDescription,
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        success?: boolean;
        error?: string;
        fieldErrors?: Record<string, string>;
        settings?: AdminSiteSettingsRecord;
      } | null;

      if (!response.ok || !payload?.success || !payload.settings) {
        if (payload?.fieldErrors) {
          setFieldErrors(payload.fieldErrors);
        }
        setErrorMessage(
          payload?.error ??
            "We couldn't save your settings right now. Please try again."
        );
        return;
      }

      setValues(toFormValues(payload.settings));
      setHasPersistedRow(true);
      setUpdatedAt(payload.settings.updatedAt);
      setSuccessMessage(
        "Studio settings saved. Public pages will reflect these updates on the next request."
      );
      router.refresh();
    } catch {
      setErrorMessage(
        "Network error while saving settings. Please check your connection and try again."
      );
    } finally {
      setSaving(false);
    }
  }

  const formattedUpdated = formatUpdatedAt(updatedAt);
  const envConfiguredList = [
    envFallbackConfigured.contactEmail ? "contact email" : null,
    envFallbackConfigured.whatsappNumber ? "WhatsApp number" : null,
    envFallbackConfigured.socialLinks ? "social links" : null,
  ].filter((item): item is string => Boolean(item));

  return (
    <div>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Studio settings</h1>
          <p className={styles.subtitle}>
            Manage public contact details, social profile links, and default
            search metadata without redeploying.
          </p>
        </div>
      </header>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {!hasPersistedRow ? (
          <div className={styles.bannerInfo} role="status">
            No saved studio settings record exists yet. Leave optional fields
            blank to keep omitting them, or save once to store values in the
            database.
            {envConfiguredList.length > 0
              ? ` Environment fallbacks are currently configured for: ${envConfiguredList.join(", ")}.`
              : " No environment contact fallbacks are currently configured."}
          </div>
        ) : null}

        {successMessage ? (
          <div className={styles.bannerSuccess} role="status">
            {successMessage}
          </div>
        ) : null}

        {errorMessage ? (
          <div className={styles.bannerError} role="alert">
            {errorMessage}
          </div>
        ) : null}

        <SurfaceCard tone="paper">
          <h2 className={styles.sectionTitle}>Studio identity & contact</h2>
          <p className={styles.sectionHint}>
            Values saved here appear in the public footer, contact page, and
            structured data. Blank optional fields are omitted unless an
            environment fallback is configured.
          </p>
          <div className={styles.grid}>
            <FormField
              id="studioName"
              label="Studio display name"
              value={values.studioName}
              onChange={(event) => updateField("studioName", event.target.value)}
              error={fieldErrors.studioName}
              maxLength={80}
              required
              disabled={saving}
            />
            <FormField
              id="contactEmail"
              label="Contact email"
              type="email"
              value={values.contactEmail}
              onChange={(event) =>
                updateField("contactEmail", event.target.value)
              }
              placeholder="hello@example.com"
              helperText="Also used as the owner alert recipient when email notifications are enabled."
              error={fieldErrors.contactEmail}
              maxLength={254}
              disabled={saving}
            />
            <FormField
              id="whatsappNumber"
              label="WhatsApp number"
              type="tel"
              value={values.whatsappNumber}
              onChange={(event) =>
                updateField("whatsappNumber", event.target.value)
              }
              placeholder="+2348012345678"
              helperText="International format (8 to 15 digits). The WhatsApp link only appears when valid."
              error={fieldErrors.whatsappNumber}
              maxLength={32}
              disabled={saving}
            />
          </div>
        </SurfaceCard>

        <SurfaceCard tone="paper">
          <h2 className={styles.sectionTitle}>Social profile URLs</h2>
          <p className={styles.sectionHint}>
            Use full https:// links only. Unset profiles are omitted from the
            public footer.
          </p>
          <div className={styles.grid}>
            <FormField
              id="social-linkedin"
              label="LinkedIn URL"
              type="url"
              value={values.linkedin}
              onChange={(event) => updateField("linkedin", event.target.value)}
              placeholder="https://www.linkedin.com/company/..."
              error={fieldErrors["socialLinks.linkedin"]}
              maxLength={500}
              disabled={saving}
            />
            <FormField
              id="social-x"
              label="X URL"
              type="url"
              value={values.x}
              onChange={(event) => updateField("x", event.target.value)}
              placeholder="https://x.com/..."
              error={fieldErrors["socialLinks.x"]}
              maxLength={500}
              disabled={saving}
            />
            <FormField
              id="social-github"
              label="GitHub URL"
              type="url"
              value={values.github}
              onChange={(event) => updateField("github", event.target.value)}
              placeholder="https://github.com/..."
              error={fieldErrors["socialLinks.github"]}
              maxLength={500}
              disabled={saving}
            />
            <FormField
              id="social-instagram"
              label="Instagram URL"
              type="url"
              value={values.instagram}
              onChange={(event) => updateField("instagram", event.target.value)}
              placeholder="https://www.instagram.com/..."
              error={fieldErrors["socialLinks.instagram"]}
              maxLength={500}
              disabled={saving}
            />
          </div>
        </SurfaceCard>

        <SurfaceCard tone="paper">
          <h2 className={styles.sectionTitle}>Default search metadata</h2>
          <p className={styles.sectionHint}>
            Used as the site-wide fallback title and description when a page
            does not define its own overrides.
          </p>
          <div className={styles.form}>
            <FormField
              id="defaultMetaTitle"
              label="Default meta title"
              value={values.defaultMetaTitle}
              onChange={(event) =>
                updateField("defaultMetaTitle", event.target.value)
              }
              helperText="Up to 70 characters recommended for search results."
              error={fieldErrors.defaultMetaTitle}
              maxLength={70}
              disabled={saving}
            />
            <TextAreaField
              id="defaultMetaDescription"
              label="Default meta description"
              value={values.defaultMetaDescription}
              onChange={(event) =>
                updateField("defaultMetaDescription", event.target.value)
              }
              helperText="Up to 160 characters recommended for search results."
              error={fieldErrors.defaultMetaDescription}
              rows={3}
              maxLength={160}
              disabled={saving}
            />
          </div>
        </SurfaceCard>

        <SurfaceCard tone="surface">
          <div className={styles.statusRow}>
            <span className={styles.statusLabel}>
              Optional email notifications (Resend)
            </span>
            <StatusBadge
              label={
                emailNotificationsConfigured ? "Configured" : "Not configured"
              }
              tone={emailNotificationsConfigured ? "success" : "neutral"}
            />
          </div>
          <p className={styles.sectionHint}>
            Email is a secondary notification channel. Enquiries are always
            saved to Postgres first, even if email delivery is not configured or
            fails.
          </p>
          <div className={styles.readOnlyNote}>
            <Lock size={18} strokeWidth={2} className={styles.noteIcon} aria-hidden="true" />
            <span>
              Secrets and environment variables (database, Supabase, Gemini, and
              Resend keys) are managed in server configuration and cannot be
              edited here.
            </span>
          </div>
        </SurfaceCard>

        <div className={styles.actions}>
          <p className={styles.updatedMeta}>
            {formattedUpdated
              ? `Last saved ${formattedUpdated}`
              : "Not yet saved to the database."}
          </p>
          <AppButton type="submit" variant="primary" pill disabled={saving}>
            {saving ? "Saving settings..." : "Save settings"}
          </AppButton>
        </div>
      </form>
    </div>
  );
}
