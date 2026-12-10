import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site-seo";

export const metadata: Metadata = pageMetadata("/tos");

export default function TermsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
