"use client";

import { Suspense, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { AppButton } from "@/components/ui/AppButton";
import type { NavLink } from "@/lib/config/site";
import styles from "./SiteHeader.module.css";

export interface MobileNavProps {
  open: boolean;
  onClose: () => void;
  navLinks: NavLink[];
  primaryCta: NavLink;
}

function MobileLinksStatic({
  navLinks,
  onClose,
}: {
  navLinks: NavLink[];
  onClose: () => void;
}) {
  return (
    <ul className={styles.drawerList}>
      {navLinks.map((item) => (
        <li key={item.href}>
          <Link href={item.href} onClick={onClose} className={styles.drawerLink}>
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function MobileLinksActive({
  navLinks,
  onClose,
}: {
  navLinks: NavLink[];
  onClose: () => void;
}) {
  const pathname = usePathname();

  return (
    <ul className={styles.drawerList}>
      {navLinks.map((item) => {
        const isActive =
          pathname === item.href ||
          (item.href !== "/" && pathname.startsWith(`${item.href}/`));
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onClose}
              aria-current={isActive ? "page" : undefined}
              className={`${styles.drawerLink} ${isActive ? styles.drawerLinkActive : ""}`.trim()}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function MobileNav({
  open,
  onClose,
  navLinks,
  primaryCta,
}: MobileNavProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    const frame = requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      cancelAnimationFrame(frame);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <div className={styles.drawerPortal}>
          <motion.div
            className={styles.drawerBackdrop}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.aside
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className={styles.drawerPanel}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className={styles.drawerHeader}>
              <BrandLogo compact href="/" />
              <button
                ref={closeButtonRef}
                type="button"
                className={styles.menuButton}
                onClick={onClose}
                aria-label="Close navigation menu"
              >
                <X size={20} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>

            <nav
              aria-label="Mobile primary navigation"
              className={styles.drawerNav}
            >
              <Suspense
                fallback={
                  <MobileLinksStatic navLinks={navLinks} onClose={onClose} />
                }
              >
                <MobileLinksActive navLinks={navLinks} onClose={onClose} />
              </Suspense>
            </nav>

            <div className={styles.drawerFooter}>
              <AppButton
                variant="primary"
                pill
                href={primaryCta.href}
                showArrow
                fullWidth
                onClick={onClose}
              >
                {primaryCta.label}
              </AppButton>
            </div>
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
