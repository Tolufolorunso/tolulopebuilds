import Image from "next/image";
import { Clock, FileCheck2, ShieldCheck, Target, UserCheck } from "lucide-react";
import { Section } from "@/components/layout";
import { ScrollReveal } from "@/components/ui";
import styles from "./WhyUsSection.module.css";

export interface WhyUsSectionProps {
  /** Path under /public once approved workspace photograph is available (for example "/images/studio-workspace.png"). */
  imageSrc?: string | null;
}

const PRINCIPLES = [
  {
    icon: Target,
    text: "Practical solutions built around the actual problem.",
  },
  {
    icon: FileCheck2,
    text: "Clear communication and project scope.",
  },
  {
    icon: ShieldCheck,
    text: "Modern, maintainable technology.",
  },
  {
    icon: UserCheck,
    text: "A direct line to the person responsible for delivery.",
  },
  {
    icon: Clock,
    text: "Support beyond launch can be discussed.",
  },
];

export function WhyUsSection({ imageSrc = null }: WhyUsSectionProps) {
  return (
    <Section id="why-us" tone="surface" bordered>
      <div className={styles.grid}>
        <ScrollReveal delay={1}>
          <div className={styles.media}>
            {imageSrc ? (
              <Image
                src={imageSrc}
                alt="Bright minimalist digital studio workspace"
                fill
                sizes="(max-width: 1023px) 100vw, 33vw"
                className={styles.mediaContent}
              />
            ) : (
              <svg
                className={styles.mediaContent}
                viewBox="0 0 380 280"
                fill="none"
                role="img"
                aria-label="Clean studio workspace layout illustration"
              >
                <rect width="380" height="280" fill="var(--color-surface)" />
                <circle cx="320" cy="40" r="100" fill="var(--color-primary-soft)" />
                <rect x="38" y="48" width="304" height="184" rx="14" fill="var(--color-paper)" stroke="var(--color-border)" strokeWidth="1.5" />
                <rect x="64" y="76" width="110" height="12" rx="6" fill="var(--color-primary)" />
                <rect x="64" y="102" width="210" height="10" rx="5" fill="var(--color-border)" />
                <rect x="64" y="120" width="170" height="10" rx="5" fill="var(--color-border)" />
                <rect x="64" y="152" width="80" height="54" rx="8" fill="var(--color-surface)" stroke="var(--color-border)" />
                <rect x="156" y="152" width="80" height="54" rx="8" fill="var(--color-primary-soft)" />
                <rect x="248" y="152" width="70" height="54" rx="8" fill="var(--color-surface)" stroke="var(--color-border)" />
              </svg>
            )}
          </div>
        </ScrollReveal>

        <ScrollReveal delay={2} className={styles.center}>
          <h2 className={styles.heading}>Why work with Tolulopebuilds</h2>
          <ul className={styles.principles}>
            {PRINCIPLES.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.text} className={styles.principle}>
                  <span className={styles.principleIcon} aria-hidden="true">
                    <Icon size={17} strokeWidth={2} />
                  </span>
                  <p className={styles.principleText}>{item.text}</p>
                </li>
              );
            })}
          </ul>
        </ScrollReveal>

        <ScrollReveal delay={3}>
          <aside className={styles.highlight} aria-label="Studio structure">
            <div className={styles.stat}>
              <div className={styles.statValue}>4 Services</div>
              <div className={styles.statLabel}>
                Websites, automation, AI solutions, and custom apps.
              </div>
            </div>
            <div className={styles.divider} aria-hidden="true" />
            <div className={styles.stat}>
              <div className={styles.statValue}>100% Direct</div>
              <div className={styles.statLabel}>
                Founder-led scope, build, and communication from day one.
              </div>
            </div>
          </aside>
        </ScrollReveal>
      </div>
    </Section>
  );
}
