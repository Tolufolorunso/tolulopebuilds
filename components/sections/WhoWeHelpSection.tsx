import Image from "next/image";
import { Section, SectionHeader } from "@/components/layout";
import { AppButton, ScrollReveal } from "@/components/ui";
import styles from "./WhoWeHelpSection.module.css";

interface AudienceItem {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  imageAlt: string;
  imageSrc?: string | null;
}

export interface WhoWeHelpSectionProps {
  /** Optional map of audience id -> public image path once approved photos exist in /public/images/. */
  images?: Partial<Record<"businesses" | "schools" | "ngos" | "startups", string>>;
}

const AUDIENCES: AudienceItem[] = [
  {
    id: "businesses",
    title: "Businesses",
    subtitle: "Grow your business online",
    href: "/solutions#businesses",
    imageAlt: "Business team collaborating around a laptop in a bright office",
  },
  {
    id: "schools",
    title: "Schools & Education",
    subtitle: "Modernise your school",
    href: "/solutions#schools",
    imageAlt: "Modern private school digital learning space",
  },
  {
    id: "ngos",
    title: "NGOs & Foundations",
    subtitle: "Strengthen your mission",
    href: "/solutions#ngos",
    imageAlt: "NGO coordinators collaborating on programme workflows",
  },
  {
    id: "startups",
    title: "Startups & Founders",
    subtitle: "Build and launch faster",
    href: "/solutions#startups",
    imageAlt: "Startup founder working on a new digital product",
  },
];

function AudienceArtwork({ id }: { id: string }) {
  if (id === "businesses") {
    return (
      <svg className={styles.mediaContent} viewBox="0 0 320 200" fill="none" aria-hidden="true">
        <rect width="320" height="200" fill="var(--color-surface)" />
        <circle cx="268" cy="40" r="64" fill="var(--color-primary-soft)" />
        <rect x="32" y="42" width="168" height="114" rx="10" fill="var(--color-paper)" stroke="var(--color-border)" strokeWidth="1.5" />
        <rect x="48" y="60" width="60" height="8" rx="4" fill="var(--color-primary)" />
        <rect x="48" y="78" width="136" height="8" rx="4" fill="var(--color-border)" />
        <rect x="48" y="96" width="112" height="8" rx="4" fill="var(--color-border)" />
        <rect x="48" y="118" width="70" height="22" rx="11" fill="var(--color-primary-soft)" />
        <rect x="174" y="72" width="114" height="90" rx="10" fill="var(--color-paper)" stroke="var(--color-border)" strokeWidth="1.5" />
        <rect x="190" y="122" width="16" height="24" rx="3" fill="var(--color-primary-soft)" />
        <rect x="214" y="106" width="16" height="40" rx="3" fill="var(--color-primary)" opacity="0.5" />
        <rect x="238" y="92" width="16" height="54" rx="3" fill="var(--color-primary)" />
        <rect x="262" y="112" width="16" height="34" rx="3" fill="var(--color-primary-light)" />
      </svg>
    );
  }
  if (id === "schools") {
    return (
      <svg className={styles.mediaContent} viewBox="0 0 320 200" fill="none" aria-hidden="true">
        <rect width="320" height="200" fill="var(--color-surface)" />
        <circle cx="52" cy="160" r="68" fill="var(--color-primary-soft)" />
        <rect x="44" y="40" width="232" height="122" rx="10" fill="var(--color-paper)" stroke="var(--color-border)" strokeWidth="1.5" />
        <path d="M160 66L98 94l62 28 62-28-62-28Z" fill="var(--color-primary-soft)" stroke="var(--color-primary)" strokeWidth="2" strokeLinejoin="round" />
        <path d="M124 106v26c0 10 16 18 36 18s36-8 36-18v-26" stroke="var(--color-primary)" strokeWidth="2" fill="none" />
        <rect x="64" y="138" width="52" height="8" rx="4" fill="var(--color-border)" />
        <rect x="204" y="138" width="52" height="8" rx="4" fill="var(--color-border)" />
      </svg>
    );
  }
  if (id === "ngos") {
    return (
      <svg className={styles.mediaContent} viewBox="0 0 320 200" fill="none" aria-hidden="true">
        <rect width="320" height="200" fill="var(--color-surface)" />
        <circle cx="248" cy="150" r="68" fill="var(--color-primary-soft)" />
        <rect x="44" y="38" width="232" height="124" rx="10" fill="var(--color-paper)" stroke="var(--color-border)" strokeWidth="1.5" />
        <circle cx="118" cy="90" r="20" fill="var(--color-primary-soft)" stroke="var(--color-primary)" strokeWidth="1.8" />
        <circle cx="160" cy="78" r="22" fill="var(--color-primary)" opacity="0.2" />
        <circle cx="202" cy="90" r="20" fill="var(--color-primary-soft)" stroke="var(--color-primary)" strokeWidth="1.8" />
        <rect x="86" y="122" width="148" height="10" rx="5" fill="var(--color-border)" />
        <rect x="112" y="138" width="96" height="8" rx="4" fill="var(--color-primary)" opacity="0.5" />
      </svg>
    );
  }
  return (
    <svg className={styles.mediaContent} viewBox="0 0 320 200" fill="none" aria-hidden="true">
      <rect width="320" height="200" fill="var(--color-surface)" />
      <circle cx="160" cy="40" r="76" fill="var(--color-primary-soft)" />
      <rect x="44" y="42" width="232" height="118" rx="10" fill="var(--color-paper)" stroke="var(--color-border)" strokeWidth="1.5" />
      <path d="M84 134 L132 98 L174 114 L236 68" stroke="var(--color-primary)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="84" cy="134" r="5" fill="var(--color-primary-light)" />
      <circle cx="132" cy="98" r="5" fill="var(--color-primary)" />
      <circle cx="174" cy="114" r="5" fill="var(--color-primary-light)" />
      <circle cx="236" cy="68" r="7" fill="var(--color-primary)" />
      <rect x="64" y="58" width="70" height="8" rx="4" fill="var(--color-border)" />
    </svg>
  );
}

export function WhoWeHelpSection({ images }: WhoWeHelpSectionProps) {
  return (
    <Section id="solutions" tone="surface" bordered>
      <ScrollReveal>
        <SectionHeader
          align="center"
          title="Who We Help"
          description="Tailored digital solutions across businesses and organisations."
        />
      </ScrollReveal>

      <div className={styles.grid}>
        {AUDIENCES.map((item, index) => {
          const src = images?.[item.id as keyof NonNullable<WhoWeHelpSectionProps["images"]>];
          const delay = Math.min(index + 1, 4) as 1 | 2 | 3 | 4;

          return (
            <ScrollReveal key={item.id} delay={delay}>
              <article className={styles.card}>
                <div className={styles.media}>
                  {src ? (
                    <Image
                      src={src}
                      alt={item.imageAlt}
                      fill
                      sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
                      className={styles.mediaContent}
                    />
                  ) : (
                    <AudienceArtwork id={item.id} />
                  )}
                </div>
                <div className={styles.body}>
                  <div className={styles.copy}>
                    <h3 className={styles.title}>{item.title}</h3>
                    <p className={styles.subtitle}>{item.subtitle}</p>
                  </div>
                  <AppButton
                    variant="icon"
                    href={item.href}
                    ariaLabel={`Explore solutions for ${item.title}`}
                    sx={{ width: 44, height: 44 }}
                  />
                </div>
              </article>
            </ScrollReveal>
          );
        })}
      </div>
    </Section>
  );
}
