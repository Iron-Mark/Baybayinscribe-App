import React from "react";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import AppShell from "@/components/AppShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { resolveSiteOrigin, siteJsonLd } from "@/lib/site-seo";

export { metadata, viewport } from "./metadata";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="alternate" type="text/plain" href="/llms.txt" title="LLM guidance" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <JsonLd data={siteJsonLd(resolveSiteOrigin())} />
        <AppShell>{children}</AppShell>
        {process.env.NODE_ENV === "production" && (process.env.VERCEL_ENV ?? "production") === "production" ? (
          <Script
            src="https://analytics.marksiazon.dev/script.js"
            data-website-id="329d60f5-5844-4adf-bcb9-6560c2d54dbf"
            data-domains="baybayinscribe.vercel.app"
            strategy="afterInteractive"
          />
        ) : null}
      </body>
    </html>
  );
}
