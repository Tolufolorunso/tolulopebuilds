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
import { HoverLift } from "@/components/motion";
import { AppButton, ScrollReveal, SurfaceCard } from "@/components/ui";
import { getStaticServices } from "@/lib/config/services";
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

export function ServicesSection() {
  const serviceRows = getStaticServices();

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

      <div className={styles.grid}>
        {serviceRows.slice(0, 4).map((service, index) => {
          const delay = Math.min(index + 1, 4) as 1 | 2 | 3 | 4;
          return (
            <ScrollReveal key={service.id} delay={delay}>
              <HoverLift>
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
              </HoverLift>
            </ScrollReveal>
          );
        })}
      </div>
    </Section>
  );
}
