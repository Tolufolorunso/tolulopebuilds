import type { ReactNode } from "react";
import styles from "./StatusBadge.module.css";

export type StatusBadgeTone =
  | "primary"
  | "neutral"
  | "client"
  | "concept"
  | "internal"
  | "success"
  | "warning"
  | "danger";

export interface StatusBadgeProps {
  tone?: StatusBadgeTone;
  label: string;
  icon?: ReactNode;
  className?: string;
}

export function StatusBadge({
  tone = "primary",
  label,
  icon,
  className,
}: StatusBadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[tone]} ${className ?? ""}`.trim()}>
      {icon ? (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <span>{label}</span>
    </span>
  );
}
