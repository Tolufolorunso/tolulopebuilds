import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Check } from "lucide-react";
import { PageHero, Section, SectionHeader } from "@/components/layout";
import {
  EditorialReveal,
  HoverLift,
  ParallaxLayer,
  ScrollProgressBar,
} from "@/components/motion";
import { PublicShell } from "@/components/navigation";
import {
  AiSolutionFinder,
  CtaBannerSection,
  ProcessTimelineSection,
} from "@/components/sections";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  AppButton,
  FaqAccordion,
  ProjectCard,
  SurfaceCard,
} from "@/components/ui";
import {
  getStaticServiceBySlug,
  getStaticServices,
} from "@/lib/config/services";
import {
  getPublishedProjects,
  type PublicProjectSummary,
} from "@/lib/db/queries/public";
import { buildPageMetadata } from "@/lib/seo/metadata";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildServiceJsonLd,
} from "@/lib/seo/structured-data";
import styles from "./service-detail.module.css";

interface ServiceDetailPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getStaticServices().map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: ServiceDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = getStaticServiceBySlug(slug);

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
}

async function RelatedServiceProjects({
  categories,
}: {
  categories: string[];
}) {
  let relatedProjects: PublicProjectSummary[] = [];

  try {
    relatedProjects = await getPublishedProjects({
      categories,
      limit: 3,
    });
  } catch {
    return null;
  }

  if (relatedProjects.length === 0) {
    return null;
  }

  return (
    <Section tone="surface" bordered>
      <SectionHeader
        title="Related work"
        description="Published projects connected to this service area."
      />
      <div className={styles.projectGrid}>
        {relatedProjects.map((project, index) => (
          <EditorialReveal
            key={project.id}
            direction="scale"
            delay={index * 0.08}
          >
            <HoverLift>
              <ProjectCard project={project} />
            </HoverLift>
          </EditorialReveal>
        ))}
      </div>
    </Section>
  );
}

export default async function ServiceDetailPage({
  params,
}: ServiceDetailPageProps) {
  const { slug } = await params;
  const service = getStaticServiceBySlug(slug);

  if (!service) {
    notFound();
  }

  const contactHref = `/contact?service=${encodeURIComponent(service.contactServiceOption)}`;

  return (
    <PublicShell>
      <ScrollProgressBar />
      <JsonLd
        data={[
          buildServiceJsonLd(service),
          buildFaqJsonLd(service.faqs),
          buildBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Services", path: "/services" },
            { name: service.title, path: `/services/${service.slug}` },
          ]),
        ]}
      />

      <PageHero
        breadcrumb={[{ label: "Services", href: "/services" }]}
        currentPage={service.title}
        eyebrow="Core Service"
        title={service.title}
        description={service.description}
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
        <EditorialReveal direction="scale" distance={18}>
          <div className={styles.visualFrame}>
            <ParallaxLayer offset={18} scaleRange={[1.02, 1.06]}>
              <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 9" }}>
                <Image
                  src={service.imageSrc}
                  alt={service.imageAlt}
                  fill
                  sizes="(max-width: 1023px) 100vw, 1180px"
                  className={styles.visualImage}
                />
              </div>
            </ParallaxLayer>
          </div>
        </EditorialReveal>

        <div className={styles.detailGrid}>
          <EditorialReveal direction="left" distance={18}>
            <h2 className={styles.sectionTitle}>Problems this service solves</h2>
            <p className={styles.sectionLead}>{service.problemsIntro}</p>
            <ul className={styles.checkList}>
              {service.problemsSolved.map((problem) => (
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
          </EditorialReveal>

          <EditorialReveal direction="right" distance={18} delay={0.08}>
            <SurfaceCard tone="surface">
              <h3 className={styles.asideHeading}>What can be delivered</h3>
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

              <h3 className={styles.asideSubHeading}>Who it suits</h3>
              <div className={styles.fitGrid}>
                {service.audienceFit.map((audience) => (
                  <span key={audience} className={styles.fitPill}>
                    {audience}
                  </span>
                ))}
              </div>
            </SurfaceCard>
          </EditorialReveal>
        </div>
      </Section>

      {service.slug === "ai-solutions" ? (
        <AiSolutionFinder tone="surface" bordered />
      ) : null}

      <ProcessTimelineSection />

      {service.relatedCategories && service.relatedCategories.length > 0 ? (
        <Suspense fallback={null}>
          <RelatedServiceProjects categories={service.relatedCategories} />
        </Suspense>
      ) : null}

      <Section tone="paper">
        <SectionHeader
          title="Common questions"
          description="Straight answers about scope, handover, and how we work."
        />
        <EditorialReveal direction="up" distance={18}>
          <FaqAccordion items={service.faqs} />
        </EditorialReveal>
      </Section>

      <CtaBannerSection />
    </PublicShell>
  );
}
