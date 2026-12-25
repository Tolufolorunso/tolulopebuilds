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

const SERVICE_DETAILS_BY_SLUG: Record<string, ServiceEditorialDetails> = {
  "business-websites": {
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
  "website-business-automation": {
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
  "ai-solutions": {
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
  "web-mobile-applications": {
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
};

const FALLBACK_SERVICE_DETAILS: ServiceEditorialDetails = {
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

export function getServiceEditorialDetails(
  slug: string
): ServiceEditorialDetails {
  return SERVICE_DETAILS_BY_SLUG[slug] ?? FALLBACK_SERVICE_DETAILS;
}
