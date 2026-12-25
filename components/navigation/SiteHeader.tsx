"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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

function DesktopNavLinksStatic({ navLinks }: { navLinks: NavLink[] }) {
  return (
    <ul className={styles.navList}>
      {navLinks.map((item) => (
        <li key={item.href}>
          <Link href={item.href} className={styles.navLink}>
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function DesktopNavLinksActive({ navLinks }: { navLinks: NavLink[] }) {
  const pathname = usePathname();

  return (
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
  );
}

export function SiteHeader({ navLinks, primaryCta }: SiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const sync = () => setScrolled(window.scrollY > 12);
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, []);

  function handleCloseMobile() {
    setMobileOpen(false);
    requestAnimationFrame(() => {
      triggerRef.current?.focus();
    });
  }

  return (
    <>
      <header
        className={`${styles.header} ${scrolled ? styles.headerScrolled : ""}`.trim()}
      >
        <PageContainer>
          <div className={styles.inner}>
            <BrandLogo href="/" />

            <nav aria-label="Primary navigation" className={styles.desktopNav}>
              <Suspense fallback={<DesktopNavLinksStatic navLinks={navLinks} />}>
                <DesktopNavLinksActive navLinks={navLinks} />
              </Suspense>
            </nav>

            <div className={styles.desktopActions}>
              <AppButton variant="primary" pill href={primaryCta.href} showArrow>
                {primaryCta.label}
              </AppButton>
            </div>

            <div className={styles.mobileMenuTrigger}>
              <button
                ref={triggerRef}
                type="button"
                className={styles.menuButton}
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={mobileOpen}
                aria-controls="mobile-navigation-drawer"
                aria-haspopup="dialog"
              >
                <Menu size={22} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </div>
        </PageContainer>
      </header>

      <MobileNav
        open={mobileOpen}
        onClose={handleCloseMobile}
        navLinks={navLinks}
        primaryCta={primaryCta}
      />
    </>
  );
}
