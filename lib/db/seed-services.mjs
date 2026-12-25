import { Pool } from "pg";

/**
 * Idempotent seed for ONLY the four official studio service categories defined
 * in TOLULOPEBUILDS_WEBSITE_GUIDE.md Section 1.3.
 * Never seeds mockup projects, fake enquiries, or placeholder records.
 */
const OFFICIAL_SERVICES = [
  {
    title: "Business Websites",
    slug: "business-websites",
    shortDescription:
      "Professional websites and landing pages designed to build credibility and turn visitors into enquiries.",
    description:
      "We design and build clear, responsive websites for businesses, schools, NGOs, and organisations that need a reliable online presence and a straightforward way for people to get in touch.",
    deliverables: [
      "Professional business websites",
      "Landing pages and campaign pages",
      "School, NGO, and organisation websites",
      "Website redesigns and performance improvements",
      "Contact, enquiry, and lead-capture forms",
    ],
    displayOrder: 1,
  },
  {
    title: "Website and Business Automation",
    slug: "website-business-automation",
    shortDescription:
      "Streamlined enquiry, notification, and administrative workflows that cut down repetitive manual work.",
    description:
      "We connect websites with your everyday business tools so enquiries are captured reliably, follow-ups happen on time, and teams spend less energy on repetitive admin tasks.",
    deliverables: [
      "Enquiry and lead-capture workflows",
      "Form-to-email or form-to-dashboard workflows",
      "Repetitive administrative task automation",
      "Notifications and follow-up workflows",
      "Integrations between business tools and websites",
    ],
    displayOrder: 2,
  },
  {
    title: "AI Solutions",
    slug: "ai-solutions",
    shortDescription:
      "Practical AI assistants and document workflows built around real customer and team needs.",
    description:
      "We apply AI where it delivers measurable day-to-day usefulness, from answering common customer enquiries to helping teams organise and act on business information.",
    deliverables: [
      "AI chat assistants for customer enquiries",
      "Knowledge-based assistants for business information",
      "AI-assisted document and content workflows",
      "Practical AI integrations into existing business processes",
    ],
    displayOrder: 3,
  },
  {
    title: "Web and Mobile Application Development",
    slug: "web-mobile-applications",
    shortDescription:
      "Custom web applications, portals, MVPs, and mobile apps engineered for maintainability.",
    description:
      "When off-the-shelf software falls short, we build focused web and mobile applications, internal dashboards, and backend APIs shaped around how your organisation actually operates.",
    deliverables: [
      "Custom web applications",
      "Internal dashboards and portals",
      "MVPs for startups and founders",
      "Android and cross-platform mobile applications",
      "API and backend development",
    ],
    displayOrder: 4,
  },
];

async function main() {
  const connectionString = process.env.DIRECT_URL?.trim() || process.env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error("Missing DIRECT_URL or DATABASE_URL.");
  }

  const pool = new Pool({ connectionString, max: 1 });
  try {
    let inserted = 0;
    for (const service of OFFICIAL_SERVICES) {
      const result = await pool.query(
        `INSERT INTO services (title, slug, short_description, description, deliverables, is_visible, display_order)
         VALUES ($1, $2, $3, $4, $5::jsonb, true, $6)
         ON CONFLICT (slug) DO NOTHING`,
        [
          service.title,
          service.slug,
          service.shortDescription,
          service.description,
          JSON.stringify(service.deliverables),
          service.displayOrder,
        ]
      );
      inserted += result.rowCount ?? 0;
    }
    const { rows } = await pool.query("SELECT count(*)::int AS count FROM services");
    console.log(`Seed complete. Inserted: ${inserted}. Total services: ${rows[0].count}.`);
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error("Failed to seed services:", error instanceof Error ? error.message : "Unknown error");
  process.exit(1);
});
