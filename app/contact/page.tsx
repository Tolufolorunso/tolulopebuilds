import { Suspense } from "react";
import { Check, Mail, MessageCircle } from "lucide-react";
import { ContactForm } from "@/components/forms";
import { PageHero, Section } from "@/components/layout";
import { PublicShell } from "@/components/navigation";
import { AppButton, StateView, SurfaceCard } from "@/components/ui";
import { CONTACT_INTRO_TEXT } from "@/lib/config/contact";
import { getPublicSiteConfig } from "@/lib/config/site";
import { getPublicSiteSettings } from "@/lib/db/queries/public";
import { buildPageMetadata } from "@/lib/seo/metadata";
import styles from "./contact.module.css";

export const metadata = buildPageMetadata({
  title: "Contact",
  description:
    "Tell Tolulopebuilds about your website, automation, AI, or web and mobile application project and start a conversation.",
  path: "/contact",
});

interface ContactPageProps {
  searchParams: Promise<{ service?: string | string[] }>;
}

const NEXT_STEPS = [
  "We read your project summary carefully and review what you are aiming to build or improve.",
  "We follow up by email with any clarifying questions or propose a short scoping discussion.",
  "Before any work begins, we agree on clear deliverables, timeline, and terms.",
];

async function ContactSectionContent({
  searchParams,
}: {
  searchParams: Promise<{ service?: string | string[] }>;
}) {
  const resolvedParams = await searchParams;
  const rawService = Array.isArray(resolvedParams.service)
    ? resolvedParams.service[0]
    : resolvedParams.service;

  const fallbackConfig = getPublicSiteConfig();
  let whatsappUrl: string | null = fallbackConfig.whatsappUrl;
  let contactEmail: string | null = fallbackConfig.contactEmail;

  try {
    const settings = await getPublicSiteSettings();
    whatsappUrl = settings.whatsappUrl;
    contactEmail = settings.contactEmail;
  } catch {
    // Keep public env fallback so /contact stays usable even if settings query fails.
  }

  return (
    <div className={styles.grid}>
      <SurfaceCard tone="paper">
        <ContactForm initialService={rawService} />
      </SurfaceCard>

      <aside className={styles.sidebar}>
        <SurfaceCard tone="surface">
          <h2 className={styles.sideTitle}>What happens after you submit</h2>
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

        {whatsappUrl ? (
          <SurfaceCard
            tone="paper"
            icon={<MessageCircle size={20} strokeWidth={1.8} />}
            footer={
              <AppButton
                variant="secondary"
                pill
                href={whatsappUrl}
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
              You can also reach us on WhatsApp for a brief initial question.
              For full project details, the enquiry form remains the best place
              to start.
            </p>
          </SurfaceCard>
        ) : null}

        {contactEmail ? (
          <SurfaceCard
            tone="paper"
            icon={<Mail size={20} strokeWidth={1.8} />}
          >
            <h2 className={styles.sideTitle}>Direct email</h2>
            <p className={styles.sideText}>
              Prefer email? Reach us at{" "}
              <a href={`mailto:${contactEmail}`} className={styles.contactLink}>
                {contactEmail}
              </a>
              .
            </p>
          </SurfaceCard>
        ) : null}
      </aside>
    </div>
  );
}

export default function ContactPage({ searchParams }: ContactPageProps) {
  return (
    <PublicShell>
      <PageHero
        eyebrow="Start a Project"
        title="Tell us about your project"
        description={CONTACT_INTRO_TEXT}
      />

      <Section tone="paper">
        <Suspense
          fallback={
            <StateView
              variant="loading"
              title="Loading enquiry form"
              description="Preparing the contact page."
            />
          }
        >
          <ContactSectionContent searchParams={searchParams} />
        </Suspense>
      </Section>
    </PublicShell>
  );
}
