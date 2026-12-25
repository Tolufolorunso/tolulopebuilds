import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Layers } from "lucide-react";
import { PROJECT_TYPE_LABELS } from "@/lib/config/projects";
import { sanitizeImageSrc } from "@/lib/config/site";
import type { PublicProjectSummary } from "@/lib/db/queries/public";
import { StatusBadge } from "./StatusBadge";
import { SurfaceCard } from "./SurfaceCard";
import styles from "./ProjectCard.module.css";

export interface ProjectCardProps {
  project: PublicProjectSummary;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const typeLabel = PROJECT_TYPE_LABELS[project.projectType] ?? "Project";
  const safeCoverSrc = sanitizeImageSrc(project.coverImageUrl);
  const isLocalCover = Boolean(safeCoverSrc && safeCoverSrc.startsWith("/"));

  return (
    <Link href={`/work/${project.slug}`} className={styles.cardLink}>
      <SurfaceCard interactive className={styles.card}>
        <div className={styles.media}>
          <div className={styles.badgeSlot}>
            <StatusBadge tone={project.projectType} label={typeLabel} />
          </div>
          {safeCoverSrc ? (
            isLocalCover ? (
              <Image
                src={safeCoverSrc}
                alt={`${project.title} preview`}
                fill
                sizes="(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
                className={styles.image}
              />
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={safeCoverSrc}
                alt={`${project.title} preview`}
                loading="lazy"
                className={styles.image}
              />
            )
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
