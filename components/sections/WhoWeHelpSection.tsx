import Image from "next/image";
import { Section, SectionHeader } from "@/components/layout";
import { EditorialReveal, HoverLift } from "@/components/motion";
import { AppButton } from "@/components/ui";
import styles from "./WhoWeHelpSection.module.css";

interface AudienceItem {
  id: "businesses" | "schools" | "ngos" | "startups";
  title: string;
  subtitle: string;
  href: string;
  imageAlt: string;
  defaultImageSrc: string;
}

export interface WhoWeHelpSectionProps {
  images?: Partial<Record<"businesses" | "schools" | "ngos" | "startups", string>>;
}

const AUDIENCES: AudienceItem[] = [
  {
    id: "businesses",
    title: "Businesses",
    subtitle: "Grow your business online",
    href: "/solutions#businesses",
    imageAlt: "Business professionals collaborating around a laptop in a bright office",
    defaultImageSrc: "/images/audience-businesses.jpg",
  },
  {
    id: "schools",
    title: "Schools & Education",
    subtitle: "Modernise your school",
    href: "/solutions#schools",
    imageAlt: "Teacher guiding students at wooden desks with notebooks and a laptop in a bright sunlit classroom",
    defaultImageSrc: "/images/audience-schools.jpg",
  },
  {
    id: "ngos",
    title: "NGOs & Foundations",
    subtitle: "Strengthen your mission",
    href: "/solutions#ngos",
    imageAlt: "Community coordinators with a tablet and clipboard talking with local members during field outreach",
    defaultImageSrc: "/images/audience-ngos.jpg",
  },
  {
    id: "startups",
    title: "Startups & Founders",
    subtitle: "Build and launch faster",
    href: "/solutions#startups",
    imageAlt: "Startup founder planning a new digital product on a bright desk",
    defaultImageSrc: "/images/audience-startups.jpg",
  },
];

export function WhoWeHelpSection({ images }: WhoWeHelpSectionProps) {
  return (
    <Section id="solutions" tone="surface" bordered>
      <EditorialReveal direction="up" distance={20}>
        <SectionHeader
          align="center"
          title="Who We Help"
          description="Tailored digital solutions across businesses and organisations."
        />
      </EditorialReveal>

      <div className={styles.grid}>
        {AUDIENCES.map((item, index) => {
          const src = images?.[item.id] ?? item.defaultImageSrc;

          return (
            <EditorialReveal
              key={item.id}
              direction="scale"
              delay={index * 0.08}
            >
              <HoverLift y={-6}>
                <article className={styles.card}>
                  <div className={styles.media}>
                    <Image
                      src={src}
                      alt={item.imageAlt}
                      fill
                      sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
                      className={styles.mediaContent}
                    />
                  </div>
                  <div className={styles.body}>
                    <div className={styles.copy}>
                      <h3 className={styles.title}>{item.title}</h3>
                      <p className={styles.subtitle}>{item.subtitle}</p>
                    </div>
                    <AppButton
                      variant="icon"
                      href={item.href}
                      ariaLabel={`Explore solutions for ${item.title}`}
                      sx={{ width: 44, height: 44 }}
                    />
                  </div>
                </article>
              </HoverLift>
            </EditorialReveal>
          );
        })}
      </div>
    </Section>
  );
}
