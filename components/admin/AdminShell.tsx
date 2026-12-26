"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ExternalLink,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui";
import styles from "./AdminShell.module.css";

export interface AdminShellProps {
  admin: {
    email: string;
    displayName: string | null;
    role: string;
  };
  children: ReactNode;
}

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox, exact: false },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban, exact: false },
] as const;

export function AdminShell({ admin, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const wasDrawerOpenRef = useRef(false);

  useEffect(() => {
    if (!drawerOpen) {
      if (wasDrawerOpenRef.current) {
        wasDrawerOpenRef.current = false;
        menuButtonRef.current?.focus();
      }
      return;
    }

    wasDrawerOpenRef.current = true;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    const frame = requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKeyDown);
      cancelAnimationFrame(frame);
    };
  }, [drawerOpen]);

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  }

  function renderNav(onNavigate?: () => void) {
    return (
      <nav aria-label="Admin navigation">
        <ul className={styles.navList}>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={isActive ? "page" : undefined}
                  className={`${styles.navLink} ${isActive ? styles.navLinkActive : ""}`.trim()}
                >
                  <Icon size={18} strokeWidth={2} aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
          <li>
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              onClick={onNavigate}
              className={styles.navLink}
            >
              <ExternalLink size={18} strokeWidth={2} aria-hidden="true" />
              <span>View Public Site</span>
            </Link>
          </li>
        </ul>
      </nav>
    );
  }

  function renderFooter() {
    return (
      <div className={styles.sidebarFooter}>
        <div className={styles.accountMeta}>
          <p className={styles.accountName}>
            {admin.displayName || "Studio Owner"}
          </p>
          <p className={styles.accountEmail}>{admin.email}</p>
        </div>
        <button
          type="button"
          className={styles.signOutBtn}
          onClick={handleSignOut}
          disabled={signingOut}
        >
          <LogOut size={16} strokeWidth={2} aria-hidden="true" />
          <span>{signingOut ? "Signing out..." : "Sign out"}</span>
        </button>
      </div>
    );
  }

  return (
    <div className={styles.shell}>
      <header className={styles.mobileBar}>
        <BrandLogo href="/admin" compact />
        <button
          ref={menuButtonRef}
          type="button"
          className={styles.menuBtn}
          onClick={() => setDrawerOpen(true)}
          aria-label="Open admin menu"
          aria-expanded={drawerOpen}
          aria-haspopup="dialog"
        >
          <Menu size={20} strokeWidth={2} aria-hidden="true" />
        </button>
      </header>

      <aside className={styles.sidebar}>
        <BrandLogo href="/admin" compact />
        {renderNav()}
        {renderFooter()}
      </aside>

      <AnimatePresence>
        {drawerOpen ? (
          <div className={styles.drawerPortal}>
            <motion.div
              className={styles.drawerBackdrop}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              aria-hidden="true"
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Admin mobile navigation"
              className={styles.drawerPanel}
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className={styles.drawerTop}>
                <BrandLogo href="/admin" compact />
                <button
                  ref={closeButtonRef}
                  type="button"
                  className={styles.menuBtn}
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close admin menu"
                >
                  <X size={18} strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
              {renderNav(() => setDrawerOpen(false))}
              {renderFooter()}
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>

      <main id="main-content" className={styles.main}>
        <div className={styles.mainInner}>{children}</div>
      </main>
    </div>
  );
}
