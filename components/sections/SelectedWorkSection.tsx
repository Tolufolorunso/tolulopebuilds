import { Section, SectionHeader } from "@/components/layout";
import {
  AppButton,
  ProjectCard,
  ScrollReveal,
  StateView,
} from "@/components/ui";
import { DATABASE_UNAVAILABLE_MESSAGE } from "@/lib/db/errors";
import {
  getPublishedProjects,
  type PublicProjectSummary,
} from "@/lib/db/queries/public";
import styles from "./SelectedWorkSection.module.css";

export async function SelectedWorkSection() {
  let projectRows: PublicProjectSummary[] = [];
  let loadError: string | null = null;

  try {
    projectRows = await getPublishedProjects({ featuredOnly: true, limit: 3 });
  } catch {
    loadError = DATABASE_UNAVAILABLE_MESSAGE;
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

      {loadError ? (
        <StateView
          variant="error"
          title="Projects are temporarily unavailable"
          description={loadError}
          action={
            <AppButton variant="primary" pill href="/contact" showArrow>
              Start a Project
            </AppButton>
          }
        />
      ) : projectRows.length === 0 ? (
        <ScrollReveal>
          <StateView
            variant="empty"
            title="No projects have been published yet."
            description="Rather than showing fake case studies or placeholder metrics, featured work will appear here automatically once published in the studio dashboard."
            action={
              <AppButton variant="primary" pill href="/contact" showArrow>
                Start a Project
              </AppButton>
            }
          />
        </ScrollReveal>
      ) : (
        <div className={styles.grid}>
          {projectRows.map((project, index) => {
            const delay = Math.min(index + 1, 3) as 1 | 2 | 3;
            return (
              <ScrollReveal key={project.id} delay={delay}>
                <ProjectCard project={project} />
              </ScrollReveal>
            );
          })}
        </div>
      )}
    </Section>
  );
}
