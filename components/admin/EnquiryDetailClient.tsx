"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Archive, ArrowLeft, Check, Copy, Mail } from "lucide-react";
import { SelectField, TextAreaField } from "@/components/forms";
import { AppButton, StatusBadge, SurfaceCard } from "@/components/ui";
import {
  ENQUIRY_STATUS_META,
  ENQUIRY_STATUS_OPTIONS,
  formatAdminDateTime,
} from "@/lib/config/enquiries";
import type { EnquiryStatus } from "@/lib/db/schema";
import styles from "./EnquiryDetailClient.module.css";

export interface SerializedEnquiryDetail {
  id: string;
  fullName: string;
  email: string;
  company: string | null;
  country: string;
  service: string;
  budgetRange: string | null;
  projectDescription: string;
  timeline: string | null;
  referralSource: string | null;
  status: EnquiryStatus;
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string;
  archivedAt: string | null;
}

export interface SerializedAuditEvent {
  id: string;
  action: string;
  metadata: Record<string, unknown>;
  createdAt: string;
  actorName: string;
}

export interface EnquiryDetailClientProps {
  initialEnquiry: SerializedEnquiryDetail;
  initialAuditEvents: SerializedAuditEvent[];
}

function summarizeAuditEvent(event: SerializedAuditEvent): string {
  const meta = event.metadata ?? {};
  const parts: string[] = [];

  if (
    typeof meta.previousStatus === "string" &&
    typeof meta.nextStatus === "string" &&
    meta.previousStatus !== meta.nextStatus
  ) {
    parts.push(`status: ${meta.previousStatus} -> ${meta.nextStatus}`);
  }
  if (meta.notesUpdated === true) {
    parts.push("internal notes updated");
  }
  if (meta.archivedChanged === true) {
    parts.push(
      event.action === "enquiry.archived" ? "archived" : "unarchived"
    );
  }

  return parts.length > 0 ? parts.join(", ") : event.action;
}

export function EnquiryDetailClient({
  initialEnquiry,
  initialAuditEvents,
}: EnquiryDetailClientProps) {
  const [enquiry, setEnquiry] = useState(initialEnquiry);
  const [auditEvents, setAuditEvents] = useState(initialAuditEvents);
  const [status, setStatus] = useState<EnquiryStatus>(initialEnquiry.status);
  const [adminNotes, setAdminNotes] = useState(initialEnquiry.adminNotes ?? "");
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const statusMeta = ENQUIRY_STATUS_META[enquiry.status];
  const isArchived = Boolean(enquiry.archivedAt) || enquiry.status === "archived";

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(enquiry.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts.
    }
  }

  async function submitUpdate(payload: {
    status?: EnquiryStatus;
    adminNotes?: string | null;
    archived?: boolean;
  }) {
    if (saving) return;
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch(`/api/admin/enquiries/${enquiry.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await response.json().catch(() => null)) as {
        success?: boolean;
        enquiry?: SerializedEnquiryDetail;
        auditEvent?: SerializedAuditEvent;
        error?: string;
      } | null;

      if (!response.ok || !data?.success || !data.enquiry) {
        setError(data?.error ?? "Unable to save changes right now.");
        return;
      }

      setEnquiry(data.enquiry);
      setStatus(data.enquiry.status);
      setAdminNotes(data.enquiry.adminNotes ?? "");
      if (data.auditEvent) {
        setAuditEvents((prev) => [data.auditEvent!, ...prev]);
      }
      setSuccess("Changes saved.");
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await submitUpdate({
      status,
      adminNotes: adminNotes.trim().length > 0 ? adminNotes : null,
    });
  }

  async function handleArchiveToggle() {
    await submitUpdate({ archived: !isArchived });
  }

  return (
    <>
      <div className={styles.topRow}>
        <Link href="/admin/enquiries" className={styles.backLink}>
          <ArrowLeft size={16} strokeWidth={2} aria-hidden="true" />
          <span>Back to Enquiries</span>
        </Link>
        <StatusBadge tone={statusMeta.tone} label={statusMeta.label} />
      </div>

      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>{enquiry.fullName}</h1>
          <p className={styles.metaSubtitle}>
            Submitted {formatAdminDateTime(enquiry.createdAt)} • Last updated{" "}
            {formatAdminDateTime(enquiry.updatedAt)}
          </p>
        </div>

        <div className={styles.quickActions}>
          <AppButton
            variant="secondary"
            size="small"
            onClick={handleCopyEmail}
          >
            {copied ? (
              <>
                <Check size={15} strokeWidth={2} aria-hidden="true" />
                &nbsp;Copied
              </>
            ) : (
              <>
                <Copy size={15} strokeWidth={2} aria-hidden="true" />
                &nbsp;Copy email
              </>
            )}
          </AppButton>

          <AppButton
            variant="primary"
            size="small"
            href={`mailto:${enquiry.email}?subject=${encodeURIComponent(`Re: ${enquiry.service} enquiry - Tolulopebuilds`)}`}
          >
            <Mail size={15} strokeWidth={2} aria-hidden="true" />
            &nbsp;Email contact
          </AppButton>
        </div>
      </div>

      <div className={styles.grid}>
        <SurfaceCard tone="paper">
          <h2 className={styles.sectionTitle}>Visitor submission</h2>
          <div className={styles.metaGrid}>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Email</span>
              <span className={styles.metaValue}>{enquiry.email}</span>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Company / organisation</span>
              <span className={styles.metaValue}>
                {enquiry.company || "Not provided"}
              </span>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Country</span>
              <span className={styles.metaValue}>{enquiry.country}</span>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Service needed</span>
              <span className={styles.metaValue}>{enquiry.service}</span>
            </div>
            {enquiry.budgetRange ? (
              <div className={styles.metaItem}>
                <span className={styles.metaLabel}>Budget range</span>
                <span className={styles.metaValue}>{enquiry.budgetRange}</span>
              </div>
            ) : null}
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Desired timeline</span>
              <span className={styles.metaValue}>
                {enquiry.timeline || "Not provided"}
              </span>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Referral source</span>
              <span className={styles.metaValue}>
                {enquiry.referralSource || "Not provided"}
              </span>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Enquiry ID</span>
              <span className={styles.metaValue}>{enquiry.id}</span>
            </div>
          </div>

          <span className={styles.metaLabel}>Project description</span>
          <div className={styles.descriptionBox}>
            {enquiry.projectDescription}
          </div>
          <p className={styles.immutableNote}>
            Visitor-submitted details are read-only and kept separate from
            private studio notes.
          </p>
        </SurfaceCard>

        <SurfaceCard tone="paper">
          <h2 className={styles.sectionTitle}>Status &amp; private notes</h2>

          <form className={styles.form} onSubmit={handleSave}>
            {error ? (
              <div className={styles.bannerError} role="alert">
                {error}
              </div>
            ) : null}
            {success ? (
              <div className={styles.bannerSuccess} role="status">
                {success}
              </div>
            ) : null}

            <SelectField
              id="detail-status"
              label="Enquiry status"
              required
              options={ENQUIRY_STATUS_OPTIONS}
              disabled={saving}
              value={status}
              onChange={(e) => setStatus(e.target.value as EnquiryStatus)}
            />

            <TextAreaField
              id="detail-notes"
              label="Internal notes"
              placeholder="Private studio notes, scoping details, or follow-up reminders..."
              helperText="Private to studio admins; never shown publicly."
              rows={6}
              maxLength={10000}
              disabled={saving}
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
            />

            <div className={styles.buttonStack}>
              <AppButton
                type="submit"
                variant="primary"
                pill
                loading={saving}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save changes"}
              </AppButton>

              <AppButton
                type="button"
                variant="secondary"
                pill
                disabled={saving}
                onClick={handleArchiveToggle}
              >
                <Archive size={15} strokeWidth={2} aria-hidden="true" />
                &nbsp;{isArchived ? "Unarchive" : "Archive enquiry"}
              </AppButton>
            </div>
          </form>
        </SurfaceCard>
      </div>

      <SurfaceCard tone="paper" className={styles.auditSection}>
        <h2 className={styles.sectionTitle}>Audit trail</h2>
        {auditEvents.length === 0 ? (
          <p className={styles.metaSubtitle}>
            No admin updates recorded for this enquiry yet.
          </p>
        ) : (
          <ul className={styles.auditList}>
            {auditEvents.map((event) => (
              <li key={event.id} className={styles.auditItem}>
                <span>
                  <strong>{event.actorName}</strong>: {summarizeAuditEvent(event)}
                </span>
                <span className={styles.auditTime}>
                  {formatAdminDateTime(event.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </SurfaceCard>
    </>
  );
}
