"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { FormField } from "@/components/forms";
import { AppButton, BrandLogo, SurfaceCard } from "@/components/ui";
import styles from "./AdminLoginForm.module.css";

export function AdminLoginForm() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Please enter both your email address and password.");
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail, password }),
      });

      const payload = (await response.json().catch(() => null)) as {
        success?: boolean;
        error?: string;
      } | null;

      if (response.ok && payload?.success) {
        router.push("/admin");
        router.refresh();
        return;
      }

      setError(payload?.error ?? "Unable to sign in right now. Please try again.");
    } catch {
      setError("Unable to reach the server. Please check your connection.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRequestReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Please enter your admin email address.");
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch("/api/auth/request-password-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail }),
      });

      const payload = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        error?: string;
      } | null;

      if (response.ok && payload?.success) {
        setSuccess(
          payload.message ??
            "If an account exists for that email address, password reset instructions have been sent."
        );
        return;
      }

      setError(
        payload?.error ?? "Unable to request a password reset right now."
      );
    } catch {
      setError("Unable to reach the server. Please check your connection.");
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
              <h1 className={styles.title}>
                {mode === "login" ? "Admin sign in" : "Reset admin password"}
              </h1>
              <p className={styles.subtitle}>
                {mode === "login"
                  ? "Private studio dashboard for managing project enquiries and published work."
                  : "Enter your authorised studio email to receive a password reset link."}
              </p>
            </div>
          </div>

          {error ? (
            <div className={styles.bannerError} role="alert" aria-live="assertive">
              <AlertCircle size={16} className={styles.bannerIcon} aria-hidden="true" />
              <span>{error}</span>
            </div>
          ) : null}

          {success ? (
            <div className={styles.bannerSuccess} role="status" aria-live="polite">
              <CheckCircle2 size={16} className={styles.bannerIcon} aria-hidden="true" />
              <span>{success}</span>
            </div>
          ) : null}

          {mode === "login" ? (
            <form className={styles.form} onSubmit={handleLogin} noValidate>
              <FormField
                id="admin-email"
                name="email"
                type="email"
                label="Email address"
                placeholder="owner@tolulopebuilds.com"
                autoComplete="email"
                required
                disabled={submitting}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <FormField
                id="admin-password"
                name="password"
                type="password"
                label="Password"
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                disabled={submitting}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <AppButton
                type="submit"
                variant="primary"
                pill
                fullWidth
                loading={submitting}
                disabled={submitting}
              >
                {submitting ? "Signing in..." : "Sign in"}
              </AppButton>

              <div className={styles.footerLinks}>
                <button
                  type="button"
                  className={styles.textBtn}
                  onClick={() => {
                    setMode("forgot");
                    setError(null);
                    setSuccess(null);
                  }}
                >
                  Forgot password?
                </button>
                <Link href="/" className={styles.backLink}>
                  Back to website
                </Link>
              </div>
            </form>
          ) : (
            <form className={styles.form} onSubmit={handleRequestReset} noValidate>
              <FormField
                id="reset-email"
                name="email"
                type="email"
                label="Email address"
                placeholder="owner@tolulopebuilds.com"
                autoComplete="email"
                required
                disabled={submitting}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <AppButton
                type="submit"
                variant="primary"
                pill
                fullWidth
                loading={submitting}
                disabled={submitting}
              >
                {submitting ? "Sending link..." : "Send reset link"}
              </AppButton>

              <div className={styles.footerLinks}>
                <button
                  type="button"
                  className={styles.textBtn}
                  onClick={() => {
                    setMode("login");
                    setError(null);
                    setSuccess(null);
                  }}
                >
                  Back to sign in
                </button>
                <Link href="/" className={styles.backLink}>
                  Back to website
                </Link>
              </div>
            </form>
          )}
        </SurfaceCard>
      </div>
    </div>
  );
}
