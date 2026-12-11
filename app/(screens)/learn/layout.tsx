import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site-seo";

export const metadata: Metadata = pageMetadata("/learn");

export default function LearnLayout({ children }: { children: React.ReactNode }) {
  return children;
}
