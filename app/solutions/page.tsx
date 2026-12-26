import Image from "next/image";
import { Check } from "lucide-react";
import { PageContainer, PageHero, Section } from "@/components/layout";
import {
  EditorialReveal,
  HoverLift,
  ParallaxLayer,
  ScrollProgressBar,
} from "@/components/motion";
import { PublicShell } from "@/components/navigation";
import { CtaBannerSection } from "@/components/sections";
import { JsonLd } from "@/components/seo/JsonLd";
import { AppButton, SurfaceCard } from "@/components/ui";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";
import styles from "./solutions.module.css";

export const metadata = buildPageMetadata({
  title: "Solutions",
  description:
    "See how Tolulopebuilds helps businesses, schools, NGOs, and startups solve practical website, workflow automation, AI, and application challenges.",
  path: "/solutions",
});

interface AudienceSolution {
  id: string;
  navLabel: string;
  eyebrow: string;
  heading: string;
  challenge: string;
  benefit: string;
  imageSrc: string;
  imageAlt: string;
  examples: string[];
  serviceLinks: Array<{ label: string; href: string }>;
  ctaLabel: string;
  ctaServiceParam: string;
}

const AUDIENCE_SOLUTIONS: AudienceSolution[] = [
  {
    id: "businesses",
    navLabel: "Businesses",
    eyebrow: "Small & Medium Businesses",
    heading: "Turn online visits into organised enquiries",
    challenge:
      "Many growing businesses rely on outdated pages, scattered chat messages, and manual follow-ups that make it hard to track incoming leads.",
    benefit:
      "Likely benefit: a clearer online presence and less time lost chasing enquiry details manually.",
    imageSrc: "/images/audience-businesses.jpg",
    imageAlt: "Business professionals reviewing digital workflows in a bright office",
    examples: [
      "Credible service website with structured enquiry capture",
      "Form-to-dashboard lead tracking and follow-up reminders",
      "AI enquiry assistant answering common pre-sale questions",
    ],
    serviceLinks: [
      { label: "Business Websites", href: "/services/business-websites" },
      {
        label: "Business Automation",
        href: "/services/website-business-automation",
      },
    ],
    ctaLabel: "Discuss a business project",
    ctaServiceParam: "Business website",
  },
  {
    id: "schools",
    navLabel: "Schools & Education",
    eyebrow: "Schools & Education",
    heading: "Make information and admissions easier for families",
    challenge:
      "Schools often answer the same admissions questions repeatedly across phone and email while managing paper-heavy forms and announcements.",
    benefit:
      "Likely benefit: better first impressions for parents and fewer repetitive administrative interruptions.",
    imageSrc: "/images/audience-schools.jpg",
    imageAlt: "Teacher guiding students at wooden desks with notebooks and a laptop in a bright sunlit classroom",
    examples: [
      "Clear school website covering programmes, calendar, and admissions",
      "Structured online enquiry and admissions intake workflows",
      "Focused internal portals and digital tools for staff or parents",
    ],
    serviceLinks: [
      { label: "Business Websites", href: "/services/business-websites" },
      {
        label: "Web & Mobile Apps",
        href: "/services/web-mobile-applications",
      },
    ],
    ctaLabel: "Discuss a school project",
    ctaServiceParam: "Business website",
  },
  {
    id: "ngos",
    navLabel: "NGOs & Foundations",
    eyebrow: "NGOs & Foundations",
    heading: "Communicate programmes clearly and stay organised",
    challenge:
      "Mission-led teams need partners, volunteers, and beneficiaries to trust what they do, without spending hours wrangling spreadsheets and intake forms.",
    benefit:
      "Likely benefit: stronger credibility with partners and smoother programme intake workflows.",
    imageSrc: "/images/audience-ngos.jpg",
    imageAlt: "Community coordinators with a tablet and clipboard talking with local members during field outreach",
    examples: [
      "Clean organisation website highlighting programmes and initiatives",
      "Volunteer, partnership, and enquiry forms routed cleanly",
      "Document and reporting workflows that reduce manual compilation",
    ],
    serviceLinks: [
      { label: "Business Websites", href: "/services/business-websites" },
      {
        label: "Automation",
        href: "/services/website-business-automation",
      },
    ],
    ctaLabel: "Discuss an NGO project",
    ctaServiceParam: "Website and business automation",
  },
  {
    id: "startups",
    navLabel: "Startups & Founders",
    eyebrow: "Startups, Founders & Consultants",
    heading: "Turn an idea into a focused, maintainable product",
    challenge:
      "Early-stage founders and independent consultants need clear scope, reliable execution, and technology that can grow without unnecessary complexity.",
    benefit:
      "Likely benefit: a faster path to a working launch with clean code you can build on later.",
    imageSrc: "/images/audience-startups.jpg",
    imageAlt: "Startup founder sketching product architecture next to a laptop",
    examples: [
      "Web app MVPs and cross-platform mobile applications",
      "API and backend development built for future iteration",
      "Practical AI integrations inside existing client workflows",
    ],
    serviceLinks: [
      {
        label: "Web & Mobile Apps",
        href: "/services/web-mobile-applications",
      },
      { label: "AI Solutions", href: "/services/ai-solutions" },
    ],
    ctaLabel: "Discuss a product idea",
    ctaServiceParam: "Web application",
  },
];

export default function SolutionsPage() {
  return (
    <PublicShell>
      <ScrollProgressBar />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Solutions", path: "/solutions" },
        ])}
      />

      <PageHero
        eyebrow="Solutions"
        title="Digital solutions shaped for how your organisation works"
        description="We work with businesses, schools, NGOs, and founders facing different day-to-day bottlenecks, keeping every solution grounded in real operational needs."
      />

      <div className={styles.anchorBar}>
        <PageContainer>
          <nav className={styles.pillNav} aria-label="Audience sections">
            {AUDIENCE_SOLUTIONS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={styles.pillLink}
              >
                {item.navLabel}
              </a>
            ))}
          </nav>
        </PageContainer>
      </div>

      {AUDIENCE_SOLUTIONS.map((item, index) => {
        const isSurface = index % 2 === 1;
        const contactHref = `/contact?service=${encodeURIComponent(item.ctaServiceParam)}`;

        return (
          <Section
            key={item.id}
            id={item.id}
            tone={isSurface ? "surface" : "paper"}
            bordered={isSurface}
          >
            <div className={styles.solutionGrid}>
              <EditorialReveal
                direction={isSurface ? "right" : "left"}
                distance={20}
                className={isSurface ? styles.reverseCopy : undefined}
              >
                <span className={styles.eyebrow}>{item.eyebrow}</span>
                <h2 className={styles.heading}>{item.heading}</h2>
                <p className={styles.lead}>{item.challenge}</p>
                <div className={styles.benefitBox}>{item.benefit}</div>
                <div className={styles.serviceLinks}>
                  {item.serviceLinks.map((link) => (
                    <AppButton
                      key={link.href}
                      variant="text"
                      href={link.href}
                      showArrow
                    >
                      {link.label}
                    </AppButton>
                  ))}
                </div>
              </EditorialReveal>

              <EditorialReveal
                direction={isSurface ? "left" : "right"}
                distance={20}
                delay={0.08}
                className={isSurface ? styles.reversePanel : undefined}
              >
                <HoverLift>
                  <SurfaceCard
                    tone={isSurface ? "paper" : "surface"}
                    footer={
                      <AppButton
                        variant="primary"
                        pill
                        href={contactHref}
                        showArrow
                      >
                        {item.ctaLabel}
                      </AppButton>
                    }
                  >
                    <div className={styles.panelMedia}>
                      <ParallaxLayer offset={12} scaleRange={[1.02, 1.06]}>
                        <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 10" }}>
                          <Image
                            src={item.imageSrc}
                            alt={item.imageAlt}
                            fill
                            sizes="(max-width: 959px) 100vw, 44vw"
                            className={styles.panelImage}
                          />
                        </div>
                      </ParallaxLayer>
                    </div>
                    <h3 className={styles.panelHeading}>Practical examples</h3>
                    <ul className={styles.checkList}>
                      {item.examples.map((example) => (
                        <li key={example} className={styles.checkItem}>
                          <Check
                            size={16}
                            strokeWidth={2.2}
                            className={styles.checkIcon}
                            aria-hidden="true"
                          />
                          <span>{example}</span>
                        </li>
                      ))}
                    </ul>
                  </SurfaceCard>
                </HoverLift>
              </EditorialReveal>
            </div>
          </Section>
        );
      })}

      <CtaBannerSection />
    </PublicShell>
  );
}
