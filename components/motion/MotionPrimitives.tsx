"use client";

import { motion, type HTMLMotionProps } from "motion/react";
import type { ReactNode } from "react";

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

export interface FadeInProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  x?: number;
  scale?: number;
  duration?: number;
  className?: string;
  once?: boolean;
  /** Render animation immediately on mount instead of waiting for viewport scroll. */
  immediate?: boolean;
}

export function FadeIn({
  children,
  delay = 0,
  y = 20,
  x = 0,
  scale = 1,
  duration = 0.55,
  className,
  once = true,
  immediate = false,
}: FadeInProps) {
  const initial = { opacity: 0, y, x, scale };
  const target = { opacity: 1, y: 0, x: 0, scale: 1 };

  if (immediate) {
    return (
      <motion.div
        initial={initial}
        animate={target}
        transition={{ duration, delay, ease: EASE_OUT_EXPO }}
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
      viewport={{ once, amount: 0.14 }}
      transition={{ duration, delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export interface StaggerGroupProps {
  children: ReactNode;
  staggerDelay?: number;
  delayChildren?: number;
  className?: string;
  immediate?: boolean;
}

export function StaggerGroup({
  children,
  staggerDelay = 0.08,
  delayChildren = 0.04,
  className,
  immediate = false,
}: StaggerGroupProps) {
  const variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: staggerDelay,
        delayChildren,
      },
    },
  };

  if (immediate) {
    return (
      <motion.div
        variants={variants}
        initial="hidden"
        animate="visible"
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export interface StaggerItemProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
  y?: number;
}

export function StaggerItem({
  children,
  y = 18,
  className,
  ...rest
}: StaggerItemProps) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.5, ease: EASE_OUT_EXPO },
        },
      }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export interface HoverLiftProps {
  children: ReactNode;
  y?: number;
  className?: string;
}

export function HoverLift({ children, y = -4, className }: HoverLiftProps) {
  return (
    <motion.div
      whileHover={{ y }}
      transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
      className={className}
      style={{ height: "100%" }}
    >
      {children}
    </motion.div>
  );
}
