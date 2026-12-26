"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  Check,
  Info,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { FormField, TextAreaField } from "@/components/forms";
import { Section, SectionHeader } from "@/components/layout";
import { EditorialReveal } from "@/components/motion";
import { AppButton, StatusBadge, SurfaceCard } from "@/components/ui";
import {
  AI_FINDER_SECTORS,
  MAX_HANDOFF_DESCRIPTION_CHARS,
  type AiFinderResult,
  type AiFinderSector,
} from "@/lib/validation/ai-solution-finder";
import styles from "./AiSolutionFinder.module.css";

export interface AiSolutionFinderProps {
  defaultSector?: AiFinderSector;
  tone?: "paper" | "surface";
  bordered?: boolean;
  id?: string;
}

const EXPECTATIONS = [
  "3 concrete, plain-language steps matched to your workflow",
  "Honest note on whether AI or simpler automation fits best",
  "No pricing guesses, fake metrics, or sales chatbot loops",
  "One-click handoff to pre-fill your /contact enquiry",
];

export function AiSolutionFinder({
  defaultSector = "Business / SMB",
  tone = "paper",
  bordered = false,
  id = "solution-finder",
}: AiSolutionFinderProps) {
  const [sector, setSector] = useState<AiFinderSector>(defaultSector);
  const [bottleneck, setBottleneck] = useState("");
  const [currentSetup, setCurrentSetup] = useState("");
  const [website, setWebsite] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AiFinderResult | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    const trimmedBottleneck = bottleneck.trim();
    const nextErrors: Record<string, string> = {};
    if (trimmedBottleneck.length < 15) {
      nextErrors.bottleneck =
        "Please share at least 15 characters about the workflow or problem.";
    } else if (trimmedBottleneck.length > 800) {
      nextErrors.bottleneck =
        "Please keep your description to 800 characters or fewer.";
    }
    if (currentSetup.trim().length > 300) {
      nextErrors.currentSetup =
        "Current setup note must be 300 characters or fewer.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setErrorMessage("Please check the highlighted fields and try again.");
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    setFieldErrors({});

    try {
      const response = await fetch("/api/ai/solution-finder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sector,
          bottleneck: trimmedBottleneck,
          currentSetup: currentSetup.trim() || undefined,
          website,
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        success?: boolean;
        error?: string;
        fieldErrors?: Record<string, string>;
        result?: AiFinderResult;
      } | null;

      if (!response.ok || !payload?.success || !payload.result) {
        if (payload?.fieldErrors) {
          setFieldErrors(payload.fieldErrors);
        }
        setErrorMessage(
          payload?.error ??
            "The AI Solution Finder is temporarily unavailable right now. You can still share your project details directly on our contact page."
        );
        return;
      }

      setResult(payload.result);
    } catch {
      setErrorMessage(
        "Network error while generating your blueprint. Please try again or reach out directly on our contact page."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setResult(null);
    setErrorMessage(null);
    setFieldErrors({});
  }

  const handoffHref = result
    ? `/contact?service=${encodeURIComponent(result.recommendedService)}&description=${encodeURIComponent(
        result.suggestedBrief.slice(0, MAX_HANDOFF_DESCRIPTION_CHARS)
      )}`
    : "/contact";

  return (
    <Section id={id} tone={tone} bordered={bordered}>
      <EditorialReveal direction="up" distance={20}>
        <SectionHeader
          eyebrow="Interactive Scoping Tool"
          title="Try the AI Solution Finder"
          description="Describe one repetitive bottleneck or digital goal in plain language. Gemini drafts a practical 3-point blueprint you can send straight to our contact form."
        />
      </EditorialReveal>

      <div className={styles.layout}>
        <EditorialReveal direction="left" distance={18}>
          <SurfaceCard
            tone={tone === "paper" ? "surface" : "paper"}
            className={styles.formCard}
          >
            {result ? (
              <div className={styles.resultWrap} role="status" aria-live="polite">
                <div className={styles.resultHeader}>
                  <div className={styles.resultBadgeRow}>
                    <StatusBadge
                      tone="primary"
                      label={`Recommended: ${result.recommendedService}`}
                    />
                    <StatusBadge tone="neutral" label={sector} />
                  </div>
                  <h3 className={styles.resultTitle}>{result.headline}</h3>
                  <p className={styles.resultSummary}>{result.summary}</p>
                </div>

                <ol className={styles.stepsGrid}>
                  {result.blueprint.map((step, index) => (
                    <li key={`${index}-${step.title}`} className={styles.stepCard}>
                      <div className={styles.stepHeader}>
                        <span className={styles.stepNumber} aria-hidden="true">
                          {index + 1}
                        </span>
                        <h4 className={styles.stepTitle}>{step.title}</h4>
                      </div>
                      <p className={styles.stepAction}>{step.action}</p>
                      <p className={styles.stepWhy}>{step.whyItHelps}</p>
                    </li>
                  ))}
                </ol>

                <div className={styles.honestyNote}>
                  <ShieldCheck
                    size={18}
                    strokeWidth={2}
                    className={styles.disclosureIcon}
                    aria-hidden="true"
                  />
                  <span>{result.aiHonestyNote}</span>
                </div>

                <div className={styles.resultActions}>
                  <AppButton variant="primary" pill href={handoffHref} showArrow>
                    Start This Project
                  </AppButton>
                  <AppButton variant="secondary" pill onClick={handleReset}>
                    <RotateCcw
                      size={16}
                      strokeWidth={2}
                      style={{ marginRight: 6 }}
                      aria-hidden="true"
                    />
                    Try Another Scenario
                  </AppButton>
                </div>

                <p className={styles.disclosure}>
                  <Info
                    size={15}
                    strokeWidth={2}
                    className={styles.disclosureIcon}
                    aria-hidden="true"
                  />
                  <span>
                    Generated by Gemini as an initial scoping suggestion. No
                    pricing promises or commitments; every project is reviewed
                    directly by Tolulopebuilds.
                  </span>
                </p>
              </div>
            ) : (
              <form
                className={styles.form}
                onSubmit={handleSubmit}
                noValidate
                aria-busy={loading}
              >
                <div className={styles.honeypot} aria-hidden="true">
                  <label htmlFor="ai-finder-website">Website</label>
                  <input
                    id="ai-finder-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(event) => setWebsite(event.target.value)}
                  />
                </div>

                <div className={styles.sectorGroup}>
                  <span className={styles.groupLabel} id="ai-finder-sector-label">
                    Who is this for?
                  </span>
                  <div
                    className={styles.sectorChips}
                    role="group"
                    aria-labelledby="ai-finder-sector-label"
                  >
                    {AI_FINDER_SECTORS.map((option) => {
                      const active = sector === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          disabled={loading}
                          aria-pressed={active}
                          onClick={() => setSector(option)}
                          className={`${styles.sectorChip} ${
                            active ? styles.sectorChipActive : ""
                          }`.trim()}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <TextAreaField
                  id="ai-finder-bottleneck"
                  label="What bottleneck or workflow do you want to improve?"
                  placeholder="For example: Parents message our school office on WhatsApp every day asking the same admissions and term-date questions, and enquiries sometimes get missed."
                  helperText="Avoid sharing passwords or private customer records."
                  value={bottleneck}
                  onChange={(event) => {
                    setBottleneck(event.target.value);
                    if (fieldErrors.bottleneck) {
                      setFieldErrors((prev) => {
                        const next = { ...prev };
                        delete next.bottleneck;
                        return next;
                      });
                    }
                    if (errorMessage) setErrorMessage(null);
                  }}
                  error={fieldErrors.bottleneck}
                  rows={4}
                  maxLength={800}
                  required
                  disabled={loading}
                />

                <FormField
                  id="ai-finder-currentSetup"
                  label="Tools or setup you use today (optional)"
                  placeholder="For example: Basic website, spreadsheets, email inbox, WhatsApp"
                  value={currentSetup}
                  onChange={(event) => {
                    setCurrentSetup(event.target.value);
                    if (fieldErrors.currentSetup) {
                      setFieldErrors((prev) => {
                        const next = { ...prev };
                        delete next.currentSetup;
                        return next;
                      });
                    }
                  }}
                  error={fieldErrors.currentSetup}
                  maxLength={300}
                  disabled={loading}
                />

                {errorMessage ? (
                  <div className={styles.errorBox} role="alert">
                    <div className={styles.errorRow}>
                      <AlertCircle
                        size={18}
                        strokeWidth={2}
                        className={styles.errorIcon}
                        aria-hidden="true"
                      />
                      <span>{errorMessage}</span>
                    </div>
                    <div>
                      <AppButton
                        variant="secondary"
                        pill
                        href="/contact"
                        size="small"
                        showArrow
                      >
                        Go to Contact Form
                      </AppButton>
                    </div>
                  </div>
                ) : null}

                <div className={styles.formFooter}>
                  <p className={styles.disclosure}>
                    <Sparkles
                      size={15}
                      strokeWidth={2}
                      className={styles.disclosureIcon}
                      aria-hidden="true"
                    />
                    <span>
                      Powered by Gemini. Scoping suggestion only, reviewed
                      directly by the studio owner.
                    </span>
                  </p>
                  <AppButton
                    type="submit"
                    variant="primary"
                    pill
                    showArrow
                    loading={loading}
                    disabled={loading}
                  >
                    {loading
                      ? "Drafting blueprint..."
                      : "Generate My 3-Point Blueprint"}
                  </AppButton>
                </div>
              </form>
            )}
          </SurfaceCard>
        </EditorialReveal>

        <EditorialReveal direction="right" distance={18} delay={0.08}>
          <SurfaceCard
            tone={tone === "paper" ? "paper" : "surface"}
            className={styles.previewAside}
          >
            <h3 className={styles.asideTitle}>What you get</h3>
            <p className={styles.asideText}>
              Not an open-ended chat widget. One focused step to help you turn a
              rough idea into a clear starting brief.
            </p>
            <ul className={styles.bulletList}>
              {EXPECTATIONS.map((item) => (
                <li key={item} className={styles.bulletItem}>
                  <Check
                    size={16}
                    strokeWidth={2.2}
                    className={styles.bulletIcon}
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </SurfaceCard>
        </EditorialReveal>
      </div>
    </Section>
  );
}
