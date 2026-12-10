import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site-seo";

export const metadata: Metadata = pageMetadata("/quiz");

export default function QuizLayout({ children }: { children: React.ReactNode }) {
  return children;
}
