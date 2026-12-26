"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle } from "lucide-react";
import { AppButton, StateView } from "@/components/ui";
import {
  CONTACT_REFERRAL_OPTIONS,
  CONTACT_SERVICE_OPTIONS,
  CONTACT_SUCCESS_MESSAGE,
  CONTACT_TIMELINE_OPTIONS,
  resolveValidServiceOption,
} from "@/lib/config/contact";
import { FormField } from "./FormField";
import { SelectField, type SelectOption } from "./SelectField";
import { TextAreaField } from "./TextAreaField";
import styles from "./ContactForm.module.css";

export interface ContactFormProps {
  initialService?: string;
  initialDescription?: string;
}

interface ContactFormValues {
  fullName: string;
  email: string;
  company: string;
  country: string;
  service: string;
  projectDescription: string;
  timeline: string;
  referralSource: string;
  website: string;
}

type FieldErrors = Partial<Record<keyof ContactFormValues, string>>;

const SERVICE_SELECT_OPTIONS: SelectOption[] = CONTACT_SERVICE_OPTIONS.map(
  (item) => ({ value: item, label: item })
);

const TIMELINE_SELECT_OPTIONS: SelectOption[] = CONTACT_TIMELINE_OPTIONS.map(
  (item) => ({ value: item, label: item })
);

const REFERRAL_SELECT_OPTIONS: SelectOption[] = CONTACT_REFERRAL_OPTIONS.map(
  (item) => ({ value: item, label: item })
);

const MAX_INITIAL_DESCRIPTION_CHARS = 1500;

function sanitizeInitialDescription(value?: string): string {
  if (!value) return "";
  return value.trim().slice(0, MAX_INITIAL_DESCRIPTION_CHARS);
}

function buildInitialValues(
  initialService?: string,
  initialDescription?: string
): ContactFormValues {
  return {
    fullName: "",
    email: "",
    company: "",
    country: "",
    service: resolveValidServiceOption(initialService),
    projectDescription: sanitizeInitialDescription(initialDescription),
    timeline: "",
    referralSource: "",
    website: "",
  };
}

function validateClient(values: ContactFormValues): FieldErrors {
  const errors: FieldErrors = {};

  const fullName = values.fullName.trim();
  if (fullName.length < 2) {
    errors.fullName = "Please enter your full name.";
  } else if (fullName.length > 120) {
    errors.fullName = "Full name must be 120 characters or fewer.";
  }

  const email = values.email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    errors.email = "Please enter a valid work email address.";
  }

  if (values.company.trim().length > 160) {
    errors.company = "Company or organisation must be 160 characters or fewer.";
  }

  const country = values.country.trim();
  if (country.length < 2) {
    errors.country = "Please enter your country.";
  } else if (country.length > 100) {
    errors.country = "Country must be 100 characters or fewer.";
  }

  if (!resolveValidServiceOption(values.service)) {
    errors.service = "Please select the service you need.";
  }

  const description = values.projectDescription.trim();
  if (description.length < 20) {
    errors.projectDescription =
      "Please share at least 20 characters about your project.";
  } else if (description.length > 5000) {
    errors.projectDescription =
      "Project description must be 5,000 characters or fewer.";
  }

  return errors;
}

export function ContactForm({
  initialService,
  initialDescription,
}: ContactFormProps) {
  const prefilledDescription = sanitizeInitialDescription(initialDescription);
  const [values, setValues] = useState<ContactFormValues>(() =>
    buildInitialValues(initialService, prefilledDescription)
  );
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  function updateField<K extends keyof ContactFormValues>(
    field: K,
    nextValue: string
  ) {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (formError) {
      setFormError(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const clientErrors = validateClient(values);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setFormError("Please check the highlighted fields and try again.");
      const firstKey = Object.keys(clientErrors)[0];
      if (firstKey) {
        document.getElementById(`contact-${firstKey}`)?.focus();
      }
      return;
    }

    setSubmitting(true);
    setFormError(null);
    setFieldErrors({});

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const payload = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
        error?: string;
        fieldErrors?: FieldErrors;
      } | null;

      if (response.ok && payload?.success) {
        setSuccessMessage(payload.message ?? CONTACT_SUCCESS_MESSAGE);
        setValues(buildInitialValues(initialService));
        return;
      }

      if (payload?.fieldErrors) {
        setFieldErrors(payload.fieldErrors);
        const firstKey = Object.keys(payload.fieldErrors)[0];
        if (firstKey) {
          document.getElementById(`contact-${firstKey}`)?.focus();
        }
      }

      setFormError(
        payload?.error ??
          "We couldn't submit your enquiry right now. Please try again."
      );
    } catch {
      setFormError(
        "We couldn't reach the server right now. Please check your connection and try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (successMessage) {
    return (
      <StateView
        variant="success"
        title="Enquiry received"
        description={successMessage}
        action={
          <div className={styles.successActions}>
            <AppButton
              variant="secondary"
              pill
              onClick={() => setSuccessMessage(null)}
            >
              Send Another Enquiry
            </AppButton>
            <AppButton variant="primary" pill href="/services" showArrow>
              Explore Services
            </AppButton>
          </div>
        }
      />
    );
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {formError ? (
        <div className={styles.errorBanner} role="alert" aria-live="assertive">
          <AlertCircle
            size={18}
            strokeWidth={2}
            className={styles.errorBannerIcon}
            aria-hidden="true"
          />
          <span>{formError}</span>
        </div>
      ) : null}

      <div className={styles.honeypot} aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(e) => updateField("website", e.target.value)}
        />
      </div>

      {prefilledDescription ? (
        <div className={styles.prefillNotice} role="status">
          Pre-filled from your AI Solution Finder blueprint. Review and edit any
          details before submitting.
        </div>
      ) : null}

      <div className={styles.row}>
        <FormField
          id="contact-fullName"
          name="fullName"
          label="Full name"
          placeholder="Your full name"
          autoComplete="name"
          maxLength={120}
          required
          disabled={submitting}
          value={values.fullName}
          error={fieldErrors.fullName}
          onChange={(e) => updateField("fullName", e.target.value)}
        />

        <FormField
          id="contact-email"
          name="email"
          type="email"
          label="Work email"
          placeholder="you@company.com"
          autoComplete="email"
          maxLength={254}
          required
          disabled={submitting}
          value={values.email}
          error={fieldErrors.email}
          onChange={(e) => updateField("email", e.target.value)}
        />
      </div>

      <div className={styles.row}>
        <FormField
          id="contact-company"
          name="company"
          label="Company / organisation"
          placeholder="Optional"
          autoComplete="organization"
          maxLength={160}
          disabled={submitting}
          value={values.company}
          error={fieldErrors.company}
          onChange={(e) => updateField("company", e.target.value)}
        />

        <FormField
          id="contact-country"
          name="country"
          label="Country"
          placeholder="Where you are based"
          autoComplete="country-name"
          maxLength={100}
          required
          disabled={submitting}
          value={values.country}
          error={fieldErrors.country}
          onChange={(e) => updateField("country", e.target.value)}
        />
      </div>

      <SelectField
        id="contact-service"
        name="service"
        label="Service needed"
        placeholder="Select a service"
        options={SERVICE_SELECT_OPTIONS}
        required
        disabled={submitting}
        value={values.service}
        error={fieldErrors.service}
        onChange={(e) => updateField("service", e.target.value)}
      />

      <TextAreaField
        id="contact-projectDescription"
        name="projectDescription"
        label="Project description"
        placeholder="Share what you want to build or improve, who it is for, and any important context."
        helperText="A short plain-language summary is plenty to get the conversation started."
        rows={5}
        maxLength={5000}
        required
        disabled={submitting}
        value={values.projectDescription}
        error={fieldErrors.projectDescription}
        onChange={(e) => updateField("projectDescription", e.target.value)}
      />

      <div className={styles.row}>
        <SelectField
          id="contact-timeline"
          name="timeline"
          label="Desired timeline"
          placeholder="Optional"
          options={TIMELINE_SELECT_OPTIONS}
          disabled={submitting}
          value={values.timeline}
          error={fieldErrors.timeline}
          onChange={(e) => updateField("timeline", e.target.value)}
        />

        <SelectField
          id="contact-referralSource"
          name="referralSource"
          label="How did you hear about us?"
          placeholder="Optional"
          options={REFERRAL_SELECT_OPTIONS}
          disabled={submitting}
          value={values.referralSource}
          error={fieldErrors.referralSource}
          onChange={(e) => updateField("referralSource", e.target.value)}
        />
      </div>

      <div className={styles.submitRow}>
        <p className={styles.note}>
          Required fields are marked with *. Your details are used only to
          review and respond to your enquiry.
        </p>
        <div className={styles.submitButtonWrap}>
          <AppButton
            type="submit"
            variant="primary"
            pill
            showArrow
            fullWidth
            loading={submitting}
            disabled={submitting}
          >
            {submitting ? "Sending Enquiry..." : "Send Project Enquiry"}
          </AppButton>
        </div>
      </div>
    </form>
  );
}
