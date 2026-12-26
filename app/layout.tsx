import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { ThemeRegistry } from "@/components/layout/ThemeRegistry";
import { getCachedPublicSiteMetadata } from "@/lib/config/site-settings";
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

export async function generateMetadata(): Promise<Metadata> {
  const siteMeta = await getCachedPublicSiteMetadata();

  return {
    ...(baseUrl ? { metadataBase: new URL(baseUrl) } : {}),
    title: {
      default: siteMeta.defaultMetaTitle,
      template: `%s | ${siteMeta.studioName}`,
    },
    description: siteMeta.defaultMetaDescription,
    applicationName: siteMeta.studioName,
    keywords: [
      "Tolulopebuilds",
      "business websites",
      "web application development",
      "mobile application development",
      "business automation",
      "AI solutions",
      "digital solutions studio",
    ],
    authors: [{ name: siteMeta.studioName }],
    creator: siteMeta.studioName,
    publisher: siteMeta.studioName,
    openGraph: {
      title: siteMeta.defaultMetaTitle,
      description: siteMeta.defaultMetaDescription,
      siteName: siteMeta.studioName,
      type: "website",
      locale: "en_US",
      ...(baseUrl ? { url: baseUrl } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: siteMeta.defaultMetaTitle,
      description: siteMeta.defaultMetaDescription,
    },
  };
}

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
