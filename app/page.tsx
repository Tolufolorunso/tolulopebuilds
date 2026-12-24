import { PublicShell } from "@/components/navigation";
import { Section, SectionHeader } from "@/components/layout";
import { AppButton } from "@/components/ui";

export default function Home() {
  return (
    <PublicShell>
      <Section tone="paper">
        <SectionHeader
          as="h1"
          eyebrow="Digital Solutions for Ambitious Businesses"
          title="We build digital solutions that move your business forward."
          description="From professional websites to custom applications and practical AI automation, Tolulopebuilds helps businesses and organisations work smarter, serve people better, and grow with technology."
        />
        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
          <AppButton variant="primary" href="/contact" showArrow>
            Start a Project
          </AppButton>
          <AppButton variant="secondary" href="/work">
            Explore Our Work
          </AppButton>
        </div>
      </Section>
    </PublicShell>
  );
}
