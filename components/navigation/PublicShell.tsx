import type { ReactNode } from "react";
import { getCachedPublicSiteConfig } from "@/lib/config/site-settings";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";

export interface PublicShellProps {
  children: ReactNode;
}

export async function PublicShell({ children }: PublicShellProps) {
  const config = await getCachedPublicSiteConfig();

  return (
    <>
      <SiteHeader navLinks={config.mainNav} primaryCta={config.primaryCta} />
      <main id="main-content" style={{ flex: 1 }}>
        {children}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
