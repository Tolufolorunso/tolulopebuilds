import type { ReactNode } from "react";
import styles from "./SurfaceCard.module.css";

export interface SurfaceCardProps {
  tone?: "paper" | "surface";
  interactive?: boolean;
  icon?: ReactNode;
  preview?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function SurfaceCard({
  tone = "paper",
  interactive = false,
  icon,
  preview,
  footer,
  children,
  className,
}: SurfaceCardProps) {
  const classes = [
    styles.card,
    tone === "surface" ? styles.cardSurface : "",
    interactive ? styles.cardInteractive : "",
    preview ? styles.cardWithPreview : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes}>
      <div className={styles.body}>
        {icon ? (
          <div className={styles.iconBadge} aria-hidden="true">
            {icon}
          </div>
        ) : null}
        {children}
        {footer ? <div className={styles.footer}>{footer}</div> : null}
      </div>
      {preview ? <div className={styles.preview}>{preview}</div> : null}
    </div>
  );
}
