"use client";
import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const SketchWorkspace = dynamic(() => import("@/components/sketchpad/SketchWorkspace"), {
  ssr: false,
  loading: () => (
    <p role="status" className="p-6 text-blue-200">
      Opening the sketchpad…
    </p>
  ),
});

const Sketchpad = () => {
  const [infoOpen, setInfoOpen] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem("agreedAccuracyNotice")) {
      setInfoOpen(true);
    }
  }, []);

  return (
    <>
      <Dialog open={infoOpen} onOpenChange={setInfoOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Model Accuracy Notice</DialogTitle>
            <DialogDescription className="text-blue-200">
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
        <SketchWorkspace />
      </div>
    </>
  );
};

export default Sketchpad;
