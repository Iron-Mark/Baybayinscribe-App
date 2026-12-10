import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site-seo";

export const metadata: Metadata = pageMetadata("/quiz/all");

export default function QuizListLayout({ children }: { children: React.ReactNode }) {
  return children;
}
