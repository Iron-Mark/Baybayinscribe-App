"use client";
import React, { useRef, useState, useEffect, useCallback } from "react";
import { Pencil, Undo, Trash, ChevronDown, InfoIcon } from "lucide-react";
import { useInferenceStore, InferenceState, InferenceStatus } from "@/app/store/store.inference";
import baybayify, { baybayinToLatin } from "@/lib/baybayify";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Button } from "../ui/button";
import {
  CharacterSelectionDrawer,
  CharacterSelectionItem,
} from "./CharacterSelection";
import { useSketchpad } from "@/app/contexts/SketchpadContext";
import SketchpadInformation from "./SketchpadInformation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";

interface StandaloneSketchpadProps {
  setModelLoading?: (loading: boolean) => void;
}

const StandaloneSketchpad: React.FC<StandaloneSketchpadProps> = ({
  setModelLoading,
}) => {
  const sketchpadContext = useSketchpad();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [drawing, setDrawing] = useState(false);
  const [history, setHistory] = useState<ImageData[]>([]);
  const [strokeWidth, setStrokeWidth] = useState<number>(5);
  const strokeWidthRef = useRef(strokeWidth);
  strokeWidthRef.current = strokeWidth;
  const [openGuide, setOpenGuide] = useState(false);
  const [showResultDrawer, setShowResultDrawer] = useState(false);
  const [showNoDetectionDialog, setShowNoDetectionDialog] = useState(false);
  const widthDragRef = useRef<{ startY: number; startWidth: number; dot: HTMLDivElement | null } | null>(
    null
  );
  const inference = useInferenceStore() as InferenceState;
  const initLocalModel = inference.initLocalModel;
  const undo = useCallback(() => {
    const c = canvasRef.current;
    const ctx = c?.getContext("2d");
    if (c && ctx && history.length) {
      const prev = history[history.length - 1];
      ctx.putImageData(prev, 0, 0);
      setHistory((h) => h.slice(0, -1));
    }
  }, [history]);

  // Start recognition after the page has painted. The model is large, so it
  // must not run in the same turn as the first render.
  useEffect(() => {
    let cancelled = false;
    const start = () => {
      if (cancelled) return;
      if (setModelLoading) setModelLoading(true);
      void Promise.resolve(initLocalModel()).finally(() => {
        if (!cancelled && setModelLoading) setModelLoading(false);
      });
    };
    const idleId = window.requestIdleCallback?.(start, { timeout: 1200 });
    const timerId = idleId === undefined ? window.setTimeout(start, 50) : undefined;
    return () => {
      cancelled = true;
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
  }, [initLocalModel, setModelLoading]);

  // Match the canvas bitmap to its frame. Skip unchanged sizes so this cannot
  // loop, and never re-encode the drawing when the pen width changes.
  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let frame = 0;
    const applySize = () => {
      const width = parent.clientWidth;
      const height = parent.clientHeight;
      if (width < 2 || height < 2) return;
      if (canvas.width === width && canvas.height === height) return;
      const previousWidth = canvas.width;
      const previousHeight = canvas.height;
      const previous = previousWidth > 0 && previousHeight > 0
        ? ctx.getImageData(0, 0, previousWidth, previousHeight)
        : null;
      canvas.width = width;
      canvas.height = height;
      ctx.strokeStyle = "#000000";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = strokeWidthRef.current;
      if (!previous) return;
      const copy = document.createElement("canvas");
      copy.width = previousWidth;
      copy.height = previousHeight;
      copy.getContext("2d")?.putImageData(previous, 0, 0);
      ctx.drawImage(copy, 0, 0, width, height);
      ctx.strokeStyle = "#000000";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = strokeWidthRef.current;
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(applySize);
    };
    schedule();
    const observer = new ResizeObserver(schedule);
    observer.observe(parent);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  // Add keyboard event listener for undo
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'z') {
        e.preventDefault();
        undo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo]);

  // inference result watcher
  useEffect(() => {
    if (inference.localInferenceResult?.length) {
      setShowResultDrawer(true); // open drawer when results are available
    }
  }, [inference.localInferenceResult]);

  const handleWidthMouseMove = (e: MouseEvent) => {
    if (!widthDragRef.current) return;
    const delta = widthDragRef.current.startY - e.clientY;
    const newW = Math.min(
      50,
      Math.max(1, widthDragRef.current.startWidth + Math.round(delta / 2))
    );
    strokeWidthRef.current = newW;
    const dot = widthDragRef.current.dot;
    if (dot) {
      const size = `${Math.max(4, newW)}px`;
      dot.style.width = size;
      dot.style.height = size;
    }
  };

  const handleWidthMouseUp = () => {
    window.removeEventListener("mousemove", handleWidthMouseMove);
    window.removeEventListener("mouseup", handleWidthMouseUp);
    setStrokeWidth(strokeWidthRef.current);
    widthDragRef.current = null;
  };

  const handleWidthMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const dot = e.currentTarget.querySelector("div");
    widthDragRef.current = {
      startY: e.clientY,
      startWidth: strokeWidthRef.current,
      dot: dot instanceof HTMLDivElement ? dot : null,
    };
    window.addEventListener("mousemove", handleWidthMouseMove);
    window.addEventListener("mouseup", handleWidthMouseUp);
  };

  const start = (e: MouseEvent) => {
    const c = canvasRef.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    setHistory((h) => [...h, ctx.getImageData(0, 0, c.width, c.height)]);
    ctx.lineWidth = strokeWidthRef.current;
    ctx.strokeStyle = "#000000";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    setDrawing(true);
    const r = c.getBoundingClientRect();
    const scaleX = c.width / r.width;
    const scaleY = c.height / r.height;
    const x = (e.clientX - r.left) * scaleX;
    const y = (e.clientY - r.top) * scaleY;
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: MouseEvent) => {
    if (!drawing) return;
    const c = canvasRef.current!;
    const ctx = c.getContext("2d")!;
    const r = c.getBoundingClientRect();
    const scaleX = c.width / r.width;
    const scaleY = c.height / r.height;
    const x = (e.clientX - r.left) * scaleX;
    const y = (e.clientY - r.top) * scaleY;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const end = () => {
    const c = canvasRef.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    setDrawing(false);
  };

  const clear = () => {
    const c = canvasRef.current;
    const ctx = c?.getContext("2d");
    if (c && ctx) {
      ctx.clearRect(0, 0, c.width, c.height);
      setHistory([]);
    }
  };

  // add submit handler
  const handleSubmit = () => {
    inference.inferLocal(undefined, canvasRef.current!, false, true);
    // After inference result updates, check if no detection and user has selected characters
    setTimeout(() => {
      if (
        sketchpadContext.selectedCharacters.length > 0 &&
        (!inference.localInferenceResult ||
          inference.localInferenceResult.length === 0)
      ) {
        setShowNoDetectionDialog(true);
      }
    }, 300); // delay to allow inference result to update
  };

  // Touch event handlers for mobile
  // The canvas uses touch-action: none; React touch listeners are passive.
  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    setHistory((h) => [...h, ctx.getImageData(0, 0, c.width, c.height)]);
    ctx.lineWidth = strokeWidthRef.current;
    ctx.strokeStyle = "#000000";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    setDrawing(true);
    const r = c.getBoundingClientRect();
    const scaleX = c.width / r.width;
    const scaleY = c.height / r.height;
    const touch = e.touches[0];
    const x = (touch.clientX - r.left) * scaleX;
    const y = (touch.clientY - r.top) * scaleY;
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!drawing) return;
    const c = canvasRef.current!;
    const ctx = c.getContext("2d")!;
    const r = c.getBoundingClientRect();
    const scaleX = c.width / r.width;
    const scaleY = c.height / r.height;
    const touch = e.touches[0];
    const x = (touch.clientX - r.left) * scaleX;
    const y = (touch.clientY - r.top) * scaleY;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleTouchEnd = () => {
    setDrawing(false);
  };

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center gap-4">
      <div className="flex flex-row flex-nowrap items-center gap-4 w-full md:w-3/4 h-14">
        <div className="w-56 flex-shrink-0">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="w-full justify-between">
                <span className="text-start w-full">AI Model</span>{" "}
                <ChevronDown size={20} />{" "}
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent>
              <DropdownMenuItem textValue="hi">Hello</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="w-[1px] h-full bg-blue-400 flex-shrink-0"></div>

        <div className="w-full h-36 flex flex-row gap-4 overflow-x-auto">
          {sketchpadContext.selectedCharacters.map((label, index) => (
            <CharacterSelectionItem
              key={index}
              label={label}
              character={baybayify(label)}
              onClick={() => {
                sketchpadContext.setSelectedCharacters(
                  sketchpadContext.selectedCharacters.filter((c) => c !== label)
                );
              }}
            />
          ))}
          <CharacterSelectionItem
            onClick={() => {
              sketchpadContext.setBaybayinCharacterDrawerOpen(true);
            }}
            className="aspect-square h-full"
            label={""}
            character={""}
            arrow={sketchpadContext.selectedCharacters.length > 0}
          />
        </div>
      </div>
      <CharacterSelectionDrawer />
      <div className="flex flex-col-reverse md:flex-row items-start gap-4 w-full md:w-3/4">
        <div className="flex flex-row px-10 md:px-0 md:flex-col space-x-2 md:space-x-0 md:space-y-2">
          <button
            onClick={clear}
            className="inline-flex size-11 items-center justify-center rounded-full bg-blue-300 text-blue-900 hover:bg-blue-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-900 focus-visible:ring-offset-2"
          >
            <Trash size={20} className="text-blue-900" />
          </button>
          <button
            onClick={undo}
            className="inline-flex size-11 items-center justify-center rounded-full bg-blue-300 text-blue-900 hover:bg-blue-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-900 focus-visible:ring-offset-2"
          >
            <Undo size={20} className="text-blue-900" />
          </button>
          <button className="inline-flex size-11 items-center justify-center rounded-full bg-blue-300 text-blue-900 hover:bg-blue-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-900 focus-visible:ring-offset-2">
            <Pencil size={20} className="text-blue-900" />
          </button>
          <div className="h-full w-[1px] md:w-full md:h-[1px] my-0 md:my-4 bg-blue-400"></div>
          <div
            onMouseDown={handleWidthMouseDown}
            className="inline-flex size-11 items-center justify-center rounded-full bg-blue-300 text-blue-900 cursor-ns-resize"
          >
            <div
              className="bg-yellow-200 rounded-full transition-all duration-200"
              style={{
                width: `${Math.max(4, strokeWidth)}px`,
                height: `${Math.max(4, strokeWidth)}px`,
              }}
            />
          </div>

          <button
            onClick={() => setOpenGuide(true)}
            className="inline-flex size-11 items-center justify-center rounded-full bg-blue-300 text-blue-900 hover:bg-blue-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-900 focus-visible:ring-offset-2"
          >
            <InfoIcon size={20} className="text-blue-900" />
          </button>
        </div>
        <div className="relative h-[62vh] min-h-80 w-full">
          <canvas
            ref={canvasRef}
            className="h-full w-full cursor-crosshair touch-none border border-blue-400 bg-neutral-white"
            onMouseDown={(e) => start(e.nativeEvent)}
            onMouseMove={(e) => draw(e.nativeEvent)}
            onMouseUp={end}
            onMouseLeave={end}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchEnd}
          />
          {sketchpadContext.selectedCharacters.length > 0 && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
              <span
                className="text-gray-400 whitespace-pre font-[Baybayin_Simple_TAWBID]"
                style={{
                  fontSize: `${
                    Math.min(
                      (canvasRef.current?.width || 0) /
                        sketchpadContext.selectedCharacters.length,
                      canvasRef.current?.height || 0
                    ) * 0.8 || 60
                  }px`,
                }}
              >
                {sketchpadContext.selectedCharacters.join("")}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* submit button below canvas */}
      <div className="mt-4 w-full px-10 lg:w-3/4 lg:px-2">
        <Button
          onClick={handleSubmit}
          className="w-full"
          disabled={inference.status !== InferenceStatus.READY || inference.isInferring}
        >
          Analyze Drawing
        </Button>
      </div>

      {/* No detection dialog */}
      <Dialog open={showNoDetectionDialog} onOpenChange={setShowNoDetectionDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>No Baybayin Detected</DialogTitle>
          </DialogHeader>
          <div className="py-4 text-center">
            Please trace the character carefully.
          </div>
          <div className="flex justify-end">
            <Button onClick={() => setShowNoDetectionDialog(false)}>
              OK
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Results Drawer using shadcn/ui */}
      <Sheet open={showResultDrawer} onOpenChange={setShowResultDrawer}>
        <SheetContent side="right" className="sm:max-w-md w-full">
          <SheetHeader>
            <SheetTitle>Recognition Results</SheetTitle>
            <SheetDescription>
              Feedback for each detected character.
            </SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-4 mt-2">
            {inference.localInferenceResult &&
            inference.localInferenceResult.length > 0 ? (
              inference.localInferenceResult.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-4 p-3 rounded-md bg-muted border"
                >
                  <span className="text-3xl font-[Baybayin_Simple_TAWBID]">
                    {baybayify(item.className)}
                  </span>
                  <span className="text-lg text-muted-foreground">
                    {baybayinToLatin(item.className)}
                  </span>
                  <span className="ml-auto text-xs text-gray-500">
                    {(item.confidence * 100).toFixed(1)}%
                  </span>
                </div>
              ))
            ) : (
              <div className="text-muted-foreground text-center">
                No results
              </div>
            )}
            {inference.localInferenceResult &&
              inference.localInferenceResult.length > 0 && (
                <div className="mt-2 text-xs text-muted-foreground">
                  <b>Bounding Boxes:</b>
                  <ul className="list-disc ml-5">
                    {inference.localInferenceResult.map((item, idx) => (
                      <li key={idx}>
                        x: {item.x.toFixed(1)}, y: {item.y.toFixed(1)}, w:{" "}
                        {item.width.toFixed(1)}, h: {item.height.toFixed(1)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
          </div>
        </SheetContent>
      </Sheet>

      <SketchpadInformation open={openGuide} setOpen={setOpenGuide} />
    </div>
  );
};

export default StandaloneSketchpad;
