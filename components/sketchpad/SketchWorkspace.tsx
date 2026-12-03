"use client";

import StandaloneSketchpad from "@/components/sketchpad/StandaloneSketchpad";
import { SketchpadProvider } from "@/app/contexts/SketchpadContext";
import LocalModelNotice from "@/components/LocalModelNotice";

export default function SketchWorkspace() {
  return (
    <div className="flex w-full flex-col">
      <LocalModelNotice />
      <SketchpadProvider>
        <StandaloneSketchpad />
      </SketchpadProvider>
    </div>
  );
}
