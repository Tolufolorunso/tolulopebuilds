"use client";

import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import Link from "next/link";
import { usePathname } from "next/navigation";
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

export function MobileNav({
  open,
  onClose,
  navLinks,
  primaryCta,
}: MobileNavProps) {
  const pathname = usePathname();

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      aria-label="Mobile navigation"
      slotProps={{
        paper: {
          sx: {
            width: "min(340px, 90vw)",
            backgroundColor: "var(--color-paper)",
            borderLeft: "1px solid var(--color-border)",
            borderRadius: 0,
            padding: "20px",
            display: "flex",
            flexDirection: "column",
            gap: "24px",
          },
        },
      }}
    >
      <div className={styles.drawerHeader}>
        <BrandLogo compact href="/" />
        <IconButton
          onClick={onClose}
          aria-label="Close menu"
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
          <X size={20} strokeWidth={2} aria-hidden="true" />
        </IconButton>
      </div>

      <nav aria-label="Mobile primary navigation" className={styles.drawerNav}>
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
      </nav>

      <div className={styles.drawerFooter}>
        <AppButton
          variant="primary"
          href={primaryCta.href}
          showArrow
          fullWidth
          onClick={onClose}
        >
          {primaryCta.label}
        </AppButton>
      </div>
    </Drawer>
  );
}
