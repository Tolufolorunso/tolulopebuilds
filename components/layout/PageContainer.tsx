import type { ReactNode } from "react";
import styles from "./PageContainer.module.css";

export interface PageContainerProps {
  children: ReactNode;
  narrow?: boolean;
  className?: string;
}

export function PageContainer({
  children,
  narrow = false,
  className,
}: PageContainerProps) {
  const classes = [styles.container, narrow ? styles.narrow : "", className ?? ""]
    .filter(Boolean)
    .join(" ");

  return <div className={classes}>{children}</div>;
}
