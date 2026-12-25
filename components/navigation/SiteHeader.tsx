"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import IconButton from "@mui/material/IconButton";
import { Menu } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { AppButton } from "@/components/ui/AppButton";
import { PageContainer } from "@/components/layout/PageContainer";
import type { NavLink } from "@/lib/config/site";
import { MobileNav } from "./MobileNav";
import styles from "./SiteHeader.module.css";

export interface SiteHeaderProps {
  navLinks: NavLink[];
  primaryCta: NavLink;
}

function SiteHeaderFallback({ navLinks, primaryCta }: SiteHeaderProps) {
  return (
    <header className={styles.header}>
      <PageContainer>
        <div className={styles.inner}>
          <BrandLogo href="/" />
          <nav aria-label="Primary navigation" className={styles.desktopNav}>
            <ul className={styles.navList}>
              {navLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={styles.navLink}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className={styles.desktopActions}>
            <AppButton variant="primary" pill href={primaryCta.href} showArrow>
              {primaryCta.label}
            </AppButton>
          </div>
          <div className={styles.mobileMenuTrigger}>
            <IconButton
              aria-label="Open menu"
              sx={{
                width: 44,
                height: 44,
                color: "var(--color-ink)",
                border: "1px solid var(--color-border)",
                borderRadius: "var(--radius-sm)",
              }}
            >
              <Menu size={22} strokeWidth={2} aria-hidden="true" />
            </IconButton>
          </div>
        </div>
      </PageContainer>
    </header>
  );
}

function SiteHeaderInner({ navLinks, primaryCta }: SiteHeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const sync = () => setScrolled(window.scrollY > 12);
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, []);

  return (
    <header className={`${styles.header} ${scrolled ? styles.headerScrolled : ""}`.trim()}>
      <PageContainer>
        <div className={styles.inner}>
          <BrandLogo href="/" />

          <nav aria-label="Primary navigation" className={styles.desktopNav}>
            <ul className={styles.navList}>
              {navLinks.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/" && pathname.startsWith(`${item.href}/`));
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      className={`${styles.navLink} ${isActive ? styles.navLinkActive : ""}`.trim()}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className={styles.desktopActions}>
            <AppButton variant="primary" pill href={primaryCta.href} showArrow>
              {primaryCta.label}
            </AppButton>
          </div>

          <div className={styles.mobileMenuTrigger}>
            <IconButton
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              aria-haspopup="dialog"
              sx={{
                width: 44,
                height: 44,
                color: "var(--color-ink)",
                border: "1px solid var(--color-border)",
                borderRadius: "var(--radius-sm)",
                "&:hover": {
                  backgroundColor: "var(--color-surface)",
                },
              }}
            >
              <Menu size={22} strokeWidth={2} aria-hidden="true" />
            </IconButton>
          </div>
        </div>
      </PageContainer>

      <MobileNav
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        navLinks={navLinks}
        primaryCta={primaryCta}
      />
    </header>
  );
}

export function SiteHeader(props: SiteHeaderProps) {
  return (
    <Suspense fallback={<SiteHeaderFallback {...props} />}>
      <SiteHeaderInner {...props} />
    </Suspense>
  );
}
