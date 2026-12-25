import { Suspense } from "react";
import { PublicShell } from "@/components/navigation";
import { Section, SectionHeader } from "@/components/layout";
import { StateView } from "@/components/ui";
import {
  CapabilityStrip,
  CtaBannerSection,
  HeroSection,
  ProcessTimelineSection,
  SelectedWorkSection,
  ServicesSection,
  WhoWeHelpSection,
  WhyUsSection,
} from "@/components/sections";

function ServicesFallback() {
  return (
    <Section id="services" tone="paper">
      <SectionHeader
        title="Our Core Services"
        description="Practical digital solutions shaped around your business goals."
      />
      <StateView variant="loading" title="Loading services..." />
    </Section>
  );
}

function WorkFallback() {
  return (
    <Section id="work" tone="paper">
      <SectionHeader
        title="Selected Work"
        description="Published projects from our studio catalogue, honestly labelled by type."
      />
      <StateView variant="loading" title="Loading selected work..." />
    </Section>
  );
}

export default function Home() {
  return (
    <PublicShell>
      <HeroSection />
      <CapabilityStrip />
      <Suspense fallback={<ServicesFallback />}>
        <ServicesSection />
      </Suspense>
      <WhoWeHelpSection />
      <Suspense fallback={<WorkFallback />}>
        <SelectedWorkSection />
      </Suspense>
      <WhyUsSection />
      <ProcessTimelineSection />
      <CtaBannerSection />
    </PublicShell>
  );
}
