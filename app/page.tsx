import { Suspense } from "react";
import { ScrollProgressBar } from "@/components/motion";
import { PublicShell } from "@/components/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  AiOperationsSection,
  AiSolutionFinder,
  CapabilityStrip,
  CtaBannerSection,
  HeroSection,
  ProcessTimelineSection,
  SelectedWorkSection,
  ServicesSection,
  WhoWeHelpSection,
  WhyUsSection,
} from "@/components/sections";
import { getCachedPublicSiteConfig } from "@/lib/config/site-settings";
import {
  buildOrganizationJsonLd,
  buildWebsiteJsonLd,
} from "@/lib/seo/structured-data";

export default async function Home() {
  const siteConfig = await getCachedPublicSiteConfig();

  return (
    <PublicShell>
      <ScrollProgressBar />
      <JsonLd
        data={[
          buildOrganizationJsonLd(siteConfig),
          buildWebsiteJsonLd(siteConfig),
        ]}
      />
      <HeroSection />
      <CapabilityStrip />
      <ServicesSection />
      <AiOperationsSection />
      <AiSolutionFinder tone="paper" />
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
