import type { ReactNode } from "react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import styles from "./SectionHeader.module.css";

export interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  as?: "h1" | "h2" | "h3";
  align?: "left" | "center";
  action?: ReactNode;
  className?: string;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  as = "h2",
  align = "left",
  action,
  className,
}: SectionHeaderProps) {
  const Heading = as;
  const isCentered = align === "center";
  const classes = [
    styles.header,
    isCentered ? styles.centered : "",
    action && !isCentered ? styles.split : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes}>
      <div className={styles.copy}>
        {eyebrow ? <StatusBadge tone="primary" label={eyebrow} /> : null}
        <Heading className={`${styles.heading} ${styles[as]}`}>{title}</Heading>
        {description ? <p className={styles.description}>{description}</p> : null}
      </div>
      {action ? <div className={styles.action}>{action}</div> : null}
    </div>
  );
}
