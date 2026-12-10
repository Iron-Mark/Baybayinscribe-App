import type { Metadata } from "next";
import { lessonMetadata } from "@/lib/site-seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lesson_id: string; module_id: string }>;
}): Promise<Metadata> {
  const { lesson_id, module_id } = await params;
  return lessonMetadata(lesson_id, module_id);
}

export default function LessonModuleLayout({ children }: { children: React.ReactNode }) {
  return children;
}
