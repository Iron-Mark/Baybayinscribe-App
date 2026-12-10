import type { Metadata } from "next";
import { privateRobots } from "@/lib/site-seo";

export const metadata: Metadata = {
  title: { absolute: "Sign in · BaybayInscribe" },
  robots: privateRobots.robots,
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return children;
}
