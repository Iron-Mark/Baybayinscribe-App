"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

const ROUTES = ["/transliterator", "/ai/chat"] as const;

export default function ToolPreload() {
  const router = useRouter();

  useEffect(() => {
    for (const href of ROUTES) router.prefetch(href);
  }, [router]);

  return null;
}
