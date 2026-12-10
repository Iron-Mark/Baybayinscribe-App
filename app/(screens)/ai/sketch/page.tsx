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
            <DialogTitle className="pr-12 text-blue-200">About this reading</DialogTitle>
            <DialogDescription className="text-blue-300">
              Recognition reads a character from a drawing or a photo. A similar shape or a kudlit can be missed, so compare the result with the lesson.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              onClick={() => {
                localStorage.setItem("agreedAccuracyNotice", "true");
                setInfoOpen(false);
              }}
            >
              Continue
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="flex min-h-full w-full items-center justify-center py-4">
        {Workspace ? (
          <Workspace />
        ) : (
          <p role="status" className="p-6 text-blue-200">
            Opening the sketchpad. The canvas will be ready in a moment.
          </p>
        )}
      </div>
    </>
  );
};

export default Sketchpad;
