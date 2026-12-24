"use client";

import Button, { type ButtonProps } from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import CircularProgress from "@mui/material/CircularProgress";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

export type AppButtonVariant = "primary" | "secondary" | "text" | "icon";

export interface AppButtonProps {
  variant?: AppButtonVariant;
  href?: string;
  children?: ReactNode;
  showArrow?: boolean;
  fullWidth?: boolean;
  disabled?: boolean;
  loading?: boolean;
  type?: "button" | "submit" | "reset";
  onClick?: () => void;
  ariaLabel?: string;
  className?: string;
  size?: "small" | "medium" | "large";
  rel?: string;
  target?: string;
  sx?: ButtonProps["sx"];
}

export function AppButton({
  variant = "primary",
  href,
  children,
  showArrow = false,
  fullWidth = false,
  disabled = false,
  loading = false,
  type = "button",
  onClick,
  ariaLabel,
  className,
  size = "medium",
  rel,
  target,
  sx,
}: AppButtonProps) {
  const isDisabled = disabled || loading;

  if (variant === "icon") {
    const iconSx = {
      width: 44,
      height: 44,
      backgroundColor: "var(--color-primary)",
      color: "var(--color-paper)",
      borderRadius: "var(--radius-pill)",
      transition: "background-color var(--transition-fast), transform var(--transition-fast)",
      "&:hover": {
        backgroundColor: "var(--color-primary-hover)",
        transform: "translateX(1px)",
      },
      "&.Mui-disabled": {
        backgroundColor: "var(--color-border)",
        color: "var(--color-muted)",
      },
      ...sx,
    };

    const iconNode = loading ? (
      <CircularProgress size={18} color="inherit" aria-hidden="true" />
    ) : (
      children ?? <ArrowRight size={18} strokeWidth={2} aria-hidden="true" />
    );

    if (href && !isDisabled) {
      return (
        <IconButton
          component={Link}
          href={href}
          onClick={onClick}
          aria-label={ariaLabel}
          className={className}
          rel={rel}
          target={target}
          sx={iconSx}
        >
          {iconNode}
        </IconButton>
      );
    }

    return (
      <IconButton
        type={type}
        onClick={onClick}
        disabled={isDisabled}
        aria-label={ariaLabel}
        className={className}
        sx={iconSx}
      >
        {iconNode}
      </IconButton>
    );
  }

  const muiVariant: ButtonProps["variant"] =
    variant === "primary" ? "contained" : variant === "secondary" ? "outlined" : "text";

  const endIcon = loading ? (
    <CircularProgress size={16} color="inherit" aria-hidden="true" />
  ) : showArrow ? (
    <ArrowRight size={17} strokeWidth={2} aria-hidden="true" />
  ) : undefined;

  const baseSx: ButtonProps["sx"] = {
    minHeight: 44,
    paddingInline: variant === "text" ? "8px" : "22px",
    paddingBlock: "10px",
    borderRadius: "var(--radius-sm)",
    fontSize: "0.9375rem",
    fontWeight: 600,
    lineHeight: 1.2,
    whiteSpace: "nowrap",
    transition: "background-color var(--transition-fast), border-color var(--transition-fast), color var(--transition-fast)",
    ...(variant === "primary" && {
      backgroundColor: "var(--color-primary)",
      color: "var(--color-paper)",
      "&:hover": {
        backgroundColor: "var(--color-primary-hover)",
      },
      "&.Mui-disabled": {
        backgroundColor: "var(--color-border)",
        color: "var(--color-muted)",
      },
    }),
    ...(variant === "secondary" && {
      borderColor: "var(--color-primary)",
      borderWidth: "1.5px",
      color: "var(--color-primary)",
      backgroundColor: "var(--color-paper)",
      "&:hover": {
        borderColor: "var(--color-primary-hover)",
        backgroundColor: "var(--color-primary-soft)",
        borderWidth: "1.5px",
      },
    }),
    ...(variant === "text" && {
      color: "var(--color-primary)",
      "&:hover": {
        backgroundColor: "var(--color-primary-soft)",
      },
    }),
    ...sx,
  };

  if (href && !isDisabled) {
    return (
      <Button
        component={Link}
        href={href}
        onClick={onClick}
        variant={muiVariant}
        size={size}
        fullWidth={fullWidth}
        endIcon={endIcon}
        aria-label={ariaLabel}
        className={className}
        rel={rel}
        target={target}
        sx={baseSx}
      >
        {children}
      </Button>
    );
  }

  return (
    <Button
      type={type}
      variant={muiVariant}
      size={size}
      fullWidth={fullWidth}
      disabled={isDisabled}
      endIcon={endIcon}
      onClick={onClick}
      aria-label={ariaLabel}
      aria-busy={loading || undefined}
      className={className}
      sx={baseSx}
    >
      {children}
    </Button>
  );
}
