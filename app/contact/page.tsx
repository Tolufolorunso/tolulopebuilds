import Image from "next/image";
import { Suspense } from "react";
import { Check, Mail, MessageCircle } from "lucide-react";
import { ContactForm } from "@/components/forms";
import { PageHero, Section } from "@/components/layout";
import {
  EditorialReveal,
  ParallaxLayer,
  ScrollProgressBar,
} from "@/components/motion";
import { PublicShell } from "@/components/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { AppButton, SurfaceCard } from "@/components/ui";
import { CONTACT_INTRO_TEXT } from "@/lib/config/contact";
import { getCachedPublicSiteConfig } from "@/lib/config/site-settings";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";
import styles from "./contact.module.css";

export const metadata = buildPageMetadata({
  title: "Contact",
  description:
    "Tell Tolulopebuilds about your website, automation, AI, or web and mobile application project and start a conversation.",
  path: "/contact",
});

interface ContactPageProps {
  searchParams: Promise<{
    service?: string | string[];
    description?: string | string[];
  }>;
}

const NEXT_STEPS = [
  "We read your project summary carefully and review what you are aiming to build or improve.",
  "We follow up by email with any clarifying questions or propose a short scoping discussion.",
  "Before any work begins, we agree on clear deliverables, timeline, and terms.",
];

async function ContactFormWithSearchParams({
  searchParams,
}: {
  searchParams: Promise<{
    service?: string | string[];
    description?: string | string[];
  }>;
}) {
  const resolvedParams = await searchParams;
  const rawService = Array.isArray(resolvedParams.service)
    ? resolvedParams.service[0]
    : resolvedParams.service;
  const rawDescription = Array.isArray(resolvedParams.description)
    ? resolvedParams.description[0]
    : resolvedParams.description;

  return (
    <ContactForm
      initialService={rawService}
      initialDescription={rawDescription}
    />
  );
}

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const siteConfig = await getCachedPublicSiteConfig();

  return (
    <PublicShell>
      <ScrollProgressBar />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ])}
      />

      <PageHero
        eyebrow="Start a Project"
        title="Tell us about your project"
        description={CONTACT_INTRO_TEXT}
      />

      <Section tone="paper">
        <div className={styles.grid}>
          <EditorialReveal direction="left" distance={18}>
            <SurfaceCard tone="paper" className={styles.formCard}>
              <Suspense fallback={<ContactForm />}>
                <ContactFormWithSearchParams searchParams={searchParams} />
              </Suspense>
            </SurfaceCard>
          </EditorialReveal>

          <EditorialReveal direction="right" distance={18} delay={0.08}>
            <aside className={styles.sidebar}>
              <SurfaceCard tone="surface">
                <div className={styles.sideMedia}>
                  <ParallaxLayer offset={12} scaleRange={[1.02, 1.06]}>
                    <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 10" }}>
                      <Image
                        src="/images/services-craft.jpg"
                        alt="Tolulopebuilds studio desk with laptop and mobile product layout"
                        fill
                        sizes="(max-width: 959px) 100vw, 34vw"
                        className={styles.sideImage}
                      />
                    </div>
                  </ParallaxLayer>
                </div>
                <h2 className={styles.sideTitle}>
                  What happens after you submit
                </h2>
                <p className={styles.sideText}>
                  Every enquiry goes directly to the founder-led studio team.
                </p>
                <ul className={styles.stepList}>
                  {NEXT_STEPS.map((item) => (
                    <li key={item} className={styles.stepItem}>
                      <Check
                        size={16}
                        strokeWidth={2.2}
                        className={styles.stepIcon}
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </SurfaceCard>

              {siteConfig.whatsappUrl ? (
                <SurfaceCard
                  tone="paper"
                  icon={<MessageCircle size={20} strokeWidth={1.8} />}
                  footer={
                    <AppButton
                      variant="secondary"
                      pill
                      href={siteConfig.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      showArrow
                    >
                      Chat on WhatsApp
                    </AppButton>
                  }
                >
                  <h2 className={styles.sideTitle}>Prefer a quick message?</h2>
                  <p className={styles.sideText}>
                    You can also reach us on WhatsApp for a brief initial
                    question. For full project details, the enquiry form remains
                    the best place to start.
                  </p>
                </SurfaceCard>
              ) : null}

              {siteConfig.contactEmail ? (
                <SurfaceCard
                  tone="paper"
                  icon={<Mail size={20} strokeWidth={1.8} />}
                >
                  <h2 className={styles.sideTitle}>Direct email</h2>
                  <p className={styles.sideText}>
                    Prefer email? Reach us at{" "}
                    <a
                      href={`mailto:${siteConfig.contactEmail}`}
                      className={styles.contactLink}
                    >
                      {siteConfig.contactEmail}
                    </a>
                    .
                  </p>
                </SurfaceCard>
              ) : null}
            </aside>
          </EditorialReveal>
        </div>
      </Section>
    </PublicShell>
  );
}
