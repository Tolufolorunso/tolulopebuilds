import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageHero, Section, SectionHeader } from "@/components/layout";
import {
  EditorialReveal,
  ParallaxLayer,
  ScrollProgressBar,
} from "@/components/motion";
import { PublicShell } from "@/components/navigation";
import { CtaBannerSection } from "@/components/sections";
import {
  AppButton,
  StateView,
  StatusBadge,
  SurfaceCard,
} from "@/components/ui";
import { PROJECT_TYPE_LABELS } from "@/lib/config/projects";
import { sanitizeImageSrc } from "@/lib/config/site";
import {
  getPublishedProjectBySlug,
  type PublicProjectDetail,
} from "@/lib/db/queries/public";
import { buildPageMetadata } from "@/lib/seo/metadata";
import styles from "./project-detail.module.css";

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const project = await getPublishedProjectBySlug(slug);
    if (!project) {
      return buildPageMetadata({
        title: "Project Not Found",
        description: "The requested project page could not be found.",
      });
    }

    return buildPageMetadata({
      title: `${project.title} | Our Work`,
      description: project.summary,
      path: `/work/${project.slug}`,
    });
  } catch {
    return buildPageMetadata({
      title: "Our Work",
      description:
        "Published websites, web applications, mobile apps, and AI solutions built by Tolulopebuilds.",
    });
  }
}

async function ProjectDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let project: PublicProjectDetail | null = null;
  let loadFailed = false;

  try {
    project = await getPublishedProjectBySlug(slug);
  } catch {
    loadFailed = true;
  }

  if (loadFailed) {
    return (
      <Section tone="paper">
        <StateView
          variant="error"
          title="We couldn’t load this information. Please try again."
          description="This project page is temporarily unavailable. Please try again shortly."
          action={
            <AppButton variant="secondary" pill href="/work">
              Back to Our Work
            </AppButton>
          }
        />
      </Section>
    );
  }

  if (!project) {
    notFound();
  }

  const typeLabel = PROJECT_TYPE_LABELS[project.projectType];
  const coverSrc = sanitizeImageSrc(project.coverImageUrl);
  const safeGallery = project.gallery
    .map((url) => sanitizeImageSrc(url))
    .filter((url): url is string => Boolean(url));
  const descriptionParagraphs = (project.description ?? "")
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);

  return (
    <>
      <PageHero
        breadcrumb={[{ label: "Our Work", href: "/work" }]}
        currentPage={project.title}
        eyebrow={project.category}
        badge={<StatusBadge tone={project.projectType} label={typeLabel} />}
        title={project.title}
        description={project.summary}
        actions={
          <>
            <AppButton variant="primary" pill href="/contact" showArrow>
              Discuss a Similar Project
            </AppButton>
            <AppButton variant="secondary" pill href="/work">
              All Work
            </AppButton>
          </>
        }
      />

      <Section tone="paper">
        {coverSrc ? (
          <EditorialReveal direction="scale" distance={18}>
            <div className={styles.coverFrame}>
              <ParallaxLayer offset={14} scaleRange={[1.01, 1.04]}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={coverSrc}
                  alt={`${project.title} cover preview`}
                  className={styles.coverImage}
                />
              </ParallaxLayer>
            </div>
          </EditorialReveal>
        ) : null}

        <div className={styles.layout}>
          <EditorialReveal direction="left" distance={18}>
            {project.projectType === "concept" ? (
              <div className={styles.conceptNotice} role="note">
                <strong>Concept project:</strong> Built internally by
                Tolulopebuilds to demonstrate product structure, user experience,
                and engineering approach rather than a commissioned client
                engagement.
              </div>
            ) : null}

            <h2 className={styles.sectionTitle}>Project overview</h2>
            <div className={styles.prose}>
              {descriptionParagraphs.length > 0 ? (
                descriptionParagraphs.map((paragraph, idx) => (
                  <p key={idx} className={styles.paragraph}>
                    {paragraph}
                  </p>
                ))
              ) : (
                <p className={styles.paragraph}>{project.summary}</p>
              )}
            </div>
          </EditorialReveal>

          <EditorialReveal direction="right" distance={18} delay={0.08}>
            <aside>
            <SurfaceCard tone="surface">
              <div className={styles.metaGroup}>
                <div>
                  <h3 className={styles.metaLabel}>Project Type</h3>
                  <StatusBadge tone={project.projectType} label={typeLabel} />
                </div>

                <div>
                  <h3 className={styles.metaLabel}>Category</h3>
                  <p className={styles.metaValue}>{project.category}</p>
                </div>

                {project.technologies.length > 0 ? (
                  <div>
                    <h3 className={styles.metaLabel}>Technologies</h3>
                    <div className={styles.techList}>
                      {project.technologies.map((tech) => (
                        <span key={tech} className={styles.techPill}>
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            </SurfaceCard>
            </aside>
          </EditorialReveal>
        </div>
      </Section>

      {safeGallery.length > 0 ? (
        <Section tone="surface" bordered>
          <SectionHeader
            title="Project gallery"
            description="Additional views from this project."
          />
          <div className={styles.galleryGrid}>
            {safeGallery.map((imageUrl, idx) => (
              <EditorialReveal key={imageUrl} direction="scale" delay={idx * 0.06}>
                <div className={styles.galleryFrame}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageUrl}
                    alt={`${project.title} screenshot ${idx + 1}`}
                    loading="lazy"
                    className={styles.galleryImage}
                  />
                </div>
              </EditorialReveal>
            ))}
          </div>
        </Section>
      ) : null}

      <CtaBannerSection />
    </>
  );
}

export default function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  return (
    <PublicShell>
      <ScrollProgressBar />
      <Suspense
        fallback={
          <Section tone="paper">
            <StateView
              variant="loading"
              title="Loading project"
              description="Fetching project details."
            />
          </Section>
        }
      >
        <ProjectDetailContent params={params} />
      </Suspense>
    </PublicShell>
  );
}
