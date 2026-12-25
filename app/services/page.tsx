import Image from "next/image";
import {
  Check,
  Code2,
  Cog,
  LayoutGrid,
  MessageSquareText,
} from "lucide-react";
import { PageHero, Section } from "@/components/layout";
import { HoverLift } from "@/components/motion";
import { PublicShell } from "@/components/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { AppButton, ScrollReveal, SurfaceCard } from "@/components/ui";
import {
  getStaticServices,
  type ServiceIconKey,
} from "@/lib/config/services";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";
import styles from "./services.module.css";

export const metadata = buildPageMetadata({
  title: "Services",
  description:
    "Explore Tolulopebuilds core services: business websites, website and business automation, practical AI solutions, and custom web and mobile applications.",
  path: "/services",
});

function renderServiceIcon(iconKey: ServiceIconKey) {
  switch (iconKey) {
    case "code":
      return <Code2 size={22} strokeWidth={1.8} />;
    case "cog":
      return <Cog size={22} strokeWidth={1.8} />;
    case "bot":
      return <MessageSquareText size={22} strokeWidth={1.8} />;
    case "grid":
    default:
      return <LayoutGrid size={22} strokeWidth={1.8} />;
  }
}

export default function ServicesPage() {
  const serviceList = getStaticServices();

  return (
    <PublicShell>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
        ])}
      />

      <PageHero
        eyebrow="Services"
        title="Practical digital services built around your goals"
        description="We keep our focus tight: professional websites, workflow automation, practical AI solutions, and custom web and mobile applications. Every project is scoped clearly before building begins."
      />

      <Section tone="paper">
        <ScrollReveal>
          <div className={styles.showcaseBanner}>
            <div>
              <h2 className={styles.showcaseHeading}>
                Focused craftsmanship, scoped transparently from day one
              </h2>
              <p className={styles.showcaseText}>
                Rather than spreading thin across dozens of unrelated offerings,
                we focus on four connected disciplines that solve real website,
                workflow, AI, and custom application needs for growing
                organisations.
              </p>
            </div>
            <div className={styles.showcaseMedia}>
              <Image
                src="/images/services-craft.jpg"
                alt="Clean modern web and mobile product design on a bright minimalist studio desk"
                fill
                sizes="(max-width: 767px) 100vw, 42vw"
                className={styles.showcaseImage}
              />
            </div>
          </div>
        </ScrollReveal>

        <div className={styles.grid}>
          {serviceList.map((service, index) => (
            <ScrollReveal
              key={service.id}
              delay={Math.min(index, 4) as 0 | 1 | 2 | 3 | 4}
            >
              <HoverLift>
                <SurfaceCard
                  interactive
                  icon={renderServiceIcon(service.iconKey)}
                  footer={
                    <AppButton
                      variant="text"
                      href={`/services/${service.slug}`}
                      showArrow
                    >
                      Explore {service.title}
                    </AppButton>
                  }
                >
                  <h2 className={styles.cardTitle}>{service.title}</h2>
                  <p className={styles.cardLead}>{service.shortDescription}</p>

                  {service.deliverables.length > 0 ? (
                    <>
                      <div className={styles.metaLabel}>Deliverables</div>
                      <ul className={styles.checkList}>
                        {service.deliverables.map((item) => (
                          <li key={item} className={styles.checkItem}>
                            <Check
                              size={16}
                              strokeWidth={2.2}
                              className={styles.checkIcon}
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : null}

                  <div className={styles.metaLabel}>Good fit for</div>
                  <div className={styles.useCases}>
                    {service.useCases.map((useCase) => (
                      <span key={useCase} className={styles.usePill}>
                        {useCase}
                      </span>
                    ))}
                  </div>
                </SurfaceCard>
              </HoverLift>
            </ScrollReveal>
          ))}
        </div>
      </Section>

      <Section tone="paper" className={styles.helperSection}>
        <ScrollReveal>
          <div className={styles.helperBand}>
            <div>
              <h2 className={styles.helperTitle}>Not sure what you need yet?</h2>
              <p className={styles.helperCopy}>
                Describe the problem you are trying to solve in plain language.
                We do not publish fixed-price packages; we review your scope
                together and recommend the most practical next step.
              </p>
            </div>
            <div className={styles.helperAction}>
              <AppButton variant="primary" pill href="/contact" showArrow>
                Start a Project
              </AppButton>
            </div>
          </div>
        </ScrollReveal>
      </Section>
    </PublicShell>
  );
}
