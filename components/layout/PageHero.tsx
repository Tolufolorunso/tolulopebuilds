import Link from "next/link";
import type { ReactNode } from "react";
import { FadeIn } from "@/components/motion";
import { PageContainer } from "./PageContainer";
import styles from "./PageHero.module.css";

export interface BreadcrumbItem {
  label: string;
  href: string;
}

export interface PageHeroProps {
  breadcrumb?: BreadcrumbItem[];
  currentPage?: string;
  eyebrow?: string;
  badge?: ReactNode;
  title: string;
  description?: string;
  actions?: ReactNode;
  narrow?: boolean;
}

export function PageHero({
  breadcrumb,
  currentPage,
  eyebrow,
  badge,
  title,
  description,
  actions,
  narrow = false,
}: PageHeroProps) {
  return (
    <section className={styles.hero}>
      <PageContainer narrow={narrow}>
        <FadeIn immediate y={16} duration={0.48} className={styles.inner}>
          {breadcrumb && breadcrumb.length > 0 ? (
            <nav className={styles.breadcrumb} aria-label="Breadcrumb">
              {breadcrumb.map((item) => (
                <span key={item.href} className={styles.breadcrumbGroup}>
                  <Link href={item.href} className={styles.breadcrumbLink}>
                    {item.label}
                  </Link>
                  <span className={styles.breadcrumbSep} aria-hidden="true">
                    /
                  </span>
                </span>
              ))}
              {currentPage ? (
                <span aria-current="page">{currentPage}</span>
              ) : null}
            </nav>
          ) : null}

          {eyebrow || badge ? (
            <div className={styles.metaRow}>
              {eyebrow ? <span className={styles.eyebrow}>{eyebrow}</span> : null}
              {badge}
            </div>
          ) : null}

          <h1 className={styles.title}>{title}</h1>
          {description ? (
            <p className={styles.description}>{description}</p>
          ) : null}
          {actions ? <div className={styles.actions}>{actions}</div> : null}
        </FadeIn>
      </PageContainer>
    </section>
  );
}
