"use client";

import StandaloneSketchpad from "@/components/sketchpad/StandaloneSketchpad";
import { SketchpadProvider } from "@/app/contexts/SketchpadContext";
import LocalModelNotice from "@/components/LocalModelNotice";
import { CourseNav } from "@/components/course/CourseNav";

export default function SketchWorkspace() {
  return (
    <div className="flex h-full min-h-0 w-full flex-1 flex-col">
      <LocalModelNotice />
      <CourseNav omit="/ai/sketch" className="shrink-0 px-4 short:hidden" />
      <p className="px-4 pb-2 text-center text-sm leading-6 text-blue-200">
        Draw one character at a time. The reading names a character it recognizes, and a similar shape can be missed. Compare it with the lesson.
      </p>
      <SketchpadProvider>
        <StandaloneSketchpad />
      </SketchpadProvider>
    </div>
  );
}
