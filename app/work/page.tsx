import Link from "next/link";
import { Suspense } from "react";
import { PageContainer, PageHero, Section } from "@/components/layout";
import {
  HoverLift,
  ScrollProgressBar,
  StaggerGroup,
  StaggerItem,
} from "@/components/motion";
import { PublicShell } from "@/components/navigation";
import { CtaBannerSection } from "@/components/sections";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  AppButton,
  ProjectCard,
  StateView,
} from "@/components/ui";
import {
  PROJECT_CATEGORIES,
  type ProjectCategory,
} from "@/lib/config/projects";
import {
  getPublishedProjects,
  type PublicProjectSummary,
} from "@/lib/db/queries/public";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";
import styles from "./work.module.css";

export const metadata = buildPageMetadata({
  title: "Our Work",
  description:
    "Explore published websites, web applications, mobile applications, and AI and automation projects built by Tolulopebuilds.",
  path: "/work",
});

interface WorkPageProps {
  searchParams: Promise<{ category?: string | string[] }>;
}

function resolveCategory(
  raw: string | string[] | undefined
): ProjectCategory | undefined {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) return undefined;
  return PROJECT_CATEGORIES.find((item) => item === value);
}

async function WorkPortfolioContent({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  const resolvedParams = await searchParams;
  const activeCategory = resolveCategory(resolvedParams.category);

  let projectList: PublicProjectSummary[] = [];
  let loadFailed = false;

  try {
    projectList = await getPublishedProjects(
      activeCategory ? { category: activeCategory } : {}
    );
  } catch {
    loadFailed = true;
  }

  return (
    <>
      <div className={styles.filterBar}>
        <PageContainer>
          <nav className={styles.filterList} aria-label="Filter projects by category">
            <Link
              href="/work"
              className={`${styles.filterPill} ${!activeCategory ? styles.filterPillActive : ""}`.trim()}
              aria-current={!activeCategory ? "page" : undefined}
            >
              All
            </Link>
            {PROJECT_CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <Link
                  key={category}
                  href={`/work?category=${encodeURIComponent(category)}`}
                  className={`${styles.filterPill} ${isActive ? styles.filterPillActive : ""}`.trim()}
                  aria-current={isActive ? "page" : undefined}
                >
                  {category}
                </Link>
              );
            })}
          </nav>
        </PageContainer>
      </div>

      <Section tone="paper">
        {loadFailed ? (
          <StateView
            variant="error"
            title="We couldn’t load this information. Please try again."
            description="Published projects are temporarily unavailable. Please try again shortly or reach out directly."
            action={
              <AppButton variant="primary" pill href="/contact" showArrow>
                Start a Project
              </AppButton>
            }
          />
        ) : projectList.length === 0 ? (
          <StateView
            variant="empty"
            title="No projects have been published yet."
            description={
              activeCategory
                ? `There are no published projects listed under ${activeCategory} yet. Every published entry is labelled honestly as a Client project, Concept project, or Internal project.`
                : "Published work will appear here as projects are added, each clearly labelled as a Client project, Concept project, or Internal project."
            }
            action={
              <div className={styles.emptyActions}>
                {activeCategory ? (
                  <AppButton variant="secondary" pill href="/work">
                    View All Categories
                  </AppButton>
                ) : null}
                <AppButton variant="primary" pill href="/contact" showArrow>
                  Start a Project
                </AppButton>
              </div>
            }
          />
        ) : (
          <StaggerGroup staggerDelay={0.08} className={styles.projectGrid}>
            {projectList.map((project) => (
              <StaggerItem key={project.id} y={18}>
                <HoverLift>
                  <ProjectCard project={project} />
                </HoverLift>
              </StaggerItem>
            ))}
          </StaggerGroup>
        )}
      </Section>
    </>
  );
}

export default function WorkPage({ searchParams }: WorkPageProps) {
  return (
    <PublicShell>
      <ScrollProgressBar />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Our Work", path: "/work" },
        ])}
      />
      <PageHero
        eyebrow="Our Work"
        title="Selected websites, applications, and automation work"
        description="A transparent view of published projects across websites, web applications, mobile apps, and AI workflows. Every entry is clearly labelled by project type."
      />

      <Suspense
        fallback={
          <Section tone="paper">
            <StateView
              variant="loading"
              title="Loading projects"
              description="Fetching published work."
            />
          </Section>
        }
      >
        <WorkPortfolioContent searchParams={searchParams} />
      </Suspense>

      <CtaBannerSection />
    </PublicShell>
  );
}
