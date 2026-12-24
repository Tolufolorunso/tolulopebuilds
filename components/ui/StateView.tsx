"use client";

import CircularProgress from "@mui/material/CircularProgress";
import { AlertCircle, CheckCircle2, Inbox } from "lucide-react";
import type { ReactNode } from "react";
import styles from "./StateView.module.css";

export type StateViewVariant = "loading" | "empty" | "error" | "success";

export interface StateViewProps {
  variant: StateViewVariant;
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
}

export function StateView({
  variant,
  title,
  description,
  action,
  icon,
  className,
}: StateViewProps) {
  const role = variant === "error" ? "alert" : "status";
  const iconClass = [
    styles.iconWrap,
    variant === "success" ? styles.iconSuccess : "",
    variant === "error" ? styles.iconError : "",
  ]
    .filter(Boolean)
    .join(" ");

  const defaultIcon = (() => {
    if (icon) return icon;
    if (variant === "loading") {
      return <CircularProgress size={22} color="inherit" aria-hidden="true" />;
    }
    if (variant === "success") {
      return <CheckCircle2 size={24} strokeWidth={1.8} aria-hidden="true" />;
    }
    if (variant === "error") {
      return <AlertCircle size={24} strokeWidth={1.8} aria-hidden="true" />;
    }
    return <Inbox size={24} strokeWidth={1.8} aria-hidden="true" />;
  })();

  return (
    <div className={`${styles.state} ${className ?? ""}`.trim()} role={role} aria-live={variant === "error" ? "assertive" : "polite"}>
      <div className={iconClass}>{defaultIcon}</div>
      <h3 className={styles.title}>{title}</h3>
      {description ? <p className={styles.description}>{description}</p> : null}
      {action ? <div className={styles.action}>{action}</div> : null}
    </div>
  );
}
