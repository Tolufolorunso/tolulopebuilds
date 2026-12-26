"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Mail,
  MessageCircle,
  Send,
  Sparkles,
  Stethoscope,
  X,
} from "lucide-react";
import { FormField, SelectField, TextAreaField } from "@/components/forms";
import { useDialogFocusTrap } from "@/components/navigation/useDialogFocusTrap";
import { AppButton, StatusBadge, SurfaceCard } from "@/components/ui";
import type { AdminProspectRecord } from "@/lib/db/queries/admin-prospects";
import type { WebsiteSignals } from "@/lib/db/schema";
import {
  buildProspectWhatsappUrl,
  PROSPECT_STATUS_LABELS,
  PROSPECT_STATUSES,
} from "@/lib/config/prospects";
import styles from "./ProspectDetailDrawer.module.css";

export interface ProspectDetailDrawerProps {
  prospect: AdminProspectRecord | null;
  onClose: () => void;
  onUpdated: (prospect: AdminProspectRecord) => void;
  onDeleted: (id: string) => void;
  geminiConfigured: boolean;
  resendConfigured: boolean;
}

const STATUS_OPTIONS = PROSPECT_STATUSES.map((status) => ({
  value: status,
  label: PROSPECT_STATUS_LABELS[status],
}));

function hasSignals(
  value: AdminProspectRecord["websiteSignals"]
): value is WebsiteSignals {
  return Boolean(value && typeof value === "object" && "reachable" in value);
}

export function ProspectDetailDrawer({
  prospect,
  onClose,
  onUpdated,
  onDeleted,
  geminiConfigured,
  resendConfigured,
}: ProspectDetailDrawerProps) {
  const panelRef = useRef<HTMLElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  const [phone, setPhone] = useState(prospect?.phone ?? "");
  const [email, setEmail] = useState(prospect?.email ?? "");
  const [websiteUrl, setWebsiteUrl] = useState(prospect?.websiteUrl ?? "");
  const [status, setStatus] = useState<string>(prospect?.status ?? "discovered");
  const [opportunitySummary, setOpportunitySummary] = useState(
    prospect?.opportunitySummary ?? ""
  );
  const [recommendedService, setRecommendedService] = useState(
    prospect?.recommendedService ?? ""
  );
  const [whatsappDraft, setWhatsappDraft] = useState(
    prospect?.whatsappDraft ?? ""
  );
  const [emailSubjectDraft, setEmailSubjectDraft] = useState(
    prospect?.emailSubjectDraft ?? ""
  );
  const [emailBodyDraft, setEmailBodyDraft] = useState(
    prospect?.emailBodyDraft ?? ""
  );
  const [adminNotes, setAdminNotes] = useState(prospect?.adminNotes ?? "");

  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [copiedKey, setCopiedKey] = useState<"wa" | "email" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useDialogFocusTrap({
    open: Boolean(prospect),
    containerRef: panelRef,
    initialFocusRef: closeRef,
    onClose: () => {
      if (!busyAction) onClose();
    },
  });

  if (!prospect) return null;
  const activeProspect = prospect;

  const isBusy = Boolean(busyAction);
  const signals = hasSignals(activeProspect.websiteSignals)
    ? activeProspect.websiteSignals
    : null;
  const waHref = buildProspectWhatsappUrl(phone, whatsappDraft);
  const mailtoHref =
    email.trim().length > 0
      ? `mailto:${encodeURIComponent(email.trim())}?subject=${encodeURIComponent(
          emailSubjectDraft
        )}&body=${encodeURIComponent(emailBodyDraft)}`
      : null;

  async function saveChanges(extra?: { markContactedChannel?: "whatsapp" | "email" | "phone" | "other" }) {
    setBusyAction("save");
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/prospects/${activeProspect.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          email,
          websiteUrl,
          status,
          opportunitySummary,
          recommendedService,
          whatsappDraft,
          emailSubjectDraft,
          emailBodyDraft,
          adminNotes,
          ...extra,
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        success?: boolean;
        error?: string;
        prospect?: AdminProspectRecord;
      } | null;
      if (!res.ok || !data?.success || !data.prospect) {
        setFeedback({
          type: "error",
          text: data?.error ?? "We couldn't save changes right now.",
        });
        return;
      }
      onUpdated(data.prospect);
      setStatus(data.prospect.status);
      setFeedback({
        type: "success",
        text: extra?.markContactedChannel
          ? `Marked contacted via ${extra.markContactedChannel}.`
          : "Prospect saved.",
      });
    } catch {
      setFeedback({ type: "error", text: "Network error while saving prospect." });
    } finally {
      setBusyAction(null);
    }
  }

  async function handleDiagnose() {
    setBusyAction("diagnose");
    setFeedback(null);
    try {
      // Save current websiteUrl before checking if user edited it.
      if (websiteUrl !== (activeProspect.websiteUrl ?? "")) {
        const patchRes = await fetch(`/api/admin/prospects/${activeProspect.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ websiteUrl }),
        });
        if (!patchRes.ok) {
          setFeedback({ type: "error", text: "Check the website URL before diagnosing." });
          return;
        }
      }
      const res = await fetch(`/api/admin/prospects/${activeProspect.id}/diagnose`, {
        method: "POST",
      });
      const data = (await res.json().catch(() => null)) as {
        success?: boolean;
        error?: string;
        prospect?: AdminProspectRecord;
      } | null;
      if (!res.ok || !data?.success || !data.prospect) {
        setFeedback({
          type: "error",
          text: data?.error ?? "Could not diagnose this website.",
        });
        return;
      }
      onUpdated(data.prospect);
      setFeedback({ type: "success", text: "Website signals updated." });
    } catch {
      setFeedback({ type: "error", text: "Network error during diagnosis." });
    } finally {
      setBusyAction(null);
    }
  }

  async function handleDraft() {
    setBusyAction("draft");
    setFeedback(null);
    try {
      const hasEdits =
        websiteUrl !== (activeProspect.websiteUrl ?? "") ||
        opportunitySummary !== (activeProspect.opportunitySummary ?? "");
      if (hasEdits) {
        const patchRes = await fetch(`/api/admin/prospects/${activeProspect.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ websiteUrl, opportunitySummary }),
        });
        if (!patchRes.ok) {
          setFeedback({
            type: "error",
            text: "Check the website URL and opportunity notes before generating drafts.",
          });
          return;
        }
      }
      const res = await fetch(`/api/admin/prospects/${activeProspect.id}/draft`, {
        method: "POST",
      });
      const data = (await res.json().catch(() => null)) as {
        success?: boolean;
        error?: string;
        prospect?: AdminProspectRecord;
      } | null;
      if (!res.ok || !data?.success || !data.prospect) {
        setFeedback({
          type: "error",
          text: data?.error ?? "Could not generate outreach drafts.",
        });
        return;
      }
      onUpdated(data.prospect);
      setWhatsappDraft(data.prospect.whatsappDraft ?? "");
      setEmailSubjectDraft(data.prospect.emailSubjectDraft ?? "");
      setEmailBodyDraft(data.prospect.emailBodyDraft ?? "");
      setOpportunitySummary(data.prospect.opportunitySummary ?? "");
      setRecommendedService(data.prospect.recommendedService ?? "");
      setStatus(data.prospect.status);
      setFeedback({
        type: "success",
        text: "Drafts generated. Review and edit before sending.",
      });
    } catch {
      setFeedback({ type: "error", text: "Network error generating drafts." });
    } finally {
      setBusyAction(null);
    }
  }

  async function handleSendEmail() {
    setBusyAction("email");
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/prospects/${activeProspect.id}/send-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: email.trim(),
          subject: emailSubjectDraft.trim(),
          body: emailBodyDraft.trim(),
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        success?: boolean;
        error?: string;
        prospect?: AdminProspectRecord;
      } | null;
      if (!res.ok || !data?.success || !data.prospect) {
        setFeedback({
          type: "error",
          text: data?.error ?? "Email was not sent.",
        });
        return;
      }
      onUpdated(data.prospect);
      setStatus(data.prospect.status);
      setFeedback({
        type: "success",
        text: "Outreach email sent via Resend and prospect marked contacted.",
      });
    } catch {
      setFeedback({ type: "error", text: "Network error sending email." });
    } finally {
      setBusyAction(null);
    }
  }

  async function handleConvert() {
    setBusyAction("convert");
    setFeedback(null);
    try {
      if (
        email !== (activeProspect.email ?? "") ||
        opportunitySummary !== (activeProspect.opportunitySummary ?? "")
      ) {
        const patchRes = await fetch(`/api/admin/prospects/${activeProspect.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, opportunitySummary }),
        });
        const patchData = (await patchRes.json().catch(() => null)) as {
          success?: boolean;
          error?: string;
          prospect?: AdminProspectRecord;
        } | null;
        if (!patchRes.ok || !patchData?.success) {
          setFeedback({
            type: "error",
            text: patchData?.error ?? "Check the email address before converting.",
          });
          return;
        }
        if (patchData.prospect) onUpdated(patchData.prospect);
      }
      const res = await fetch(`/api/admin/prospects/${activeProspect.id}/convert`, {
        method: "POST",
      });
      const data = (await res.json().catch(() => null)) as {
        success?: boolean;
        error?: string;
        prospect?: AdminProspectRecord;
      } | null;
      if (!res.ok || !data?.success || !data.prospect) {
        setFeedback({
          type: "error",
          text: data?.error ?? "Could not convert prospect.",
        });
        return;
      }
      onUpdated(data.prospect);
      setStatus(data.prospect.status);
      setFeedback({
        type: "success",
        text: "Converted to an enquiry in your dashboard.",
      });
    } catch {
      setFeedback({ type: "error", text: "Network error converting prospect." });
    } finally {
      setBusyAction(null);
    }
  }

  async function handleDelete() {
    setBusyAction("delete");
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/prospects/${activeProspect.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        setFeedback({ type: "error", text: "Could not delete this prospect." });
        return;
      }
      onDeleted(activeProspect.id);
      onClose();
    } catch {
      setFeedback({ type: "error", text: "Network error deleting prospect." });
    } finally {
      setBusyAction(null);
    }
  }

  async function copyText(kind: "wa" | "email", text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(kind);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      setFeedback({ type: "error", text: "Clipboard copy failed in this browser." });
    }
  }

  return (
    <div className={styles.portal}>
      <div
        className={styles.backdrop}
        aria-hidden="true"
        onClick={() => {
          if (!isBusy) onClose();
        }}
      />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Prospect details for ${activeProspect.businessName}`}
        className={styles.panel}
      >
        <div className={styles.header}>
          <div className={styles.headerCopy}>
            <h2 className={styles.title}>{activeProspect.businessName}</h2>
            <div className={styles.metaRow}>
              <StatusBadge
                tone="primary"
                label={`Fit ${activeProspect.fitScore}/100`}
              />
              <StatusBadge
                tone={
                  activeProspect.status === "converted" ||
                  activeProspect.status === "replied"
                    ? "success"
                    : "neutral"
                }
                label={PROSPECT_STATUS_LABELS[activeProspect.status]}
              />
              <span>{activeProspect.category}</span>
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            disabled={isBusy}
            aria-label="Close prospect details"
          >
            <X size={20} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        <div className={styles.body}>
          {feedback ? (
            <div
              className={
                feedback.type === "success"
                  ? styles.bannerSuccess
                  : styles.bannerError
              }
              role={feedback.type === "error" ? "alert" : "status"}
            >
              {feedback.text}
            </div>
          ) : null}

          <div className={styles.linksRow}>
            {activeProspect.mapsUrl ? (
              <a
                href={activeProspect.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.extLink}
              >
                View on Google Maps
                <ExternalLink size={14} strokeWidth={2} aria-hidden="true" />
              </a>
            ) : null}
            {activeProspect.websiteUrl ? (
              <a
                href={activeProspect.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.extLink}
              >
                Open Website
                <ExternalLink size={14} strokeWidth={2} aria-hidden="true" />
              </a>
            ) : null}
            {activeProspect.convertedEnquiryId ? (
              <Link
                href={`/admin/enquiries/${activeProspect.convertedEnquiryId}`}
                className={styles.extLink}
              >
                Open Linked Enquiry
              </Link>
            ) : null}
          </div>

          <SurfaceCard tone="surface">
            <h3 className={styles.sectionHeading}>Website gap signals</h3>
            <p className={styles.sectionHint}>
              SSRF-safe lightweight check of the business&apos;s public homepage.
            </p>
            {signals ? (
              <ul className={styles.signalGrid}>
                <li className={styles.signalItem}>
                  <span>Reachable</span>
                  <strong>{signals.reachable ? "Yes" : "No"}</strong>
                </li>
                <li className={styles.signalItem}>
                  <span>HTTPS</span>
                  <strong>{signals.usesHttps ? "Yes" : "No"}</strong>
                </li>
                <li className={styles.signalItem}>
                  <span>Mobile viewport</span>
                  <strong>{signals.hasViewportMeta ? "Yes" : "Missing"}</strong>
                </li>
                <li className={styles.signalItem}>
                  <span>Meta description</span>
                  <strong>{signals.hasMetaDescription ? "Yes" : "Missing"}</strong>
                </li>
                <li className={styles.signalItem}>
                  <span>Contact form</span>
                  <strong>{signals.hasContactForm ? "Found" : "Missing"}</strong>
                </li>
                <li className={styles.signalItem}>
                  <span>WhatsApp / mailto</span>
                  <strong>
                    {signals.hasWhatsappLink || signals.hasMailtoLink ? "Found" : "Missing"}
                  </strong>
                </li>
              </ul>
            ) : (
              <p className={styles.sectionHint}>No website check run yet.</p>
            )}
            <div className={styles.actionRow}>
              <AppButton
                variant="secondary"
                pill
                size="small"
                disabled={isBusy}
                loading={busyAction === "diagnose"}
                onClick={handleDiagnose}
              >
                <Stethoscope
                  size={15}
                  strokeWidth={2}
                  style={{ marginRight: 6 }}
                  aria-hidden="true"
                />
                Diagnose website
              </AppButton>
              <AppButton
                variant="primary"
                pill
                size="small"
                disabled={isBusy || !geminiConfigured}
                loading={busyAction === "draft"}
                onClick={handleDraft}
              >
                <Sparkles
                  size={15}
                  strokeWidth={2}
                  style={{ marginRight: 6 }}
                  aria-hidden="true"
                />
                {geminiConfigured ? "Generate AI drafts" : "Gemini not configured"}
              </AppButton>
            </div>
          </SurfaceCard>

          <div className={styles.grid2}>
            <SelectField
              id="prospect-status"
              label="Pipeline status"
              options={STATUS_OPTIONS}
              value={status}
              disabled={isBusy}
              onChange={(e) => setStatus(e.target.value)}
            />
            <FormField
              id="prospect-service"
              label="Recommended service"
              value={recommendedService}
              disabled={isBusy}
              onChange={(e) => setRecommendedService(e.target.value)}
            />
            <FormField
              id="prospect-phone"
              label="Phone / WhatsApp"
              value={phone}
              disabled={isBusy}
              onChange={(e) => setPhone(e.target.value)}
            />
            <FormField
              id="prospect-email"
              label="Email address"
              type="email"
              value={email}
              disabled={isBusy}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <FormField
            id="prospect-website"
            label="Website URL"
            type="url"
            value={websiteUrl}
            disabled={isBusy}
            onChange={(e) => setWebsiteUrl(e.target.value)}
          />

          <TextAreaField
            id="prospect-opportunity"
            label="Opportunity summary"
            rows={2}
            value={opportunitySummary}
            disabled={isBusy}
            onChange={(e) => setOpportunitySummary(e.target.value)}
          />

          <SurfaceCard tone="paper">
            <h3 className={styles.sectionHeading}>WhatsApp outreach draft</h3>
            <p className={styles.sectionHint}>
              Review every message before sending. One-to-one human approval only.
            </p>
            <TextAreaField
              id="prospect-wa-draft"
              label="WhatsApp message"
              rows={4}
              value={whatsappDraft}
              disabled={isBusy}
              onChange={(e) => setWhatsappDraft(e.target.value)}
            />
            <div className={styles.actionRow} style={{ marginTop: 12 }}>
              {waHref ? (
                <AppButton
                  variant="primary"
                  pill
                  size="small"
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle
                    size={15}
                    strokeWidth={2}
                    style={{ marginRight: 6 }}
                    aria-hidden="true"
                  />
                  Open in WhatsApp
                </AppButton>
              ) : null}
              <AppButton
                variant="secondary"
                pill
                size="small"
                disabled={!whatsappDraft.trim()}
                onClick={() => copyText("wa", whatsappDraft)}
              >
                {copiedKey === "wa" ? (
                  <Check size={15} strokeWidth={2} style={{ marginRight: 6 }} aria-hidden="true" />
                ) : (
                  <Copy size={15} strokeWidth={2} style={{ marginRight: 6 }} aria-hidden="true" />
                )}
                {copiedKey === "wa" ? "Copied" : "Copy WhatsApp"}
              </AppButton>
              <AppButton
                variant="text"
                size="small"
                disabled={isBusy}
                onClick={() => saveChanges({ markContactedChannel: "whatsapp" })}
              >
                Mark contacted
              </AppButton>
            </div>
          </SurfaceCard>

          <SurfaceCard tone="paper">
            <h3 className={styles.sectionHeading}>Email outreach draft</h3>
            <div className={styles.stack}>
              <FormField
                id="prospect-email-subject"
                label="Subject"
                value={emailSubjectDraft}
                disabled={isBusy}
                onChange={(e) => setEmailSubjectDraft(e.target.value)}
              />
              <TextAreaField
                id="prospect-email-body"
                label="Email body"
                rows={5}
                value={emailBodyDraft}
                disabled={isBusy}
                onChange={(e) => setEmailBodyDraft(e.target.value)}
              />
            </div>
            <div className={styles.actionRow} style={{ marginTop: 12 }}>
              <AppButton
                variant="primary"
                pill
                size="small"
                disabled={
                  isBusy ||
                  !resendConfigured ||
                  !email.trim() ||
                  !emailSubjectDraft.trim() ||
                  !emailBodyDraft.trim()
                }
                loading={busyAction === "email"}
                onClick={handleSendEmail}
              >
                <Send
                  size={15}
                  strokeWidth={2}
                  style={{ marginRight: 6 }}
                  aria-hidden="true"
                />
                {resendConfigured ? "Send via Resend" : "Resend not configured"}
              </AppButton>
              {mailtoHref ? (
                <AppButton
                  variant="secondary"
                  pill
                  size="small"
                  href={mailtoHref}
                >
                  <Mail
                    size={15}
                    strokeWidth={2}
                    style={{ marginRight: 6 }}
                    aria-hidden="true"
                  />
                  Open in Email
                </AppButton>
              ) : null}
              <AppButton
                variant="secondary"
                pill
                size="small"
                disabled={!emailBodyDraft.trim()}
                onClick={() =>
                  copyText(
                    "email",
                    `${emailSubjectDraft ? `${emailSubjectDraft}\n\n` : ""}${emailBodyDraft}`
                  )
                }
              >
                {copiedKey === "email" ? "Copied" : "Copy Email"}
              </AppButton>
            </div>
          </SurfaceCard>

          <TextAreaField
            id="prospect-notes"
            label="Private internal notes"
            rows={3}
            value={adminNotes}
            disabled={isBusy}
            onChange={(e) => setAdminNotes(e.target.value)}
          />

          <div className={styles.actionRow}>
            <AppButton
              variant="primary"
              pill
              disabled={isBusy}
              loading={busyAction === "save"}
              onClick={() => saveChanges()}
            >
              Save changes
            </AppButton>
            {!activeProspect.convertedEnquiryId ? (
              <AppButton
                variant="secondary"
                pill
                disabled={isBusy}
                loading={busyAction === "convert"}
                onClick={handleConvert}
              >
                Convert to Enquiry
              </AppButton>
            ) : null}
          </div>
        </div>

        <div className={styles.footerBar}>
          {confirmDelete ? (
            <div className={styles.actionRow}>
              <span style={{ fontSize: "0.875rem", color: "var(--color-danger)" }}>
                Delete this prospect?
              </span>
              <button
                type="button"
                className={styles.deleteBtn}
                disabled={isBusy}
                onClick={handleDelete}
              >
                Confirm delete
              </button>
              <AppButton
                variant="text"
                size="small"
                disabled={isBusy}
                onClick={() => setConfirmDelete(false)}
              >
                Cancel
              </AppButton>
            </div>
          ) : (
            <button
              type="button"
              className={styles.deleteBtn}
              disabled={isBusy}
              onClick={() => setConfirmDelete(true)}
            >
              Delete prospect
            </button>
          )}
          <AppButton
            variant="secondary"
            pill
            size="small"
            disabled={isBusy}
            onClick={onClose}
          >
            Done
          </AppButton>
        </div>
      </aside>
    </div>
  );
}
