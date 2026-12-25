import { Suspense } from "react";
import { PublicShell } from "@/components/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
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
import {
  buildOrganizationJsonLd,
  buildWebsiteJsonLd,
} from "@/lib/seo/structured-data";

export default function Home() {
  return (
    <PublicShell>
      <JsonLd data={[buildOrganizationJsonLd(), buildWebsiteJsonLd()]} />
      <HeroSection />
      <CapabilityStrip />
      <ServicesSection />
      <WhoWeHelpSection />
      <Suspense fallback={null}>
        <SelectedWorkSection />
      </Suspense>
      <WhyUsSection />
      <ProcessTimelineSection />
      <CtaBannerSection />
    </PublicShell>
  );
}
