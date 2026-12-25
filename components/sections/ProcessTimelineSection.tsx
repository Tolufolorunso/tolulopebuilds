"use client";

import { useEffect, useRef, useState } from "react";
import { Section, SectionHeader } from "@/components/layout";
import styles from "./ProcessTimelineSection.module.css";

const STEPS = [
  {
    number: "01",
    title: "Discover",
    description: "Understand the business, users, and problem.",
  },
  {
    number: "02",
    title: "Plan",
    description: "Agree on scope, deliverables, timeline, and cost.",
  },
  {
    number: "03",
    title: "Build",
    description: "Design, develop, test, and review.",
  },
  {
    number: "04",
    title: "Launch & Support",
    description: "Deploy, hand over, and discuss ongoing support.",
  },
];

export function ProcessTimelineSection() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(
    () => typeof window !== "undefined" && !("IntersectionObserver" in window)
  );

  useEffect(() => {
    const node = trackRef.current;
    if (!node || visible) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <Section id="process" tone="paper">
      <SectionHeader
        title="How We Work"
        description="A straightforward four-step process from first conversation to handover."
      />
      <div
        ref={trackRef}
        className={`${styles.track} ${visible ? styles.trackVisible : ""}`.trim()}
      >
        <div className={styles.line} aria-hidden="true">
          <div className={styles.lineFill} />
        </div>
        {STEPS.map((step) => (
          <article key={step.number} className={styles.step}>
            <span className={styles.badge} aria-hidden="true">
              {step.number}
            </span>
            <div>
              <h3 className={styles.title}>{step.title}</h3>
              <p className={styles.description}>{step.description}</p>
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}
