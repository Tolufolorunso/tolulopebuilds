import { Suspense } from "react";
import {
  Check,
  Code2,
  Cog,
  LayoutGrid,
  MessageSquareText,
} from "lucide-react";
import { PageHero, Section } from "@/components/layout";
import { PublicShell } from "@/components/navigation";
import {
  AppButton,
  ScrollReveal,
  StateView,
  SurfaceCard,
} from "@/components/ui";
import {
  getServiceEditorialDetails,
  type ServiceIconKey,
} from "@/lib/config/services";
import {
  getVisibleServices,
  type PublicServiceRecord,
} from "@/lib/db/queries/public";
import { buildPageMetadata } from "@/lib/seo/metadata";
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

async function ServicesCatalog() {
  let serviceList: PublicServiceRecord[] = [];
  let loadFailed = false;

  try {
    serviceList = await getVisibleServices();
  } catch {
    loadFailed = true;
  }

  if (loadFailed) {
    return (
      <StateView
        variant="error"
        title="We couldn’t load this information. Please try again."
        description="Our services list is temporarily unavailable. You can still share your project details directly."
        action={
          <AppButton variant="primary" pill href="/contact" showArrow>
            Start a Project
          </AppButton>
        }
      />
    );
  }

  if (serviceList.length === 0) {
    return (
      <StateView
        variant="empty"
        title="No services are currently listed."
        description="Please reach out through the enquiry form and tell us what you would like to build."
        action={
          <AppButton variant="primary" pill href="/contact" showArrow>
            Start a Project
          </AppButton>
        }
      />
    );
  }

  return (
    <div className={styles.grid}>
      {serviceList.map((service, index) => {
        const editorial = getServiceEditorialDetails(service.slug);
        return (
          <ScrollReveal key={service.id} delay={Math.min(index, 4) as 0 | 1 | 2 | 3 | 4}>
            <SurfaceCard
              interactive
              icon={renderServiceIcon(editorial.iconKey)}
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
                {editorial.useCases.map((useCase) => (
                  <span key={useCase} className={styles.usePill}>
                    {useCase}
                  </span>
                ))}
              </div>
            </SurfaceCard>
          </ScrollReveal>
        );
      })}
    </div>
  );
}

export default function ServicesPage() {
  return (
    <PublicShell>
      <PageHero
        eyebrow="Services"
        title="Practical digital services built around your goals"
        description="We keep our focus tight: professional websites, workflow automation, practical AI solutions, and custom web and mobile applications. Every project is scoped clearly before building begins."
      />

      <Section tone="paper">
        <Suspense
          fallback={
            <StateView
              variant="loading"
              title="Loading services"
              description="Fetching our current service offerings."
            />
          }
        >
          <ServicesCatalog />
        </Suspense>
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
