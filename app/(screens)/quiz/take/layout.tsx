import type { Metadata } from "next";
import { privateRobots } from "@/lib/site-seo";

export const metadata: Metadata = privateRobots;

export default function QuizTakeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
