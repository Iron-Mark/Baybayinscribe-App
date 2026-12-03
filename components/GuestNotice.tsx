"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Info, Languages, LogIn, Pencil, ScanLine } from "lucide-react";
import { authClient } from "@/app/lib/auth-client";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

const tools = [
  { href: "/transliterator", label: "Transliteration", icon: Languages },
  { href: "/ai/sketch", label: "Sketch", icon: Pencil },
  { href: "/ai/vision", label: "Scan", icon: ScanLine },
] as const;

export default function GuestNotice() {
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  if (isPending || session) return null;

  return (
    <aside aria-label="Guest mode" className="relative z-10">
      <Alert
        role="status"
        className="rounded-none border-x-0 border-t-0 border-blue-400 bg-blue-800 text-blue-200 shadow-none"
      >
        <Info />
        <AlertTitle className="text-blue-200">Guest showcase</AlertTitle>
        <AlertDescription className="text-blue-200">
          Lessons, quizzes, and the practice tools work without an account. Results stay in this visit. Live chat needs a sign-in.
        </AlertDescription>
        <div className="col-start-2 flex flex-wrap gap-2 pt-2">
          {tools
            .filter((tool) => pathname !== tool.href && !pathname.startsWith(`${tool.href}/`))
            .map((tool) => {
              const Icon = tool.icon;
              return (
                <Button
                  key={tool.href}
                  asChild
                  variant="outline"
                  size="sm"
                  className="focus-visible:ring-offset-blue-800"
                >
                  <Link href={tool.href}>
                    <Icon />
                    {tool.label}
                  </Link>
                </Button>
              );
            })}
          <Button asChild size="sm" className="focus-visible:ring-offset-blue-800">
            <Link href="/auth/login">
              <LogIn />
              Sign in
            </Link>
          </Button>
        </div>
      </Alert>
    </aside>
  );
}
