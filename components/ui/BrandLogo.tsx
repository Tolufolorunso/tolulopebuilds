import Link from "next/link";
import styles from "./BrandLogo.module.css";

export interface BrandLogoProps {
  /** Destination route when rendered as a link; omit or pass null for static rendering. */
  href?: string | null;
  inverted?: boolean;
  compact?: boolean;
  showWordmark?: boolean;
  className?: string;
}

export function BrandLogo({
  href = "/",
  inverted = false,
  compact = false,
  showWordmark = true,
  className,
}: BrandLogoProps) {
  const size = compact ? 28 : 34;
  const markFill = inverted ? "var(--color-paper)" : "var(--color-primary)";
  const accentFill = inverted ? "var(--color-primary-soft)" : "var(--color-primary-light)";

  const content = (
    <>
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={styles.mark}
      >
        {/* Geometric folded "T" mark matching design-system.png v1.0 */}
        <path
          d="M7 9.5L26.5 6C28.4 5.66 30.1 7.12 30.1 9.05V12.8L10.6 16.3C8.7 16.64 7 15.18 7 13.25V9.5Z"
          fill={markFill}
        />
        <path
          d="M30.1 9.05L34.6 12.9C35.7 13.84 35.7 15.55 34.58 16.47L26.5 23.1V13.45L30.1 9.05Z"
          fill={accentFill}
        />
        <path
          d="M17.5 14.95L26.5 13.3V31.5C26.5 33.4 24.7 34.76 22.9 34.25L18.9 33.1C18.07 32.86 17.5 32.1 17.5 31.24V14.95Z"
          fill={markFill}
        />
      </svg>
      {showWordmark ? (
        <span
          className={`${styles.wordmark} ${compact ? styles.wordmarkCompact : ""}`}
        >
          Tolulopebuilds
        </span>
      ) : null}
    </>
  );

  const classes = `${styles.logo} ${inverted ? styles.logoInverted : ""} ${className ?? ""}`.trim();

  if (!href) {
    return (
      <span className={classes} aria-label="Tolulopebuilds">
        {content}
      </span>
    );
  }

  return (
    <Link href={href} className={classes} aria-label="Tolulopebuilds home">
      {content}
    </Link>
  );
}
