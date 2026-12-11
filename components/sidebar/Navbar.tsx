"use client";

import React from "react";
import Image from "next/image";
import { useSidebar } from "../ui/sidebar";
import { usePathname, useRouter } from "next/navigation";
import { Menu } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";

export default function TopNavbar() {
  const { toggleSidebar, state } = useSidebar();
  const pathname = usePathname();
  const router = useRouter();

  const handleLogoClick = () => {
    if (pathname?.startsWith("/admin")) {
      router.push("/admin");
    } else {
      router.push("/learn");
    }
  };

  return (
    //Fixed sidebar icon to leftside
    <div className="bg-blue-500 border-b border-blue-400 h-16 flex items-center pr-4 pl-2 relative">
      <div className="flex items-center">
        <button
          onClick={toggleSidebar}
          className="flex items-center justify-center size-11 rounded-lg bg-blue-900 cursor-pointer text-blue-200 hover:bg-blue-800 border border-blue-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200 focus-visible:ring-offset-2 focus-visible:ring-offset-blue-500"
        >
          <span className="sr-only">Toggle Sidebar</span>
          <Menu
            className={`w-5 h-5 transition-transform duration-300 ${
              state === "expanded" ? "rotate-180" : ""
            }`}
          />
        </button>
      </div>
      <div className="absolute left-1/2 transform -translate-x-1/2">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Image
                src="/images/BaybayInscribe-AppIcon-old.webp"
                alt="Logo"
                width={42}
                height={42}
                className="rounded-lg cursor-pointer"
                onClick={handleLogoClick}
              />
            </TooltipTrigger>
            <TooltipContent>
              <p>
                Go to {pathname?.startsWith("/admin") ? "Admin" : "User"}{" "}
                Dashboard
              </p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </div>
  );
}
