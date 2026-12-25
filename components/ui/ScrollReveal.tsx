"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

export interface ScrollRevealProps {
  children: ReactNode;
  delay?: 0 | 1 | 2 | 3 | 4;
  className?: string;
}

const DELAY_SECONDS = {
  0: 0,
  1: 0.06,
  2: 0.12,
  3: 0.18,
  4: 0.24,
} as const;

export function ScrollReveal({
  children,
  delay = 0,
  className,
}: ScrollRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.55,
        delay: DELAY_SECONDS[delay],
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
