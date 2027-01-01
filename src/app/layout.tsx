import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteNavigation, SiteFooter } from "@/components/site-navigation";
import ScrollMotion from "@/components/scroll-motion";
import ThemeSwitcher from "@/components/theme-switcher";
import InteractionSprinkles from "@/components/interaction-sprinkles";
import LiquidGlassMotion from "@/components/liquid-glass-motion";
import CursorStudio from "@/components/cursor-studio";
import ThreeDPageAtmosphere from "@/components/three-d-page-atmosphere";
import UniverseToggle from "@/components/universe-toggle";
import IconInfinityInteraction from "@/components/icon-infinity-interaction";
import GoogleLanguageSelector from "@/components/google-language-selector";
import "./globals.css";
import "./mobile-polish.css";
import "./premium-design.css";
import "./typography-system.css";

function getMetadataBase(): URL | undefined {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://r-alpha-global-website.vercel.app";
  if (!configuredUrl) return undefined;

  try {
    const url = new URL(configuredUrl);
    if (url.protocol !== "https:" && url.protocol !== "http:") return undefined;
    return url;
  } catch {
    return undefined;
  }
}

const siteUrl = getMetadataBase();

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: "R-Alpha | Engineering Tomorrow. Creating Possibilities.",
    template: "%s | R-Alpha",
  },
  description:
    "Engineering Tomorrow. Creating Possibilities. Explore R-Alpha's developing ecosystem across AI, software, food technology, commerce and wellness.",
  applicationName: "R-Alpha",
  category: "technology",
  openGraph: {
    type: "website",
    siteName: "R-Alpha",
    title: "R-Alpha | Engineering Tomorrow. Creating Possibilities.",
    description:
      "Explore R-Alpha's developing ecosystem across AI, software, food technology, commerce and wellness.",
    images: [{ url: "/favicon.svg", alt: "R-Alpha brand mark" }],
  },
  twitter: {
    card: "summary",
    title: "R-Alpha | Engineering Tomorrow. Creating Possibilities.",
    description:
      "Explore R-Alpha's developing ecosystem across technology and venture concepts.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-glass="liquid">
      <body>
        <ThreeDPageAtmosphere />
        <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute", pointerEvents: "none" }}>
          <filter id="ra-liquid-refraction" x="-12%" y="-12%" width="124%" height="124%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012 0.018" numOctaves="2" seed="8" result="glassNoise" />
            <feDisplacementMap in="SourceGraphic" in2="glassNoise" scale="7" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
        <CursorStudio />
        <IconInfinityInteraction />
        <GoogleLanguageSelector />
        <SiteNavigation />
        <ScrollMotion />
        <LiquidGlassMotion />
        <div id="main-content" tabIndex={-1}>{children}<InteractionSprinkles /></div>
        <SiteFooter />
        <ThemeSwitcher />
        <UniverseToggle />
      </body>
    </html>
  );
}
