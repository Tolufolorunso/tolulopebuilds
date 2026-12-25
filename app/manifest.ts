import type { MetadataRoute } from "next";
import { BRAND_COLORS } from "@/theme/brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Tolulopebuilds",
    short_name: "Tolulopebuilds",
    description:
      "Building Digital Solutions That Move Businesses Forward. Websites, workflow automation, practical AI solutions, and custom web and mobile applications.",
    start_url: "/",
    display: "standalone",
    background_color: BRAND_COLORS.paper,
    theme_color: BRAND_COLORS.primary,
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
