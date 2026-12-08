"use client";
import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const Sketchpad = () => {
  const [infoOpen, setInfoOpen] = useState(false);
  const [Workspace, setWorkspace] = useState<React.ComponentType | null>(null);

  useEffect(() => {
    let cancelled = false;
    import("@/components/sketchpad/SketchWorkspace").then((mod) => {
      if (!cancelled) setWorkspace(() => mod.default);
    });
    if (!localStorage.getItem("agreedAccuracyNotice")) setInfoOpen(true);
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <Dialog open={infoOpen} onOpenChange={setInfoOpen}>
        <DialogContent className="rounded-md border-blue-400 bg-neutral-white text-blue-200 shadow-none">
          <DialogHeader>
            <DialogTitle className="pr-12 text-blue-200">Model accuracy notice</DialogTitle>
            <DialogDescription className="text-blue-300">
              The AI model may not be 100% accurate. Expect occasional misreads
              and always verify the output.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              onClick={() => {
                localStorage.setItem("agreedAccuracyNotice", "true");
                setInfoOpen(false);
              }}
            >
              I Understand
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="flex min-h-full w-full items-center justify-center py-4">
        {Workspace ? (
          <Workspace />
        ) : (
          <p role="status" className="p-6 text-blue-200">
            Opening the sketchpad…
          </p>
        )}
      </div>
    </>
  );
};

export default Sketchpad;
