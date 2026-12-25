import { Section, SectionHeader } from "@/components/layout";
import { EditorialReveal, HoverLift } from "@/components/motion";
import { AppButton, ProjectCard } from "@/components/ui";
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
      <EditorialReveal direction="up" distance={20}>
        <SectionHeader
          title="Selected Work"
          description="Published projects from our studio catalogue, honestly labelled by type."
          action={
            <AppButton variant="text" href="/work" showArrow>
              View All Work
            </AppButton>
          }
        />
      </EditorialReveal>

      <div className={styles.grid}>
        {projectRows.map((project, index) => (
          <EditorialReveal
            key={project.id}
            direction="scale"
            delay={index * 0.085}
          >
            <HoverLift y={-5}>
              <ProjectCard project={project} />
            </HoverLift>
          </EditorialReveal>
        ))}
      </div>
    </Section>
  );
}
