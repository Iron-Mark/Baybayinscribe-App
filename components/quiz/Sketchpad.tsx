"use client";
import { Pencil, Trash, Undo } from "lucide-react";
import React, {
  useRef,
  useEffect,
  useState,
  HTMLAttributes,
  createContext,
  useContext,
  useCallback,
} from "react";
import {
  InferenceStatus,
  InferenceState,
  useInferenceStore,
} from "../../app/store/store.inference";
import { baybayinToLatin } from "../../lib/baybayify";
import { useQuizTakeContext } from "@/app/(screens)/quiz/take/[quiz_id]/QuizTakeContext";
import { parseSentence } from "@/lib/parse_baybayin";

export type SketchpadProps = {
  question?: string;
  characters?: string;
  inference?: InferenceState;
  onDrawingSubmit?: (result: string, isCorrect: boolean) => void;
} & HTMLAttributes<HTMLDivElement>;

const SketchpadPropsContext = createContext<SketchpadProps | null>(null);

export const useSketchpadProps = () => {
  const context = useContext(SketchpadPropsContext);
  if (!context) {
    throw new Error("useSketchpadProps must be used within SketchpadComponent");
  }
  return context;
};

const SketchpadQuestionHolder = () => {
  const props = useSketchpadProps(); // Access props here if needed

  return (
    <div className="z-20 flex flex-col justify-center items-center">
      <div className="grid h-20 w-full place-items-center border border-blue-400 bg-neutral-white md:w-3/4 lg:w-[60%]">
        <p className="text-center text-2xl font-medium text-blue-200">
          {props.question?.includes("==")
            ? parseSentence(props.question)
            : props.question}
          : {props.characters}
        </p>
      </div>
    </div>
  );
};

const SketchpadCanvas = () => {
  const props = useSketchpadProps();
  const quizContext = useQuizTakeContext();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [history, setHistory] = useState<ImageData[]>([]);
  const [baybayinText, setBaybayinText] = useState<string | null>(null);
  const [hasProcessedResult, setHasProcessedResult] = useState(false);
  const inference = props.inference;
  const { characters, onDrawingSubmit } = props;
  const clearResults = inference?.clearResults;
  const localInferenceResult = inference?.localInferenceResult;
  const subscribeToSubmit = quizContext.subscribeToSubmit;
  const handleClear = useCallback(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (canvas && context) {
      context.clearRect(0, 0, canvas.width, canvas.height);
      setHistory([]);
      setBaybayinText(null);
    }
  }, []);
  const handleSubmit = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !inference || inference.status !== InferenceStatus.READY || inference.isInferring) return;
    inference.inferLocal(undefined, canvas, false, true);
  }, [inference]);

  // Subscribe to submit when model is ready
  useEffect(() => {
    return subscribeToSubmit(handleSubmit);
  }, [subscribeToSubmit, handleSubmit]);

  // Handle inference results with automatic failure
  useEffect(() => {
    if (localInferenceResult && !hasProcessedResult) {
      const result = localInferenceResult;
      
      if (result.length > 0) {
        const builtString = result.map((item) => item.className).join("");
        setBaybayinText(builtString);
        const isCorrect = builtString === characters;
        
        // Call the drawing submit callback
        onDrawingSubmit?.(builtString, isCorrect);
        
        // Mark as processed to prevent multiple calls
        setHasProcessedResult(true);
      } else {
        // No detection - automatically fail
        setBaybayinText(null);
        onDrawingSubmit?.("No detection", false);
        setHasProcessedResult(true);
      }
    }
  }, [localInferenceResult, hasProcessedResult, characters, onDrawingSubmit]);

  // Reset processed flag when question changes
  useEffect(() => {
    handleClear();
    setHasProcessedResult(false);
    setBaybayinText(null);
    
    // Clear any existing inference results for this component
    clearResults?.();
  }, [characters, handleClear, clearResults]);

  // Canvas setup and event handlers
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (parent) {
        const tempCanvas = document.createElement("canvas");
        tempCanvas.width = canvas.width;
        tempCanvas.height = canvas.height;
        const tempContext = tempCanvas.getContext("2d");
        if (tempContext) {
          tempContext.drawImage(canvas, 0, 0);
        }

        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;

        if (tempContext) {
          context.drawImage(tempCanvas, 0, 0);
        }
      }
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    context.lineWidth = 2;
    context.lineCap = "round";
    context.strokeStyle = "#000000";
    context.globalCompositeOperation = "source-over";

    const startDrawing = (e: MouseEvent) => {
      setIsDrawing(true);
      const rect = canvas.getBoundingClientRect();
      context.beginPath();
      context.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    };

    const draw = (e: MouseEvent) => {
      if (!isDrawing) return;
      const rect = canvas.getBoundingClientRect();
      context.lineTo(e.clientX - rect.left, e.clientY - rect.top);
      context.stroke();
    };

    const stopDrawing = () => {
      if (!canvas || !context) return;
      setIsDrawing(false);
      setHistory((prev) => [
        ...prev,
        context.getImageData(0, 0, canvas.width, canvas.height),
      ]);
    };

    canvas.addEventListener("mousedown", startDrawing);
    canvas.addEventListener("mousemove", draw);
    canvas.addEventListener("mouseup", stopDrawing);
    canvas.addEventListener("mouseleave", stopDrawing);

    return () => {
      canvas.removeEventListener("mousedown", startDrawing);
      canvas.removeEventListener("mousemove", draw);
      canvas.removeEventListener("mouseup", stopDrawing);
      canvas.removeEventListener("mouseleave", stopDrawing);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [isDrawing]);

  const handleUndo = () => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (canvas && context && history.length > 0) {
      const lastState = history[history.length - 1];
      context.putImageData(lastState, 0, 0);
      setHistory((prev) => prev.slice(0, -1));
    }
  };

  const handleDraw = () => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (context) {
      context.globalCompositeOperation = "source-over";
      context.strokeStyle = "#000000";
    }
  };

  const CanvasOptions = () => {
    return (
      <div className="absolute flex flex-col justify-evenly h-full -left-8 z-20">
        <div
          className="grid aspect-square h-11 place-items-center rounded-lg bg-blue-300 text-blue-900 hover:bg-blue-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200 focus-visible:ring-offset-2"
          onClick={handleDraw}
        >
          <Pencil size={30} className="text-yellow-200" />
        </div>

        <div
          className="grid aspect-square h-11 place-items-center rounded-lg bg-blue-300 text-blue-900 hover:bg-blue-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200 focus-visible:ring-offset-2"
          onClick={handleUndo}
        >
          <Undo size={30} className="text-yellow-200" />
        </div>

        <div
          className="grid aspect-square h-11 place-items-center rounded-lg bg-blue-300 text-blue-900 hover:bg-blue-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200 focus-visible:ring-offset-2"
          onClick={handleClear}
        >
          <Trash size={30} className="text-yellow-200" />
        </div>
      </div>
    );
  };

  const PredictionResult: React.FC<{ baybayinText: string | null }> = ({
    baybayinText,
  }) => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
      if (baybayinText && !isVisible) {
        setIsVisible(true);
      }
    }, [baybayinText, isVisible]);

    return baybayinText ? (
      <div
        className={`absolute flex flex-col items-center justify-end w-full pointer-events-none -bottom-8 transition-opacity ${
          isVisible ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="absolute bottom-2 z-20 flex h-14 w-1/2 items-center justify-center border border-success-600 bg-success-50">
          <span className="w-full h-full text-center text-2xl">
            {baybayinText}
          </span>
        </div>
      </div>
    ) : null;
  };

  // Remove loading states since they're handled in QuizTakeContent
  return (
    <div className="z-10 w-full flex items-center justify-center">
      <div className="relative z-20 flex aspect-[16/9] w-full flex-col items-center justify-center gap-4 border border-blue-400 bg-neutral-white md:w-3/4 lg:w-[50%]">
        <canvas
          ref={canvasRef}
          id="sketchpad"
          className="w-full h-full z-20"
        ></canvas>
        <CanvasOptions />
        <PredictionResult
          baybayinText={
            baybayinText ? baybayinToLatin(baybayinText) : baybayinText
          }
        />
        {baybayinText}
      </div>
    </div>
  );
};

const SketchpadComponent = (props: SketchpadProps) => {
  const inference = useInferenceStore();
  return (
    <SketchpadPropsContext.Provider value={{ inference, ...props }}>
      <SketchpadQuestionHolder />
      <SketchpadCanvas />
    </SketchpadPropsContext.Provider>
  );
};

export default SketchpadComponent;
