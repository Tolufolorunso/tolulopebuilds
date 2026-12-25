import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { ThemeRegistry } from "@/components/layout/ThemeRegistry";
import { getSiteBaseUrl } from "@/lib/seo/metadata";
import { BRAND_COLORS } from "@/theme/brand";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const baseUrl = getSiteBaseUrl();

export const viewport: Viewport = {
  themeColor: BRAND_COLORS.primary,
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  ...(baseUrl ? { metadataBase: new URL(baseUrl) } : {}),
  title: {
    default: "Tolulopebuilds | Websites, Software & AI Solutions",
    template: "%s | Tolulopebuilds",
  },
  description:
    "Tolulopebuilds builds professional websites, workflow automation, practical AI solutions, and custom web and mobile applications that help businesses and organisations move forward.",
  applicationName: "Tolulopebuilds",
  keywords: [
    "Tolulopebuilds",
    "business websites",
    "web application development",
    "mobile application development",
    "business automation",
    "AI solutions",
    "digital solutions studio",
  ],
  authors: [{ name: "Tolulopebuilds" }],
  creator: "Tolulopebuilds",
  publisher: "Tolulopebuilds",
  openGraph: {
    title: "Tolulopebuilds | Websites, Software & AI Solutions",
    description:
      "Building Digital Solutions That Move Businesses Forward. Websites, business automation, practical AI solutions, and custom web and mobile applications.",
    siteName: "Tolulopebuilds",
    type: "website",
    locale: "en_US",
    ...(baseUrl ? { url: baseUrl } : {}),
  },
  twitter: {
    card: "summary_large_image",
    title: "Tolulopebuilds | Websites, Software & AI Solutions",
    description:
      "Websites, workflow automation, practical AI solutions, and custom web and mobile applications.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <ThemeRegistry>{children}</ThemeRegistry>
      </body>
    </html>
  );
}
