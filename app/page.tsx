import React from "react";
import { HomeMainContentScreen } from "@/components/home/Home.MainContent.Screen";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqJsonLd, resolveSiteOrigin } from "@/lib/site-seo";

export default function Home() {
  return (
    <>
      <JsonLd data={faqJsonLd(resolveSiteOrigin())} />
      <main className="min-h-screen w-full flex flex-col items-center justify-center sm:flex-row">
        <div className="flex items-center md:justify-start justify-center w-10/12 sm:w-11/12">
          <div className="flex-1 overflow-hidden">
            <HomeMainContentScreen />
          </div>
        </div>
      </main>
    </>
  );
}
