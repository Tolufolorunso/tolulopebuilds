import { Section, SectionHeader } from "@/components/layout";
import { HoverLift } from "@/components/motion";
import { AppButton, ProjectCard, ScrollReveal } from "@/components/ui";
import {
  getPublishedProjects,
  type PublicProjectSummary,
} from "@/lib/db/queries/public";
import styles from "./SelectedWorkSection.module.css";

/**
 * Renders featured published projects on the homepage only when real published
 * rows exist in CloudHike Postgres, avoiding an empty placeholder box on `/`.
 * Visitors can always inspect `/work` for the full portfolio and honest empty state.
 */
export async function SelectedWorkSection() {
  let projectRows: PublicProjectSummary[] = [];

  try {
    projectRows = await getPublishedProjects({ featuredOnly: true, limit: 3 });
  } catch {
    return null;
  }

  if (projectRows.length === 0) {
    return null;
  }

  return (
    <Section id="work" tone="paper">
      <ScrollReveal>
        <SectionHeader
          title="Selected Work"
          description="Published projects from our studio catalogue, honestly labelled by type."
          action={
            <AppButton variant="text" href="/work" showArrow>
              View All Work
            </AppButton>
          }
        />
      </ScrollReveal>

      <div className={styles.grid}>
        {projectRows.map((project, index) => {
          const delay = Math.min(index + 1, 3) as 1 | 2 | 3;
          return (
            <ScrollReveal key={project.id} delay={delay}>
              <HoverLift>
                <ProjectCard project={project} />
              </HoverLift>
            </ScrollReveal>
          );
        })}
      </div>
    </Section>
  );
}
