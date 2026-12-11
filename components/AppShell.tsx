"use client";

import React from "react";
import { usePathname } from "next/navigation";
import TopNavbar from "../components/sidebar/Navbar";
import { Toaster } from "sonner";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { SidebarProvider } from "../components/ui/sidebar";
import { AppSidebar } from "../components/sidebar/app.sidebar";
import { Dialog } from "@/components/ui/dialog";
import Background from "@/components/background";
import ToolPreload from "@/components/ToolPreload";

export default function AppShell({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const isLoginPage =
    pathname === "/" ||
    pathname === "/auth/login" ||
    pathname === "/auth/register" ||
    pathname === "/auth/register/userinfo" ||
    pathname === "/auth/register/profpic" ||
    pathname === "/auth/register/terms" ||
    pathname === "/auth/register/resetpassword" ||
    pathname === "/admin/forbidden" ||
    pathname === "/tos" ||
    pathname === "/privacypolicy" ||
    pathname === "/datadeletion";

  return (
    <>
      <SidebarProvider defaultOpen>
        {!isLoginPage && (
          <div className="flex flex-col h-screen">
            <div className="flex-shrink-0 z-10">
              <TopNavbar />
            </div>

            <ToolPreload />
            <div className="flex flex-1 overflow-hidden">
              <AppSidebar className="sticky top-0 h-screen z-20" />
              <main className="relative z-0 flex min-h-0 flex-1 overflow-hidden bg-blue-900">
                <div className="pointer-events-none absolute inset-0 -z-10">
                  <Background />
                </div>
                <div className="relative z-0 h-full w-full overflow-auto">
                  {children}
                </div>
              </main>
            </div>
          </div>
        )}
        {isLoginPage && <main>{children}</main>}
      </SidebarProvider>
      <SpeedInsights />
      <Analytics />
      <Toaster position="bottom-right" richColors />
      <Dialog />
    </>
  );
}
