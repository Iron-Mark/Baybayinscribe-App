import type { Metadata } from "next";
import { quizMetadata } from "@/lib/site-seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ quiz_id: string }>;
}): Promise<Metadata> {
  const { quiz_id } = await params;
  return quizMetadata(quiz_id);
}

export default function QuizIdLayout({ children }: { children: React.ReactNode }) {
  return children;
}
