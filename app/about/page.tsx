import Image from "next/image";
import { Check, Compass, Layers, ShieldCheck, Wrench } from "lucide-react";
import { PageHero, Section, SectionHeader } from "@/components/layout";
import {
  EditorialReveal,
  HoverLift,
  ParallaxLayer,
  ScrollProgressBar,
  StaggerGroup,
  StaggerItem,
} from "@/components/motion";
import { PublicShell } from "@/components/navigation";
import {
  CtaBannerSection,
  ProcessTimelineSection,
} from "@/components/sections";
import { JsonLd } from "@/components/seo/JsonLd";
import { AppButton, SurfaceCard } from "@/components/ui";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";
import styles from "./about.module.css";

export const metadata = buildPageMetadata({
  title: "About",
  description:
    "Learn about Tolulopebuilds, a founder-led digital solutions studio building practical websites, custom applications, and business automation.",
  path: "/about",
});

const STUDIO_PRINCIPLES = [
  {
    icon: <Compass size={20} strokeWidth={1.8} />,
    title: "Problem-first scoping",
    description:
      "Every build starts with the operational or customer problem you need solved, not unnecessary features or trend-driven complexity.",
  },
  {
    icon: <Layers size={20} strokeWidth={1.8} />,
    title: "Maintainable architecture",
    description:
      "Websites, APIs, and databases are structured cleanly so your digital tools remain dependable and straightforward to update over time.",
  },
  {
    icon: <ShieldCheck size={20} strokeWidth={1.8} />,
    title: "Honest communication",
    description:
      "You speak directly with the person planning and building the work. Scope, tradeoffs, and timelines are discussed openly before development starts.",
  },
  {
    icon: <Wrench size={20} strokeWidth={1.8} />,
    title: "Practical technology choices",
    description:
      "Whether a project calls for a clean website, workflow automation, a grounded AI assistant, or a custom app, we pick tools that fit the job.",
  },
];

const FOCUS_AREAS = [
  "Professional business, school, and NGO websites that make it easy for visitors to enquire",
  "Workflow automation that connects forms, notifications, and internal tools",
  "Practical AI assistants grounded in real business information and customer questions",
  "Custom web applications, portals, MVPs, and mobile apps built for real-world use",
];

export default function AboutPage() {
  return (
    <PublicShell>
      <ScrollProgressBar />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ])}
      />

      <PageHero
        eyebrow="About Tolulopebuilds"
        title="A founder-led studio focused on useful, dependable software"
        description="Building Digital Solutions That Move Businesses Forward. We partner directly with businesses, schools, NGOs, and founders to build practical websites, automation workflows, AI solutions, and custom applications."
        actions={
          <>
            <AppButton variant="primary" pill href="/contact" showArrow>
              Start a Project
            </AppButton>
            <AppButton variant="secondary" pill href="/services">
              Explore Services
            </AppButton>
          </>
        }
      />

      <Section tone="paper">
        <div className={styles.introGrid}>
          <EditorialReveal direction="left" distance={18}>
            <h2 className={styles.sectionTitle}>Why Tolulopebuilds exists</h2>
            <div className={styles.prose}>
              <p className={styles.paragraph}>
                Many growing organisations run into the same digital bottlenecks:
                a website that does not clearly explain what they offer, manual
                enquiry follow-ups scattered across chats and spreadsheets, or
                daily workflows that have outgrown off-the-shelf templates.
              </p>
              <p className={styles.paragraph}>
                Tolulopebuilds was created to bridge that gap with clear,
                well-built digital products. Because the studio is founder-led,
                there are no layers of handoffs between initial conversations and
                implementation. The same careful attention goes into understanding
                your goals, agreeing on scope, and delivering clean, usable work.
              </p>
              <p className={styles.paragraph}>
                We do not believe in inflated claims or one-size-fits-all
                packages. Each engagement is scoped around what your organisation
                actually needs now, with room to grow when you are ready.
              </p>
            </div>
          </EditorialReveal>

          <EditorialReveal direction="right" distance={18} delay={0.08}>
            <SurfaceCard tone="surface">
              <div className={styles.studioMedia}>
                <ParallaxLayer offset={14} scaleRange={[1.02, 1.06]}>
                  <div style={{ position: "relative", width: "100%", aspectRatio: "4 / 3" }}>
                    <Image
                      src="/images/studio-workspace.jpg"
                      alt="Tolulopebuilds minimalist digital engineering workspace"
                      fill
                      sizes="(max-width: 959px) 100vw, 40vw"
                      className={styles.studioImage}
                    />
                  </div>
                </ParallaxLayer>
              </div>
              <h3 className={styles.asideTitle}>What we focus on</h3>
              <ul className={styles.checkList}>
                {FOCUS_AREAS.map((item) => (
                  <li key={item} className={styles.checkItem}>
                    <Check
                      size={16}
                      strokeWidth={2.2}
                      className={styles.checkIcon}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </SurfaceCard>
          </EditorialReveal>
        </div>
      </Section>

      <Section tone="surface" bordered>
        <SectionHeader
          title="How we approach every project"
          description="Straightforward standards that guide design, engineering, and client communication."
        />
        <StaggerGroup staggerDelay={0.08} className={styles.principlesGrid}>
          {STUDIO_PRINCIPLES.map((item) => (
            <StaggerItem key={item.title} y={16}>
              <HoverLift>
                <SurfaceCard tone="paper" icon={item.icon}>
                  <h3 className={styles.cardTitle}>{item.title}</h3>
                  <p className={styles.cardBody}>{item.description}</p>
                </SurfaceCard>
              </HoverLift>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </Section>

      <ProcessTimelineSection />

      <CtaBannerSection />
    </PublicShell>
  );
}
