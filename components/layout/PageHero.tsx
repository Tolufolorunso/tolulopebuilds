import Link from "next/link";
import type { ReactNode } from "react";
import { StaggerGroup, StaggerItem } from "@/components/motion";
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
  animate?: boolean;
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
  animate = true,
}: PageHeroProps) {
  const breadcrumbNode =
    breadcrumb && breadcrumb.length > 0 ? (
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
        {currentPage ? <span aria-current="page">{currentPage}</span> : null}
      </nav>
    ) : null;

  const metaNode =
    eyebrow || badge ? (
      <div className={styles.metaRow}>
        {eyebrow ? <span className={styles.eyebrow}>{eyebrow}</span> : null}
        {badge}
      </div>
    ) : null;

  const titleNode = <h1 className={styles.title}>{title}</h1>;
  const descNode = description ? (
    <p className={styles.description}>{description}</p>
  ) : null;
  const actionsNode = actions ? (
    <div className={styles.actions}>{actions}</div>
  ) : null;

  if (!animate) {
    return (
      <section className={styles.hero}>
        <PageContainer narrow={narrow}>
          <div className={styles.inner}>
            {breadcrumbNode}
            {metaNode}
            {titleNode}
            {descNode}
            {actionsNode}
          </div>
        </PageContainer>
      </section>
    );
  }

  return (
    <section className={styles.hero}>
      <PageContainer narrow={narrow}>
        <StaggerGroup immediate staggerDelay={0.07} className={styles.inner}>
          {breadcrumbNode ? <StaggerItem y={10}>{breadcrumbNode}</StaggerItem> : null}
          {metaNode ? <StaggerItem y={12}>{metaNode}</StaggerItem> : null}
          <StaggerItem y={16}>{titleNode}</StaggerItem>
          {descNode ? <StaggerItem y={14}>{descNode}</StaggerItem> : null}
          {actionsNode ? <StaggerItem y={14}>{actionsNode}</StaggerItem> : null}
        </StaggerGroup>
      </PageContainer>
    </section>
  );
}
