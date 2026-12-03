"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

const TOOLS = ["/transliterator", "/ai/vision", "/ai/sketch", "/ai/chat"] as const;

export default function ToolPreload() {
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;
    const start = () => {
      if (cancelled) return;
      for (const href of TOOLS) router.prefetch(href);
      // The recognition bundle is large. Pull it in after the current page
      // has painted, then compile the model once so the next tool can reuse it.
      void import("@/app/store/store.inference").then((mod) => {
        if (!cancelled) void mod.useInferenceStore.getState().initLocalModel();
      });
      void import("@/components/sketchpad/SketchWorkspace");
      void import("@/components/InferenceWebcam");
    };
    const idleId = window.requestIdleCallback?.(start, { timeout: 2000 });
    const timerId = idleId === undefined ? window.setTimeout(start, 300) : undefined;
    return () => {
      cancelled = true;
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
  }, [router]);

  return null;
}
