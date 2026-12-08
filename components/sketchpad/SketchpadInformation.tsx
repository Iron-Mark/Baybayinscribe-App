import React from "react";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

// export the hook for external state control
export const useSketchpadInfo = (): [
  boolean,
  React.Dispatch<React.SetStateAction<boolean>>
] => React.useState(false);

interface SketchpadInformationProps {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const SketchpadInformation = ({
  open,
  setOpen,
}: SketchpadInformationProps) => {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-blue-200/80 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-md border border-blue-400 bg-neutral-white p-6 text-blue-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h1 className="text-2xl font-semibold">How to use the sketchpad</h1>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setOpen(false)}
                aria-label="Close guide"
              >
                <X />
              </Button>
            </div>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-blue-300">
              <li>Choose a character, then draw it on the canvas.</li>
              <li>Clear, undo, and the stroke control are with the canvas. Drag the stroke control up or down to change the line width.</li>
              <li>Analyze Drawing names the ink on this device. The drawing is not saved.</li>
            </ul>
          </div>
        </div>
      )}
    </>
  );
};

export default SketchpadInformation;