import type { ReactNode } from "react";
import { PageContainer } from "./PageContainer";
import styles from "./Section.module.css";

export interface SectionProps {
  id?: string;
  tone?: "paper" | "surface";
  compact?: boolean;
  bordered?: boolean;
  narrow?: boolean;
  children: ReactNode;
  className?: string;
  containerClassName?: string;
}

export function Section({
  id,
  tone = "paper",
  compact = false,
  bordered = false,
  narrow = false,
  children,
  className,
  containerClassName,
}: SectionProps) {
  const classes = [
    styles.section,
    tone === "surface" ? styles.surface : styles.paper,
    compact ? styles.compact : "",
    bordered ? styles.bordered : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section id={id} className={classes}>
      <PageContainer narrow={narrow} className={containerClassName}>
        {children}
      </PageContainer>
    </section>
  );
}
