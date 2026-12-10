import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site-seo";

export const metadata: Metadata = pageMetadata("/datadeletion");

export default function DataDeletionLayout({ children }: { children: React.ReactNode }) {
  return children;
}
