import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site-seo";

export const metadata: Metadata = pageMetadata("/privacypolicy");

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
