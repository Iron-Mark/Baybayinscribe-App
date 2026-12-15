"use client";
import React, { useRef, useState, useEffect, useCallback } from "react";
import { Undo, Trash, InfoIcon } from "lucide-react";
import { useInferenceStore, InferenceState, InferenceStatus } from "@/app/store/store.inference";
import { describeReading, lessonForReading } from "@/lib/recognition-reading";
import Link from "next/link";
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
  const [pendingAnalysis, setPendingAnalysis] = useState(false);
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
      const cssWidth = parent.clientWidth;
      const cssHeight = parent.clientHeight;
      if (cssWidth < 2 || cssHeight < 2) return;
      const pixelRatio = Math.min(Math.max(window.devicePixelRatio || 1, 1), 2);
      const width = Math.max(1, Math.round(cssWidth * pixelRatio));
      const height = Math.max(1, Math.round(cssHeight * pixelRatio));
      if (canvas.width === width && canvas.height === height) return;
      const previousWidth = canvas.width;
      const previousHeight = canvas.height;
      const previous = previousWidth > 0 && previousHeight > 0
        ? ctx.getImageData(0, 0, previousWidth, previousHeight)
        : null;
      canvas.width = width;
      canvas.height = height;
      const pen = strokeWidthRef.current * (width / cssWidth);
      ctx.strokeStyle = "#000000";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = pen;
      if (!previous) return;
      const copy = document.createElement("canvas");
      copy.width = previousWidth;
      copy.height = previousHeight;
      copy.getContext("2d")?.putImageData(previous, 0, 0);
      ctx.drawImage(copy, 0, 0, width, height);
      ctx.strokeStyle = "#000000";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = pen;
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

  useEffect(() => {
    if (!pendingAnalysis || inference.isInferring || !inference.localInferenceResult) return;
    setPendingAnalysis(false);
    if (inference.localInferenceResult.length > 0) setShowResultDrawer(true);
    else setShowNoDetectionDialog(true);
  }, [pendingAnalysis, inference.isInferring, inference.localInferenceResult]);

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
    ctx.strokeStyle = "#000000";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    setDrawing(true);
    const r = c.getBoundingClientRect();
    const scaleX = r.width > 0 ? c.width / r.width : 1;
    const scaleY = r.height > 0 ? c.height / r.height : 1;
    ctx.lineWidth = strokeWidthRef.current * scaleX;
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
    if (!canvasRef.current) return;
    setPendingAnalysis(true);
    inference.clearResults();
    inference.inferLocal(undefined, canvasRef.current, false, true);
  };

  // Touch event handlers for mobile
  // The canvas uses touch-action: none; React touch listeners are passive.
  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    setHistory((h) => [...h, ctx.getImageData(0, 0, c.width, c.height)]);
    ctx.strokeStyle = "#000000";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    setDrawing(true);
    const r = c.getBoundingClientRect();
    const scaleX = r.width > 0 ? c.width / r.width : 1;
    const scaleY = r.height > 0 ? c.height / r.height : 1;
    ctx.lineWidth = strokeWidthRef.current * scaleX;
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
    <div className="relative flex min-h-0 w-full max-w-5xl flex-1 flex-col items-center gap-3 px-4">
      <div className="flex w-full shrink-0 gap-2 overflow-x-auto">
          {sketchpadContext.selectedCharacters.map((label, index) => (
            <CharacterSelectionItem
              key={`${label}-${index}`}
              label={label}
              character={label}
              onClick={() => {
                sketchpadContext.setSelectedCharacters(
                  sketchpadContext.selectedCharacters.filter((_, itemIndex) => itemIndex !== index)
                );
              }}
            />
          ))}
          <CharacterSelectionItem
            onClick={() => {
              sketchpadContext.setBaybayinCharacterDrawerOpen(true);
            }}
            aria-label="Add a character"
            label={""}
            character={""}
            arrow={sketchpadContext.selectedCharacters.length > 0}
          />
      </div>
      <CharacterSelectionDrawer />
      <div className="flex min-h-0 w-full flex-1 flex-col items-stretch gap-3 md:flex-row md:items-stretch">
        <div className="flex shrink-0 flex-row flex-wrap gap-2 md:flex-col">
          <Button type="button" size="icon" onClick={clear} aria-label="Clear canvas">
            <Trash />
          </Button>
          <Button type="button" size="icon" onClick={undo} aria-label="Undo stroke">
            <Undo />
          </Button>
          <div
            role="slider"
            tabIndex={0}
            aria-label="Stroke width"
            aria-valuemin={1}
            aria-valuemax={50}
            aria-valuenow={strokeWidth}
            onKeyDown={(event) => {
              const next =
                event.key === "ArrowUp" || event.key === "ArrowRight"
                  ? Math.min(50, strokeWidth + 1)
                  : event.key === "ArrowDown" || event.key === "ArrowLeft"
                  ? Math.max(1, strokeWidth - 1)
                  : null;
              if (next === null) return;
              event.preventDefault();
              strokeWidthRef.current = next;
              setStrokeWidth(next);
            }}
            onMouseDown={handleWidthMouseDown}
            className="inline-flex size-11 cursor-ns-resize items-center justify-center rounded-md bg-blue-300 text-blue-900"
          >
            <div
              className="rounded-full bg-blue-900"
              style={{
                width: `${Math.max(4, strokeWidth)}px`,
                height: `${Math.max(4, strokeWidth)}px`,
              }}
            />
          </div>
          <Button type="button" size="icon" onClick={() => setOpenGuide(true)} aria-label="Drawing guide">
            <InfoIcon />
          </Button>
        </div>
        <div className="relative min-h-16 w-full flex-1">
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
                className="script whitespace-pre text-blue-300"
                style={{
                  fontSize: `${
                    Math.min(
                      (canvasRef.current?.clientWidth || 0) /
                        sketchpadContext.selectedCharacters.length,
                      canvasRef.current?.clientHeight || 0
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
      <div className="w-full shrink-0">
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
        <DialogContent className="rounded-md border-blue-400 bg-neutral-white text-blue-200 shadow-none">
          <DialogHeader>
            <DialogTitle className="pr-12 text-blue-200">No Baybayin detected</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center gap-3 py-4 text-center text-blue-300">
            <p>Draw the character again, then analyze it.</p>
            <Link href="/lesson/sample-baybayin-introduction" className="inline-flex min-h-11 max-w-full flex-wrap items-center gap-x-1 text-sm text-blue-200 underline">
              <span>Open the lesson</span>
              <span className="font-normal">Introduction to Baybayin</span>
            </Link>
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
        <SheetContent side="right" className="w-full border-blue-400 bg-neutral-white text-blue-200 shadow-none sm:max-w-md">
          <SheetHeader>
            <SheetTitle className="text-blue-200">Recognition results</SheetTitle>
            <SheetDescription className="text-blue-300">
              Each reading names the character and how sure the recognition is. Compare it with the lesson.
            </SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-3">
            {inference.localInferenceResult &&
            inference.localInferenceResult.length > 0 ? (
              inference.localInferenceResult.map((item, idx) => {
                const reading = describeReading(item.className);
                const lesson = lessonForReading(item.className);
                return (
                <div
                  key={idx}
                  className="flex flex-col gap-2 rounded-md border border-blue-400 bg-neutral-white p-3"
                >
                  <div className="flex items-center gap-4">
                    <span className="script text-3xl text-blue-200">
                      {reading.glyphs}
                    </span>
                    <span className="text-lg text-blue-300">
                      {reading.spoken}
                    </span>
                    <span className="ml-auto text-sm text-blue-300">
                      {(item.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                  {lesson ? (
                    <Link
                      href={`/lesson/${lesson.id}`}
                      className="inline-flex min-h-11 max-w-full flex-wrap items-center gap-x-1 text-sm text-blue-200 underline"
                    >
                      <span>Open the lesson</span>
                      <span className="font-normal">{lesson.name}</span>
                    </Link>
                  ) : null}
                </div>
                );
              })
            ) : (
              <p className="text-center text-sm text-blue-300">No characters detected.</p>
            )}
          </div>
        </SheetContent>
      </Sheet>

      <SketchpadInformation open={openGuide} setOpen={setOpenGuide} />
    </div>
  );
};

export default StandaloneSketchpad;
