import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { PageContainer } from "@/components/layout/PageContainer";
import type { PublicSiteConfig } from "@/lib/config/site";
import { CopyrightYear } from "./CopyrightYear";
import styles from "./SiteFooter.module.css";

export interface SiteFooterProps {
  config: PublicSiteConfig;
}

export function SiteFooter({ config }: SiteFooterProps) {
  const hasContactDetails = Boolean(
    config.contactEmail || config.whatsappUrl || config.socialLinks.length > 0
  );

  return (
    <footer className={styles.footer}>
      <div className={styles.main}>
        <PageContainer>
          <div className={styles.grid}>
            <div className={styles.brandCol}>
              <BrandLogo href="/" compact />
              <p className={styles.statement}>{config.shortDescription}</p>
            </div>

            <div>
              <h2 className={styles.colTitle}>Company</h2>
              <ul className={styles.linkList}>
                {config.mainNav
                  .filter((item) => item.href !== "/services/ai-solutions")
                  .map((item) => (
                    <li key={item.href}>
                      <Link href={item.href} className={styles.link}>
                        {item.label}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>

            <div>
              <h2 className={styles.colTitle}>Services</h2>
              <ul className={styles.linkList}>
                {config.serviceLinks.map((item) => (
                  <li key={item.slug}>
                    <Link href={item.href} className={styles.link}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className={styles.colTitle}>Get in touch</h2>
              <ul className={styles.linkList}>
                <li>
                  <Link href={config.primaryCta.href} className={styles.link}>
                    {config.primaryCta.label}
                  </Link>
                </li>
                {config.contactEmail ? (
                  <li>
                    <a
                      href={`mailto:${config.contactEmail}`}
                      className={styles.link}
                    >
                      {config.contactEmail}
                    </a>
                  </li>
                ) : null}
                {config.whatsappUrl ? (
                  <li>
                    <a
                      href={config.whatsappUrl}
                      className={styles.link}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      WhatsApp
                    </a>
                  </li>
                ) : null}
                {config.socialLinks.map((social) => (
                  <li key={social.href}>
                    <a
                      href={social.href}
                      className={styles.link}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {social.label}
                    </a>
                  </li>
                ))}
                {!hasContactDetails ? (
                  <li>
                    <span className={styles.statement}>
                      Use the enquiry form to discuss your project.
                    </span>
                  </li>
                ) : null}
              </ul>
            </div>
          </div>
        </PageContainer>
      </div>

      <div className={styles.bottomBar}>
        <PageContainer>
          <div className={styles.bottomInner}>
            <p className={styles.copyright}>
              &copy; <CopyrightYear fallbackYear={2026} /> {config.studioName}. All rights reserved.
            </p>
            <div className={styles.legalRow}>
              {config.legalLinks.map((item) => (
                <Link key={item.href} href={item.href} className={styles.legalLink}>
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </PageContainer>
      </div>
    </footer>
  );
}
