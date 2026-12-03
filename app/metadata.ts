import type { Metadata, Viewport } from "next";

export const siteConfig = {
  name: "BaybayInscribe",
  description:
    "Guest showcase for learning Baybayin. Bundled sample lesson and quiz, plus on-device transliteration. Practice is not saved to an account.",
  themeColor: "#4F68B1",
};

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (() => {
    const host =
      process.env.VERCEL_ENV === "production"
        ? process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL
        : process.env.VERCEL_URL ?? process.env.VERCEL_PROJECT_PRODUCTION_URL;

    return host ? `https://${host}` : "http://localhost:3000";
  })();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteConfig.name,
    template: `%s - ${siteConfig.name}`,
  },
  description: siteConfig.description,
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: siteConfig.name,
    title: siteConfig.name,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.description,
  },
};

export const viewport: Viewport = {
  themeColor: siteConfig.themeColor,
};