import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Layers } from "lucide-react";
import type { PublicProjectSummary } from "@/lib/db/queries/public";
import type { ProjectType } from "@/lib/db/schema";
import { StatusBadge } from "./StatusBadge";
import { SurfaceCard } from "./SurfaceCard";
import styles from "./ProjectCard.module.css";

const PROJECT_TYPE_LABELS: Record<ProjectType, string> = {
  client: "Client project",
  concept: "Concept project",
  internal: "Internal project",
};

export interface ProjectCardProps {
  project: PublicProjectSummary;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const typeLabel = PROJECT_TYPE_LABELS[project.projectType] ?? "Project";

  return (
    <Link href={`/work/${project.slug}`} className={styles.cardLink}>
      <SurfaceCard interactive className={styles.card}>
        <div className={styles.media}>
          <div className={styles.badgeSlot}>
            <StatusBadge tone={project.projectType} label={typeLabel} />
          </div>
          {project.coverImageUrl ? (
            <Image
              src={project.coverImageUrl}
              alt={`${project.title} preview`}
              fill
              sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
              className={styles.image}
            />
          ) : (
            <div className={styles.mediaFallback} aria-hidden="true">
              <Layers size={28} strokeWidth={1.6} />
            </div>
          )}
        </div>
        <div className={styles.content}>
          <span className={styles.category}>{project.category}</span>
          <h3 className={styles.title}>{project.title}</h3>
          <p className={styles.summary}>{project.summary}</p>
          <span className={styles.footer}>
            View project
            <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
          </span>
        </div>
      </SurfaceCard>
    </Link>
  );
}
