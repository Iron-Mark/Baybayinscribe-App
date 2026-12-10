import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site-seo";

export const metadata: Metadata = pageMetadata("/ai/chat");

export const maxDuration = 60;

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
