"use client";

import StandaloneSketchpad from "@/components/sketchpad/StandaloneSketchpad";
import { SketchpadProvider } from "@/app/contexts/SketchpadContext";
import LocalModelNotice from "@/components/LocalModelNotice";

export default function SketchWorkspace() {
  return (
    <div className="flex h-full min-h-0 w-full flex-1 flex-col">
      <LocalModelNotice />
      <SketchpadProvider>
        <StandaloneSketchpad />
      </SketchpadProvider>
    </div>
  );
}
