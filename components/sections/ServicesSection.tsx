import Link from "next/link";
import {
  ArrowRight,
  Code2,
  Layers,
  LayoutGrid,
  MessageSquare,
  Settings2,
} from "lucide-react";
import { Section, SectionHeader } from "@/components/layout";
import { AppButton, ScrollReveal, StateView, SurfaceCard } from "@/components/ui";
import { DATABASE_UNAVAILABLE_MESSAGE } from "@/lib/db/errors";
import {
  getVisibleServices,
  type PublicServiceRecord,
} from "@/lib/db/queries/public";
import styles from "./ServicesSection.module.css";

function getServiceIcon(slug: string) {
  switch (slug) {
    case "business-websites":
      return <Code2 size={21} strokeWidth={1.8} aria-hidden="true" />;
    case "website-business-automation":
      return <Settings2 size={21} strokeWidth={1.8} aria-hidden="true" />;
    case "ai-solutions":
      return <MessageSquare size={21} strokeWidth={1.8} aria-hidden="true" />;
    case "web-mobile-applications":
      return <LayoutGrid size={21} strokeWidth={1.8} aria-hidden="true" />;
    default:
      return <Layers size={21} strokeWidth={1.8} aria-hidden="true" />;
  }
}

export async function ServicesSection() {
  let serviceRows: PublicServiceRecord[] = [];
  let loadError: string | null = null;

  try {
    serviceRows = await getVisibleServices();
  } catch {
    loadError = DATABASE_UNAVAILABLE_MESSAGE;
  }

  return (
    <Section id="services" tone="paper">
      <ScrollReveal>
        <SectionHeader
          title="Our Core Services"
          description="Practical digital solutions shaped around your business goals."
          action={
            <AppButton variant="text" href="/services" showArrow>
              Explore All Services
            </AppButton>
          }
        />
      </ScrollReveal>

      {loadError ? (
        <StateView
          variant="error"
          title="Services are temporarily unavailable"
          description={loadError}
          action={
            <AppButton variant="primary" pill href="/contact" showArrow>
              Start a Project
            </AppButton>
          }
        />
      ) : serviceRows.length === 0 ? (
        <StateView
          variant="empty"
          title="No services are currently published."
          description="Get in touch through our enquiry form to discuss your website, software, or automation project."
          action={
            <AppButton variant="primary" pill href="/contact" showArrow>
              Start a Project
            </AppButton>
          }
        />
      ) : (
        <div className={styles.grid}>
          {serviceRows.slice(0, 4).map((service, index) => {
            const delay = Math.min(index + 1, 4) as 1 | 2 | 3 | 4;
            return (
              <ScrollReveal key={service.id} delay={delay}>
                <Link
                  href={`/services/${service.slug}`}
                  className={styles.cardLink}
                >
                  <SurfaceCard
                    interactive
                    className={styles.card}
                    footer={
                      <span className={styles.learnMore}>
                        Learn more
                        <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
                      </span>
                    }
                  >
                    <div className={styles.icon}>{getServiceIcon(service.slug)}</div>
                    <h3 className={styles.title}>{service.title}</h3>
                    <p className={styles.description}>
                      {service.shortDescription}
                    </p>
                  </SurfaceCard>
                </Link>
              </ScrollReveal>
            );
          })}
        </div>
      )}
    </Section>
  );
}
