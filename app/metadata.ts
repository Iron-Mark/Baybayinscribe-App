import type { Metadata, Viewport } from "next";
import { pageMetadata, resolveSiteOrigin, siteDescription } from "@/lib/site-seo";

export const siteConfig = {
  name: "BaybayInscribe",
  description: siteDescription,
  themeColor: "#4F68B1",
};

const home = pageMetadata("/");

export const metadata: Metadata = {
  ...home,
  metadataBase: new URL(resolveSiteOrigin()),
  title: {
    default: siteConfig.name,
    template: "%s · BaybayInscribe",
  },
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name, url: resolveSiteOrigin() }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  category: "education",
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
};

export const viewport: Viewport = {
  themeColor: siteConfig.themeColor,
};
