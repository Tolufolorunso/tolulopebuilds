import Image from "next/image";
import { Check, Code2, Globe, ShieldCheck, Sparkles } from "lucide-react";
import { PageContainer } from "@/components/layout";
import { AppButton } from "@/components/ui";
import styles from "./HeroSection.module.css";

export interface HeroSectionProps {
  /** Path under /public once approved hero photograph is available (for example "/images/hero-founder.png"). */
  imageSrc?: string | null;
}

export function HeroSection({ imageSrc = null }: HeroSectionProps) {
  return (
    <section id="top" className={styles.hero}>
      <PageContainer>
        <div className={styles.grid}>
          <div className={styles.copy}>
            <span className={`${styles.eyebrow} ${styles.anim} ${styles.anim1}`}>
              <span className={styles.eyebrowDot} aria-hidden="true" />
              DIGITAL SOLUTIONS FOR AMBITIOUS BUSINESSES
            </span>

            <h1 className={`${styles.title} ${styles.anim} ${styles.anim2}`}>
              We build digital solutions that move your business{" "}
              <span className={styles.titleAccent}>forward.</span>
            </h1>

            <p className={`${styles.description} ${styles.anim} ${styles.anim3}`}>
              From professional websites to custom applications and practical AI
              automation, Tolulopebuilds helps businesses and organisations work
              smarter, serve people better, and grow with technology.
            </p>

            <div className={`${styles.actions} ${styles.anim} ${styles.anim4}`}>
              <AppButton variant="primary" pill href="/contact" showArrow>
                Start a Project
              </AppButton>
              <AppButton variant="secondary" pill href="/work">
                Explore Our Work
              </AppButton>
            </div>

            <div className={`${styles.metaRow} ${styles.anim} ${styles.anim5}`}>
              <span className={styles.metaItem}>
                <Check size={16} strokeWidth={2.2} aria-hidden="true" />
                Websites &amp; custom apps
              </span>
              <span className={styles.metaItem}>
                <Globe size={16} strokeWidth={2} aria-hidden="true" />
                Serving businesses worldwide
              </span>
              <span className={styles.metaItem}>
                <ShieldCheck size={16} strokeWidth={2} aria-hidden="true" />
                Clear scope, direct delivery
              </span>
            </div>
          </div>

          <div className={`${styles.stage} ${styles.anim} ${styles.animVisual}`}>
            <div className={styles.arc} aria-hidden="true" />
            <div className={styles.arcInner} aria-hidden="true" />

            <div className={`${styles.floatChip} ${styles.chipTop}`} aria-hidden="true">
              <span className={styles.chipIcon}>
                <Code2 size={15} strokeWidth={2} />
              </span>
              <span>Web &amp; Mobile Build</span>
            </div>

            <div className={styles.mediaFrame}>
              {imageSrc ? (
                <Image
                  src={imageSrc}
                  alt="Tolulopebuilds founder working on a laptop in a bright minimalist studio"
                  fill
                  priority
                  sizes="(max-width: 1023px) 100vw, 48vw"
                  className={styles.mediaArt}
                />
              ) : (
                <svg
                  className={styles.mediaArt}
                  viewBox="0 0 640 440"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  role="img"
                  aria-label="Tolulopebuilds interface architecture illustration"
                >
                  <rect width="640" height="440" fill="var(--color-surface)" />
                  <circle cx="520" cy="95" r="140" fill="var(--color-primary-soft)" />
                  <circle cx="130" cy="360" r="110" fill="var(--color-primary-soft)" opacity="0.65" />
                  <rect x="64" y="54" width="512" height="332" rx="16" fill="var(--color-paper)" stroke="var(--color-border)" strokeWidth="2" />
                  <rect x="64" y="54" width="512" height="42" rx="16" fill="var(--color-surface)" />
                  <rect x="64" y="80" width="512" height="16" fill="var(--color-surface)" />
                  <line x1="64" y1="96" x2="576" y2="96" stroke="var(--color-border)" strokeWidth="1.5" />
                  <circle cx="90" cy="75" r="5" fill="var(--color-primary)" />
                  <circle cx="108" cy="75" r="5" fill="var(--color-border)" />
                  <circle cx="126" cy="75" r="5" fill="var(--color-border)" />
                  <rect x="200" y="67" width="240" height="16" rx="8" fill="var(--color-paper)" stroke="var(--color-border)" />
                  <rect x="92" y="124" width="120" height="18" rx="9" fill="var(--color-primary-soft)" />
                  <rect x="92" y="156" width="210" height="22" rx="6" fill="var(--color-ink)" />
                  <rect x="92" y="188" width="174" height="22" rx="6" fill="var(--color-primary)" />
                  <rect x="92" y="226" width="220" height="10" rx="5" fill="var(--color-border)" />
                  <rect x="92" y="244" width="184" height="10" rx="5" fill="var(--color-border)" />
                  <rect x="92" y="274" width="112" height="32" rx="16" fill="var(--color-primary)" />
                  <rect x="216" y="274" width="96" height="32" rx="16" fill="var(--color-paper)" stroke="var(--color-primary)" strokeWidth="1.5" />
                  <rect x="348" y="124" width="198" height="182" rx="12" fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="1.5" />
                  <rect x="366" y="142" width="162" height="90" rx="8" fill="var(--color-primary-soft)" />
                  <path d="M366 218 L412 178 L452 204 L492 164 L528 196 L528 232 L366 232 Z" fill="var(--color-primary)" opacity="0.24" />
                  <circle cx="496" cy="162" r="10" fill="var(--color-primary)" opacity="0.65" />
                  <rect x="366" y="248" width="116" height="10" rx="5" fill="var(--color-ink)" opacity="0.8" />
                  <rect x="366" y="266" width="150" height="8" rx="4" fill="var(--color-border)" />
                  <rect x="366" y="282" width="98" height="8" rx="4" fill="var(--color-border)" />
                  <rect x="92" y="328" width="144" height="36" rx="8" fill="var(--color-surface)" stroke="var(--color-border)" />
                  <rect x="248" y="328" width="144" height="36" rx="8" fill="var(--color-surface)" stroke="var(--color-border)" />
                  <rect x="404" y="328" width="142" height="36" rx="8" fill="var(--color-primary-soft)" stroke="var(--color-primary)" strokeOpacity="0.35" />
                  <rect x="108" y="342" width="76" height="8" rx="4" fill="var(--color-ink-soft)" opacity="0.65" />
                  <rect x="264" y="342" width="84" height="8" rx="4" fill="var(--color-ink-soft)" opacity="0.65" />
                  <rect x="420" y="342" width="72" height="8" rx="4" fill="var(--color-primary)" />
                </svg>
              )}
            </div>

            <div className={`${styles.floatChip} ${styles.chipBottom}`} aria-hidden="true">
              <span className={styles.chipIcon}>
                <Sparkles size={15} strokeWidth={2} />
              </span>
              <span>Automation &amp; AI</span>
            </div>
          </div>
        </div>
      </PageContainer>
    </section>
  );
}
