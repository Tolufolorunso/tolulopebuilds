import Image from "next/image";
import { Clock, FileCheck2, ShieldCheck, Target, UserCheck } from "lucide-react";
import { Section } from "@/components/layout";
import { EditorialReveal, ParallaxLayer } from "@/components/motion";
import styles from "./WhyUsSection.module.css";

export interface WhyUsSectionProps {
  imageSrc?: string;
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

export function WhyUsSection({
  imageSrc = "/images/studio-workspace.jpg",
}: WhyUsSectionProps) {
  return (
    <Section id="why-us" tone="surface" bordered>
      <div className={styles.grid}>
        <EditorialReveal direction="left" distance={22}>
          <ParallaxLayer offset={14} className={styles.media}>
            <Image
              src={imageSrc}
              alt="Bright minimalist Tolulopebuilds digital engineering workspace"
              fill
              sizes="(max-width: 1023px) 100vw, 33vw"
              className={styles.mediaContent}
            />
          </ParallaxLayer>
        </EditorialReveal>

        <EditorialReveal
          direction="up"
          distance={20}
          delay={0.08}
          className={styles.center}
        >
          <h2 className={styles.heading}>Why work with Tolulopebuilds</h2>
          <ul className={styles.principles}>
            {PRINCIPLES.map((item, index) => {
              const Icon = item.icon;
              return (
                <li key={item.text}>
                  <EditorialReveal
                    direction="up"
                    distance={12}
                    duration={0.52}
                    delay={0.1 + index * 0.055}
                    className={styles.principle}
                  >
                    <span className={styles.principleIcon} aria-hidden="true">
                      <Icon size={17} strokeWidth={2} />
                    </span>
                    <p className={styles.principleText}>{item.text}</p>
                  </EditorialReveal>
                </li>
              );
            })}
          </ul>
        </EditorialReveal>

        <EditorialReveal direction="right" distance={22} delay={0.15}>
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
        </EditorialReveal>
      </div>
    </Section>
  );
}
