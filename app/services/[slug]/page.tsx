import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Check } from "lucide-react";
import { PageHero, Section, SectionHeader } from "@/components/layout";
import { PublicShell } from "@/components/navigation";
import {
  CtaBannerSection,
  ProcessTimelineSection,
} from "@/components/sections";
import {
  AppButton,
  FaqAccordion,
  ProjectCard,
  ScrollReveal,
  StateView,
  SurfaceCard,
} from "@/components/ui";
import { getServiceEditorialDetails } from "@/lib/config/services";
import {
  getPublishedProjects,
  getServiceBySlug,
  type PublicProjectSummary,
  type PublicServiceRecord,
} from "@/lib/db/queries/public";
import { buildPageMetadata } from "@/lib/seo/metadata";
import styles from "./service-detail.module.css";

interface ServiceDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ServiceDetailPageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const service = await getServiceBySlug(slug);
    if (!service) {
      return buildPageMetadata({
        title: "Service Not Found",
        description: "The requested service page could not be found.",
      });
    }

    return buildPageMetadata({
      title: `${service.title} | Services`,
      description: service.shortDescription,
      path: `/services/${service.slug}`,
    });
  } catch {
    return buildPageMetadata({
      title: "Services",
      description:
        "Practical digital services from Tolulopebuilds across websites, automation, AI, and custom applications.",
    });
  }
}

async function ServiceDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let service: PublicServiceRecord | null = null;
  let loadFailed = false;

  try {
    service = await getServiceBySlug(slug);
  } catch {
    loadFailed = true;
  }

  if (loadFailed) {
    return (
      <Section tone="paper">
        <StateView
          variant="error"
          title="We couldn’t load this information. Please try again."
          description="This service page is temporarily unavailable. Please try again shortly or reach out directly."
          action={
            <AppButton variant="primary" pill href="/contact" showArrow>
              Start a Project
            </AppButton>
          }
        />
      </Section>
    );
  }

  if (!service) {
    notFound();
  }

  const editorial = getServiceEditorialDetails(service.slug);
  let relatedProjects: PublicProjectSummary[] = [];
  let relatedProjectsFailed = false;

  if (editorial.relatedCategories && editorial.relatedCategories.length > 0) {
    try {
      relatedProjects = await getPublishedProjects({
        categories: editorial.relatedCategories,
        limit: 3,
      });
    } catch {
      relatedProjectsFailed = true;
    }
  }

  const contactHref = `/contact?service=${encodeURIComponent(editorial.contactServiceOption)}`;

  return (
    <>
      <PageHero
        breadcrumb={[{ label: "Services", href: "/services" }]}
        currentPage={service.title}
        eyebrow="Core Service"
        title={service.title}
        description={service.description || service.shortDescription}
        actions={
          <>
            <AppButton variant="primary" pill href={contactHref} showArrow>
              Start a Project
            </AppButton>
            <AppButton variant="secondary" pill href="/services">
              All Services
            </AppButton>
          </>
        }
      />

      <Section tone="paper">
        <div className={styles.detailGrid}>
          <ScrollReveal>
            <h2 className={styles.sectionTitle}>Problems this service solves</h2>
            <p className={styles.sectionLead}>{editorial.problemsIntro}</p>
            <ul className={styles.checkList}>
              {editorial.problemsSolved.map((problem) => (
                <li key={problem} className={styles.checkItem}>
                  <Check
                    size={18}
                    strokeWidth={2.2}
                    className={styles.checkIcon}
                    aria-hidden="true"
                  />
                  <span>{problem}</span>
                </li>
              ))}
            </ul>
          </ScrollReveal>

          <ScrollReveal delay={1}>
            <SurfaceCard tone="surface">
              <h3 className={styles.asideHeading}>What can be delivered</h3>
              {service.deliverables.length > 0 ? (
                <ul className={styles.checkList}>
                  {service.deliverables.map((deliverable) => (
                    <li key={deliverable} className={styles.checkItem}>
                      <Check
                        size={16}
                        strokeWidth={2.2}
                        className={styles.checkIcon}
                        aria-hidden="true"
                      />
                      <span>{deliverable}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={styles.sectionLead}>
                  Deliverables are agreed directly during project scoping.
                </p>
              )}

              <h3 className={styles.asideSubHeading}>Who it suits</h3>
              <div className={styles.fitGrid}>
                {editorial.audienceFit.map((audience) => (
                  <span key={audience} className={styles.fitPill}>
                    {audience}
                  </span>
                ))}
              </div>
            </SurfaceCard>
          </ScrollReveal>
        </div>
      </Section>

      <ProcessTimelineSection />

      <Section tone="surface" bordered>
        <SectionHeader
          title="Related work"
          description="Published projects connected to this service area appear here automatically."
        />
        {relatedProjectsFailed ? (
          <StateView
            variant="error"
            title="We couldn’t load this information. Please try again."
            description="Related projects could not be loaded right now."
          />
        ) : relatedProjects.length === 0 ? (
          <StateView
            variant="empty"
            title="No projects have been published yet."
            description="Once projects in this category are published, they will appear here with clear project-type labels."
          />
        ) : (
          <div className={styles.projectGrid}>
            {relatedProjects.map((project, index) => (
              <ScrollReveal key={project.id} delay={Math.min(index, 4) as 0 | 1 | 2 | 3 | 4}>
                <ProjectCard project={project} />
              </ScrollReveal>
            ))}
          </div>
        )}
      </Section>

      <Section tone="paper">
        <SectionHeader
          title="Common questions"
          description="Straight answers about scope, handover, and how we work."
        />
        <ScrollReveal>
          <FaqAccordion items={editorial.faqs} />
        </ScrollReveal>
      </Section>

      <CtaBannerSection />
    </>
  );
}

export default function ServiceDetailPage({ params }: ServiceDetailPageProps) {
  return (
    <PublicShell>
      <Suspense
        fallback={
          <Section tone="paper">
            <StateView
              variant="loading"
              title="Loading service details"
              description="Fetching deliverables and service information."
            />
          </Section>
        }
      >
        <ServiceDetailContent params={params} />
      </Suspense>
    </PublicShell>
  );
}
