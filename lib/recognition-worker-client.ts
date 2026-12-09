import type { InferenceResult } from "@/types/type.inference";
import type { FrameInput } from "@/lib/recognition-runtime";

type Reply = {
  id: number;
  phase?: number;
  done?: boolean;
  ok?: boolean;
  error?: string;
  results?: InferenceResult[];
};

type Pending = {
  resolve: (results: InferenceResult[] | undefined) => void;
  reject: (error: Error) => void;
  onPhase?: (phase: number) => void;
};

let worker: Worker | undefined;
let sequence = 0;
const pending = new Map<number, Pending>();

function failAll(message: string) {
  for (const [id, slot] of pending) {
    pending.delete(id);
    slot.reject(new Error(message));
  }
}

function ensureWorker() {
  if (worker) return worker;
  worker = new Worker(new URL("./recognition.worker.ts", import.meta.url));
  worker.onmessage = (event: MessageEvent<Reply>) => {
    const data = event.data;
    const slot = pending.get(data.id);
    if (!slot) return;
    if (!data.done) {
      if (data.phase !== undefined) slot.onPhase?.(data.phase);
      return;
    }
    pending.delete(data.id);
    if (data.ok) slot.resolve(data.results);
    else slot.reject(new Error(data.error || "Recognition could not start"));
  };
  worker.onerror = (event) => {
    failAll(event.message || "Recognition stopped");
    worker?.terminate();
    worker = undefined;
  };
  return worker;
}

function send(body: object, transfer: Transferable[], onPhase?: (phase: number) => void) {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Recognition runs in the browser"));
  }
  const id = ++sequence;
  return new Promise<InferenceResult[] | undefined>((resolve, reject) => {
    pending.set(id, { resolve, reject, onPhase });
    ensureWorker().postMessage({ ...body, id }, transfer);
  });
}

export function initRecognition(onPhase?: (phase: number) => void) {
  return send({ type: "init" }, [], onPhase).then(() => undefined);
}

export function inferRecognition(frame: FrameInput) {
  const pixels = new Uint8ClampedArray(frame.pixels);
  return send(
    { type: "infer", pixels, width: frame.width, height: frame.height, isSketch: frame.isSketch },
    [pixels.buffer]
  ).then((results) => results ?? []);
}

export function terminateRecognition() {
  worker?.terminate();
  worker = undefined;
  failAll("Recognition stopped");
}
