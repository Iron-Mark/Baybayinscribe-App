import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site-seo";

export const metadata: Metadata = pageMetadata("/lesson/all");

export default function LessonListLayout({ children }: { children: React.ReactNode }) {
  return children;
}
