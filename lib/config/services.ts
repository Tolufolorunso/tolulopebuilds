import type { FaqItem } from "@/components/ui";

export type ServiceIconKey = "code" | "cog" | "bot" | "grid";

export interface ServiceEditorialDetails {
  iconKey: ServiceIconKey;
  relatedCategories?: string[];
  contactServiceOption: string;
  useCases: string[];
  audienceFit: string[];
  problemsIntro: string;
  problemsSolved: string[];
  faqs: FaqItem[];
}

export interface StaticServiceRecord extends ServiceEditorialDetails {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  deliverables: string[];
  displayOrder: number;
  imageSrc: string;
  imageAlt: string;
}

export const STATIC_SERVICES: StaticServiceRecord[] = [
  {
    id: "service-business-websites",
    slug: "business-websites",
    title: "Business Websites",
    shortDescription:
      "Professional websites and landing pages designed to build credibility and turn visitors into enquiries.",
    description:
      "We design and build clear, responsive websites for businesses, schools, NGOs, and organisations that need a reliable online presence and a straightforward way for prospective clients to get in touch.",
    deliverables: [
      "Professional business websites",
      "Landing pages and campaign pages",
      "School, NGO, and organisation websites",
      "Website redesigns and performance improvements",
      "Contact, enquiry, and lead-capture forms",
    ],
    displayOrder: 1,
    imageSrc: "/images/service-websites.jpg",
    imageAlt: "Clean responsive business website layout displayed on a laptop and smartphone at a sunlit studio desk",
    iconKey: "code",
    relatedCategories: ["Websites"],
    contactServiceOption: "Business website",
    useCases: ["Growing SMBs", "Schools", "NGOs"],
    audienceFit: [
      "Small & medium businesses",
      "Private schools & academies",
      "NGOs & foundations",
      "Independent consultants",
    ],
    problemsIntro:
      "A confusing or outdated website quietly costs enquiries. We focus on clarity, mobile usability, and a direct path from visitor to conversation.",
    problemsSolved: [
      "Visitors cannot quickly tell what your organisation offers or how to reach you.",
      "Pages feel dated, slow, or awkward to read and navigate on mobile phones.",
      "Enquiries arrive without enough context to qualify or respond promptly.",
      "Updating core services, programmes, or project highlights takes unnecessary manual effort.",
    ],
    faqs: [
      {
        question: "Do you offer fixed-price website packages?",
        answer:
          "No. Scope varies depending on the pages, integrations, and workflows you need. Share your goals first and we will agree on clear scope, deliverables, and cost before building begins.",
      },
      {
        question: "Will the website work properly on mobile phones?",
        answer:
          "Yes. Every layout is designed mobile-first and checked across phone, tablet, laptop, and desktop screen sizes.",
      },
      {
        question: "Can we review enquiries or update content after launch?",
        answer:
          "Yes. Where needed, websites can include a clean private dashboard so you can review enquiries and update key details without editing code.",
      },
    ],
  },
  {
    id: "service-website-business-automation",
    slug: "website-business-automation",
    title: "Website and Business Automation",
    shortDescription:
      "Streamlined enquiry, notification, and administrative workflows that cut down repetitive manual work.",
    description:
      "We connect website forms, internal dashboards, notifications, and everyday business tools so enquiries and administrative tasks move reliably without repetitive manual copy-pasting.",
    deliverables: [
      "Enquiry and lead-capture workflows",
      "Form-to-email or form-to-dashboard workflows",
      "Repetitive administrative task automation",
      "Notifications and follow-up workflows",
      "Integrations between business tools and websites",
    ],
    displayOrder: 2,
    imageSrc: "/images/service-automation.jpg",
    imageAlt: "Organized digital operations workspace with laptop and tablet displaying connected workflow cards",
    iconKey: "cog",
    relatedCategories: ["AI and automation"],
    contactServiceOption: "Website and business automation",
    useCases: ["Service teams", "Admissions", "Operations"],
    audienceFit: [
      "Service businesses",
      "School admissions teams",
      "Operations & admin staff",
      "Mission-led organisations",
    ],
    problemsIntro:
      "Manual copy-pasting between forms, emails, and spreadsheets slows down response times and lets enquiries slip through the cracks.",
    problemsSolved: [
      "Incoming website leads sit in scattered inboxes or chat threads without clear ownership.",
      "Staff spend hours repeating the same administrative updates across separate tools.",
      "Follow-up notifications and status tracking depend on memory instead of a dependable workflow.",
      "Your website and internal business tools do not talk to each other cleanly.",
    ],
    faqs: [
      {
        question: "Do we need to replace all of our existing tools?",
        answer:
          "Usually no. We start by understanding what already works in your day-to-day workflow and connect or streamline the bottlenecks instead of forcing unnecessary migrations.",
      },
      {
        question: "How do you decide what is worth automating?",
        answer:
          "We focus on repetitive, high-friction steps such as enquiry capture, routing, notifications, and structured reporting where reliability saves real staff time.",
      },
      {
        question: "Are automation projects fixed price?",
        answer:
          "No. Because integrations and operational workflows vary, we scope the exact workflow steps first and agree on deliverables and cost before implementation.",
      },
    ],
  },
  {
    id: "service-ai-solutions",
    slug: "ai-solutions",
    title: "AI Solutions",
    shortDescription:
      "Practical AI assistants and document workflows built around real customer and team needs.",
    description:
      "We build focused, grounded AI assistants and document workflows tailored to your real business knowledge, helping teams respond faster without vague or unreliable off-the-shelf chat widgets.",
    deliverables: [
      "AI chat assistants for customer enquiries",
      "Knowledge-based assistants for business information",
      "AI-assisted document and content workflows",
      "Practical AI integrations into existing business processes",
    ],
    displayOrder: 3,
    imageSrc: "/images/service-ai-solutions.jpg",
    imageAlt: "Founder reviewing structured document summaries beside a calm light-mode assistant interface on a laptop",
    iconKey: "bot",
    relatedCategories: ["AI and automation"],
    contactServiceOption: "AI assistant / chatbot",
    useCases: ["Support teams", "Consultants", "Founders"],
    audienceFit: [
      "Customer-facing businesses",
      "Schools answering routine enquiries",
      "Consultants & knowledge teams",
      "Founders building AI-assisted workflows",
    ],
    problemsIntro:
      "AI is only useful when it solves a concrete operational problem reliably. We build grounded assistants and workflows around your real business information.",
    problemsSolved: [
      "Teams repeatedly answer the same routine customer, parent, or partner questions.",
      "Useful business information is buried across documents, policies, and folders.",
      "Manual drafting, summarisation, or document triage creates daily bottlenecks.",
      "Off-the-shelf chat widgets give vague or inaccurate replies that hurt trust.",
    ],
    faqs: [
      {
        question: "Can an AI assistant be restricted to our own business information?",
        answer:
          "Yes. Knowledge-based assistants can be grounded in approved documents, policies, and service information with clear handoff paths to a human when needed.",
      },
      {
        question: "Will you recommend AI if simpler automation is better?",
        answer:
          "No. If a straightforward form, workflow, or database tool solves the problem more reliably and at lower ongoing cost, we will tell you honestly.",
      },
      {
        question: "How is scope agreed before building?",
        answer:
          "We review the exact questions, documents, or workflow steps you want supported, then agree on clear scope, guardrails, and deliverables before development starts.",
      },
    ],
  },
  {
    id: "service-web-mobile-applications",
    slug: "web-mobile-applications",
    title: "Web and Mobile Applications",
    shortDescription:
      "Custom web applications, portals, MVPs, and mobile apps engineered for maintainability.",
    description:
      "We architect and build custom web applications, internal dashboards, startup MVPs, and Android or cross-platform mobile apps backed by clean APIs and maintainable databases.",
    deliverables: [
      "Custom web applications",
      "Internal dashboards and portals",
      "MVPs for startups and founders",
      "Android and cross-platform mobile applications",
      "API and backend development",
    ],
    displayOrder: 4,
    imageSrc: "/images/service-web-mobile-apps.jpg",
    imageAlt: "Desktop monitor and smartphone showing matching light-mode web and mobile application layouts",
    iconKey: "grid",
    relatedCategories: ["Web applications", "Mobile applications"],
    contactServiceOption: "Web application",
    useCases: ["Startups", "Internal tools", "Portals"],
    audienceFit: [
      "Startups & founders",
      "Businesses needing internal dashboards",
      "Schools & member portals",
      "Teams outgrowing spreadsheets",
    ],
    problemsIntro:
      "When off-the-shelf software forces awkward workarounds or you are launching a focused digital product, custom software gives you a clean, maintainable foundation.",
    problemsSolved: [
      "Critical operations have outgrown spreadsheets, manual forms, and ad-hoc tools.",
      "Founders need a practical first version (MVP) built cleanly without over-engineering.",
      "Teams need a private portal or dashboard tailored to how their people actually work.",
      "Mobile users need a dependable Android or cross-platform application backed by a solid API.",
    ],
    faqs: [
      {
        question: "Can we start with a focused first release and expand later?",
        answer:
          "Yes. Starting with the core workflow keeps scope clear, gets real feedback faster, and lets us structure the architecture so later phases build cleanly on top.",
      },
      {
        question: "Do you handle both the interface and the backend database/API?",
        answer:
          "Yes. We design and build the user interface, backend APIs, authentication, and database structure as one coherent system.",
      },
      {
        question: "Do you publish fixed pricing for custom apps?",
        answer:
          "No. Custom web and mobile applications depend heavily on features, integrations, and user roles, so every project is scoped clearly before building begins.",
      },
    ],
  },
];

export function getStaticServices(): StaticServiceRecord[] {
  return STATIC_SERVICES;
}

export function getStaticServiceBySlug(slug: string): StaticServiceRecord | null {
  return STATIC_SERVICES.find((service) => service.slug === slug) ?? null;
}

export function getServiceEditorialDetails(slug: string): ServiceEditorialDetails {
  const matched = getStaticServiceBySlug(slug);
  if (matched) return matched;

  return {
    iconKey: "grid",
    contactServiceOption: "Other / Not sure yet",
    useCases: ["Businesses", "Organisations", "Founders"],
    audienceFit: ["Businesses", "Schools", "NGOs", "Founders"],
    problemsIntro:
      "Every engagement starts by clarifying the practical problem you want to solve and agreeing on a realistic scope before building begins.",
    problemsSolved: [
      "Unclear digital workflows that slow down staff or confuse visitors.",
      "Disconnected tools requiring manual follow-up and duplicated effort.",
      "Need for a dependable, maintainable solution tailored to real operational goals.",
    ],
    faqs: [
      {
        question: "How do we get started?",
        answer:
          "Use the project enquiry form to share what you are trying to build or improve. We will review the details and follow up to discuss scope and next steps.",
      },
      {
        question: "Do you publish fixed prices?",
        answer:
          "No. Every project is scoped around your actual goals and deliverables so there are no surprises once building begins.",
      },
    ],
  };
}
