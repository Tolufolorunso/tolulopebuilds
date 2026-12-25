/**
 * Centralised brand palette constants mirroring theme/tokens.css
 * for server-rendered metadata routes (manifest, apple-icon, Open Graph, Twitter)
 * where CSS custom properties are unavailable.
 */
export const BRAND_COLORS = {
  ink: "#17152B",
  inkSoft: "#39364F",
  muted: "#6B687C",
  paper: "#FFFFFF",
  surface: "#F7F6FB",
  border: "#E8E5F0",
  primary: "#6554D9",
  primaryHover: "#5140C4",
  primaryLight: "#BD7BFF",
  primarySoft: "#F0EDFF",
} as const;
