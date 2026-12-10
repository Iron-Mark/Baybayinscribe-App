import type { Metadata } from "next";
import AdminLayoutClient from "./AdminLayoutClient";
import { privateRobots } from "@/lib/site-seo";

export const metadata: Metadata = privateRobots;

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminLayoutClient>{children}</AdminLayoutClient>;
}
