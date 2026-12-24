import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ThemeRegistry } from "@/components/layout/ThemeRegistry";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Tolulopebuilds | Websites, Software & AI Solutions",
  description:
    "Tolulopebuilds builds professional websites, custom applications, and practical AI solutions that help businesses and organisations move forward.",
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
