"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import { useRef } from "react";
import { Section, SectionHeader } from "@/components/layout";
import { EditorialReveal } from "@/components/motion";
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
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start 82%", "end 52%"],
  });
  const progress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <Section id="process" tone="paper">
      <EditorialReveal direction="up" distance={20}>
        <SectionHeader
          title="How We Work"
          description="A straightforward four-step process from first conversation to handover."
        />
      </EditorialReveal>

      <div ref={trackRef} className={styles.track}>
        <div className={styles.mobileLine} aria-hidden="true">
          <motion.div
            className={styles.mobileLineFill}
            style={{ scaleY: shouldReduceMotion ? 1 : progress }}
          />
        </div>

        <div className={styles.line} aria-hidden="true">
          <motion.div
            className={styles.lineFill}
            style={{ scaleX: shouldReduceMotion ? 1 : progress }}
          />
        </div>

        {STEPS.map((step, index) => (
          <EditorialReveal
            key={step.number}
            direction="up"
            distance={18}
            delay={index * 0.08}
          >
            <article className={styles.step}>
              <span className={styles.badge} aria-hidden="true">
                {step.number}
              </span>
              <div>
                <h3 className={styles.title}>{step.title}</h3>
                <p className={styles.description}>{step.description}</p>
              </div>
            </article>
          </EditorialReveal>
        ))}
      </div>
    </Section>
  );
}
