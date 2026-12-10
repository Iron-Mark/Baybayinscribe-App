import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site-seo";

export const metadata: Metadata = pageMetadata("/transliterator");

export const maxDuration = 60;

export default function TransliteratorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
