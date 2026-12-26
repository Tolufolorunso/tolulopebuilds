export interface NavLink {
  label: string;
  href: string;
}

export interface ServiceNavItem {
  label: string;
  slug: string;
  href: string;
}

export interface SocialLink {
  label: string;
  href: string;
}

export interface PublicSiteConfig {
  studioName: string;
  tagline: string;
  shortDescription: string;
  primaryCta: NavLink;
  mainNav: NavLink[];
  serviceLinks: ServiceNavItem[];
  legalLinks: NavLink[];
  contactEmail: string | null;
  whatsappUrl: string | null;
  socialLinks: SocialLink[];
}

export const MAIN_NAV_LINKS: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "AI Solutions", href: "/services/ai-solutions" },
  { label: "Services", href: "/services" },
  { label: "Solutions", href: "/solutions" },
  { label: "Our Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const OFFICIAL_SERVICE_LINKS: ServiceNavItem[] = [
  {
    label: "Business Websites",
    slug: "business-websites",
    href: "/services/business-websites",
  },
  {
    label: "Website and Business Automation",
    slug: "website-business-automation",
    href: "/services/website-business-automation",
  },
  {
    label: "AI Solutions",
    slug: "ai-solutions",
    href: "/services/ai-solutions",
  },
  {
    label: "Web and Mobile Applications",
    slug: "web-mobile-applications",
    href: "/services/web-mobile-applications",
  },
];

export const LEGAL_LINKS: NavLink[] = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];

export function sanitizeEmail(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) ? trimmed : null;
}

export function buildWhatsappUrl(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  const digits = trimmed.replace(/[^\d]/g, "");
  // International phone numbers under E.164 contain between 8 and 15 digits.
  if (digits.length < 8 || digits.length > 15) return null;
  return `https://wa.me/${digits}`;
}

export function sanitizeHttpsUrl(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" ? parsed.toString() : null;
  } catch {
    return null;
  }
}

export function sanitizeImageSrc(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  if (
    trimmed.startsWith("/") &&
    !trimmed.startsWith("//") &&
    !trimmed.startsWith("/\\")
  ) {
    return trimmed;
  }
  return sanitizeHttpsUrl(trimmed);
}

/**
 * Reads only non-secret public studio configuration from environment variables.
 * Unset or invalid contact, WhatsApp, and social values return null / empty arrays
 * so the site never renders placeholder links or fake phone numbers.
 */
export function getPublicSiteConfig(): PublicSiteConfig {
  const socialLinks: SocialLink[] = [];
  const candidates: Array<{ label: string; raw: string | undefined }> = [
    { label: "LinkedIn", raw: process.env.SOCIAL_LINKEDIN_URL },
    { label: "X", raw: process.env.SOCIAL_X_URL },
    { label: "GitHub", raw: process.env.SOCIAL_GITHUB_URL },
    { label: "Instagram", raw: process.env.SOCIAL_INSTAGRAM_URL },
  ];

  for (const candidate of candidates) {
    const href = sanitizeHttpsUrl(candidate.raw);
    if (href) {
      socialLinks.push({ label: candidate.label, href });
    }
  }

  return {
    studioName: "Tolulopebuilds",
    tagline: "Building Digital Solutions That Move Businesses Forward",
    shortDescription:
      "A founder-led digital solutions studio building practical websites, custom applications, and business automation.",
    primaryCta: { label: "Start a Project", href: "/contact" },
    mainNav: MAIN_NAV_LINKS,
    serviceLinks: OFFICIAL_SERVICE_LINKS,
    legalLinks: LEGAL_LINKS,
    contactEmail: sanitizeEmail(process.env.ADMIN_CONTACT_EMAIL),
    whatsappUrl: buildWhatsappUrl(process.env.WHATSAPP_NUMBER),
    socialLinks,
  };
}
