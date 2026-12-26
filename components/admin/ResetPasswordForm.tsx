"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { FormField } from "@/components/forms";
import { AppButton, BrandLogo, SurfaceCard } from "@/components/ui";
import styles from "./AdminLoginForm.module.css";

export interface ResetPasswordFormProps {
  tokenHash: string;
  hasSession: boolean;
  linkError?: boolean;
}

export function ResetPasswordForm({
  tokenHash,
  hasSession,
  linkError = false,
}: ResetPasswordFormProps) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(
    linkError
      ? "This password reset link is invalid or has expired. Please request a new link."
      : null
  );
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const canReset = Boolean(tokenHash) || hasSession;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    if (!canReset) {
      setError("This reset link is missing or expired. Please request a new link.");
      return;
    }

    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          tokenHash ? { tokenHash, newPassword } : { newPassword }
        ),
      });

      const payload = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        error?: string;
      } | null;

      if (response.ok && payload?.success) {
        setSuccess(
          payload.message ??
            "Your password has been updated. You can now sign in."
        );
        setNewPassword("");
        setConfirmPassword("");
        return;
      }

      setError(
        payload?.error ?? "This password reset link is invalid or has expired."
      );
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.cardWrap}>
        <SurfaceCard tone="paper">
          <div className={styles.header}>
            <BrandLogo href="/" compact />
            <div>
              <h1 className={styles.title}>Choose a new password</h1>
              <p className={styles.subtitle}>
                Use at least 8 characters for your studio admin account.
              </p>
            </div>
          </div>

          {error ? (
            <div className={styles.bannerError} role="alert" aria-live="assertive">
              <AlertCircle size={16} className={styles.bannerIcon} aria-hidden="true" />
              <span>{error}</span>
            </div>
          ) : null}

          {!canReset && !error && !success ? (
            <div className={styles.bannerError} role="alert">
              <AlertCircle size={16} className={styles.bannerIcon} aria-hidden="true" />
              <span>
                Open this page from the password reset link sent to your email address.
              </span>
            </div>
          ) : null}

          {success ? (
            <div className={styles.form}>
              <div className={styles.bannerSuccess} role="status" aria-live="polite">
                <CheckCircle2 size={16} className={styles.bannerIcon} aria-hidden="true" />
                <span>{success}</span>
              </div>
              <AppButton variant="primary" pill fullWidth href="/admin/login">
                Continue to Sign in
              </AppButton>
            </div>
          ) : (
            <form className={styles.form} onSubmit={handleSubmit} noValidate>
              <FormField
                id="new-password"
                name="newPassword"
                type="password"
                label="New password"
                placeholder="Minimum 8 characters"
                autoComplete="new-password"
                required
                disabled={submitting || !canReset}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />

              <FormField
                id="confirm-password"
                name="confirmPassword"
                type="password"
                label="Confirm new password"
                placeholder="Re-enter your new password"
                autoComplete="new-password"
                required
                disabled={submitting || !canReset}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />

              <AppButton
                type="submit"
                variant="primary"
                pill
                fullWidth
                loading={submitting}
                disabled={submitting || !canReset}
              >
                {submitting ? "Updating password..." : "Update password"}
              </AppButton>

              <div className={styles.footerLinks}>
                <Link href="/admin/login" className={styles.backLink}>
                  Back to sign in
                </Link>
              </div>
            </form>
          )}
        </SurfaceCard>
      </div>
    </div>
  );
}
