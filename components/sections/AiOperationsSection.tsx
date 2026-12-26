import Image from "next/image";
import {
  BookOpenCheck,
  FileText,
  Inbox,
  MailCheck,
  ShieldCheck,
} from "lucide-react";
import { Section, SectionHeader } from "@/components/layout";
import {
  EditorialReveal,
  HoverLift,
  ParallaxLayer,
  StaggerGroup,
  StaggerItem,
} from "@/components/motion";
import { AppButton, SurfaceCard } from "@/components/ui";
import styles from "./AiOperationsSection.module.css";

const AI_WORKFLOWS = [
  {
    icon: Inbox,
    title: "Inbound enquiry triage",
    description:
      "Capture project or admissions requests cleanly, categorize what the visitor needs, and route structured summaries straight to your team.",
  },
  {
    icon: BookOpenCheck,
    title: "Knowledge-grounded FAQ assistants",
    description:
      "Answer routine customer, parent, or partner questions strictly from your approved documents and policies, with clear handoff to a person.",
  },
  {
    icon: FileText,
    title: "Document summarisation & intake",
    description:
      "Turn lengthy submissions, proposals, or PDF briefs into concise structured notes so staff spend less time copying details manually.",
  },
  {
    icon: MailCheck,
    title: "Draft replies with human approval",
    description:
      "Prepare clear first-draft email or WhatsApp follow-ups tailored to each enquiry, always reviewed and sent by you.",
  },
] as const;

export function AiOperationsSection() {
  return (
    <Section id="practical-ai" tone="surface" bordered>
      <EditorialReveal direction="up" distance={20}>
        <SectionHeader
          eyebrow="Practical AI"
          title="Practical AI for Everyday Operations"
          description="Focused assistants and structured workflows grounded in your real business information, built to remove repetitive admin without hype."
        />
      </EditorialReveal>

      <div className={styles.layout}>
        <EditorialReveal direction="left" distance={22} className={styles.visualCol}>
          <div className={styles.mediaFrame}>
            <ParallaxLayer offset={16} scaleRange={[1, 1.04]}>
              <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 10" }}>
                <Image
                  src="/images/service-ai-solutions.jpg"
                  alt="Founder reviewing structured assistant summaries and notebooks at a sunlit studio desk"
                  fill
                  sizes="(max-width: 1023px) 100vw, 46vw"
                  className={styles.mediaImage}
                />
              </div>
            </ParallaxLayer>
          </div>
          <div className={styles.mediaCaption}>
            <ShieldCheck
              size={18}
              strokeWidth={2}
              className={styles.captionIcon}
              aria-hidden="true"
            />
            <span>
              We recommend AI only where it outperforms simpler forms or
              automation, with clear guardrails and human review built into
              every workflow.
            </span>
          </div>
        </EditorialReveal>

        <div>
          <StaggerGroup staggerDelay={0.08} className={styles.workflowGrid}>
            {AI_WORKFLOWS.map((item) => {
              const Icon = item.icon;
              return (
                <StaggerItem key={item.title} y={16}>
                  <HoverLift y={-4}>
                    <SurfaceCard tone="paper" className={styles.workflowCard}>
                      <div className={styles.iconWrap}>
                        <Icon size={20} strokeWidth={1.9} aria-hidden="true" />
                      </div>
                      <h3 className={styles.cardTitle}>{item.title}</h3>
                      <p className={styles.cardBody}>{item.description}</p>
                    </SurfaceCard>
                  </HoverLift>
                </StaggerItem>
              );
            })}
          </StaggerGroup>

          <EditorialReveal direction="up" delay={0.2}>
            <div className={styles.actions}>
              <AppButton
                variant="primary"
                pill
                href="/services/ai-solutions"
                showArrow
              >
                Explore AI Solutions
              </AppButton>
              <AppButton
                variant="secondary"
                pill
                href="/contact?service=AI%20assistant%20%2F%20chatbot"
              >
                Discuss an AI Workflow
              </AppButton>
            </div>
          </EditorialReveal>
        </div>
      </div>
    </Section>
  );
}
