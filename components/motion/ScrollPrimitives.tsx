"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useRef, type ReactNode } from "react";
import styles from "./ScrollPrimitives.module.css";

const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const;

export function ScrollProgressBar() {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  if (shouldReduceMotion) {
    return null;
  }

  return (
    <div className={styles.progressTrack} aria-hidden="true">
      <motion.div className={styles.progressBar} style={{ scaleX }} />
    </div>
  );
}

export interface ParallaxLayerProps {
  children?: ReactNode;
  offset?: number;
  scaleRange?: readonly [number, number];
  className?: string;
  ariaHidden?: boolean;
}

export function ParallaxLayer({
  children,
  offset = 22,
  scaleRange,
  className,
  ariaHidden,
}: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const rawY = useTransform(scrollYProgress, [0, 1], [-offset, offset]);
  const y = useSpring(rawY, { stiffness: 140, damping: 26, mass: 0.35 });

  const startScale = scaleRange ? scaleRange[0] : 1;
  const endScale = scaleRange ? scaleRange[1] : 1;
  const rawScale = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [startScale, 1, endScale]
  );
  const scale = useSpring(rawScale, {
    stiffness: 140,
    damping: 26,
    mass: 0.35,
  });

  if (shouldReduceMotion) {
    return (
      <div
        ref={ref}
        className={className}
        aria-hidden={ariaHidden ? "true" : undefined}
      >
        {children}
      </div>
    );
  }

  return (
    <motion.div
      ref={ref}
      style={scaleRange ? { y, scale } : { y }}
      className={className}
      aria-hidden={ariaHidden ? "true" : undefined}
    >
      {children}
    </motion.div>
  );
}

export type EditorialRevealDirection = "up" | "left" | "right" | "scale";

export interface EditorialRevealProps {
  children: ReactNode;
  direction?: EditorialRevealDirection;
  delay?: number;
  duration?: number;
  distance?: number;
  amount?: number;
  immediate?: boolean;
  className?: string;
}

function buildRevealInitial(
  direction: EditorialRevealDirection,
  distance: number
) {
  switch (direction) {
    case "left":
      return { opacity: 0, x: -distance, y: 8, scale: 1 };
    case "right":
      return { opacity: 0, x: distance, y: 8, scale: 1 };
    case "scale":
      return { opacity: 0, x: 0, y: 14, scale: 0.96 };
    case "up":
    default:
      return { opacity: 0, x: 0, y: distance, scale: 0.988 };
  }
}

export function EditorialReveal({
  children,
  direction = "up",
  delay = 0,
  duration = 0.68,
  distance = 24,
  amount = 0.16,
  immediate = false,
  className,
}: EditorialRevealProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const initial = buildRevealInitial(direction, distance);
  const target = { opacity: 1, x: 0, y: 0, scale: 1 };

  if (immediate) {
    return (
      <motion.div
        initial={initial}
        animate={target}
        transition={{ duration, delay, ease: EDITORIAL_EASE }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={initial}
      whileInView={target}
      viewport={{ once: true, amount }}
      transition={{ duration, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export interface ScrollScaleSectionProps {
  children: ReactNode;
  className?: string;
}

export function ScrollScaleSection({
  children,
  className,
}: ScrollScaleSectionProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 92%", "start 42%"],
  });

  // Floor opacity stays legible so essential CTA copy is never hidden near page end.
  const rawScale = useTransform(scrollYProgress, [0, 1], [0.97, 1]);
  const rawY = useTransform(scrollYProgress, [0, 1], [20, 0]);
  const rawOpacity = useTransform(scrollYProgress, [0, 0.5, 1], [0.78, 0.94, 1]);

  const scale = useSpring(rawScale, { stiffness: 160, damping: 28, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 160, damping: 28, mass: 0.4 });

  if (shouldReduceMotion) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      ref={ref}
      style={{ scale, y, opacity: rawOpacity }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
