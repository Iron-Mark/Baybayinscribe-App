import type { InferenceResult } from "@/types/type.inference";

export enum InferenceStatus {
  IDLE,
  LOADING,
  WARMING_UP,
  READY,
  ERROR,
}

type Disposable = { dispose: () => void };

type TensorLike = Disposable & {
  shape: ArrayLike<number | undefined>;
  data: () => Promise<ArrayLike<number>>;
};

type PixelTensor = Disposable & {
  resizeBilinear: (size: [number, number]) => PixelTensor;
  mean: (axis: number) => PixelTensor;
  expandDims: (axis: number) => PixelTensor;
  tile: (reps: number[]) => PixelTensor;
  div: (value: number) => PixelTensor;
};

type ModelLike = {
  inputs: Array<{ shape?: readonly number[] }>;
  dispose: () => void;
  executeAsync: (input: unknown) => Promise<TensorLike | TensorLike[]>;
};

type TfLike = {
  ready: () => Promise<unknown>;
  setBackend: (name: string) => Promise<unknown>;
  ones: (shape: readonly number[]) => Disposable;
  loadGraphModel: (url: string) => Promise<ModelLike>;
  tidy: <T>(fn: () => T) => T;
  browser: { fromPixels: (pixels: ImageData) => PixelTensor };
};

export type FrameInput = {
  pixels: Uint8ClampedArray;
  width: number;
  height: number;
  isSketch: boolean;
};

const MODEL_URL = "/models/model.json";

function parseDetections(
  raw: ArrayLike<number>,
  shape: ArrayLike<number | undefined>,
  labels: readonly string[],
  confidenceThreshold: number
): InferenceResult[] {
  const batchSize = shape[0];
  const numDetections = shape[1];
  const numClasses = shape[2];
  if (
    shape.length !== 3 ||
    batchSize === undefined ||
    batchSize < 1 ||
    numDetections === undefined ||
    numClasses === undefined ||
    numClasses < 6 ||
    raw.length !== batchSize * numDetections * numClasses
  ) {
    throw new Error("Expected model output shaped [batch, detections, at least 6 values]");
  }

  const detections: number[][] = [];
  for (let detection = 0; detection < numDetections; detection++) {
    const row: number[] = [];
    for (let column = 0; column < numClasses; column++) {
      row.push(raw[detection * numClasses + column]);
    }
    detections.push(row);
  }

  return detections
    .filter((item) => item[4] > confidenceThreshold)
    .map((item) => ({
      x: item[0],
      y: item[1],
      width: item[2],
      height: item[3],
      confidence: item[4],
      className: labels[Math.floor(item[5])] || `Unknown_${Math.floor(item[5])}`,
    }))
    .sort((a, b) => a.x - b.x);
}

export function createGraphSession(
  tf: TfLike,
  labels: readonly string[] = [],
  onStatus?: (status: InferenceStatus) => void
) {
  let status = InferenceStatus.IDLE;
  let held: ModelLike | undefined;
  let pending: Promise<void> | undefined;

  const setStatus = (next: InferenceStatus) => {
    status = next;
    onStatus?.(next);
  };

  return {
    get status() {
      return status;
    },
    init(): Promise<void> {
      if (status === InferenceStatus.READY && held) return Promise.resolve();
      if (pending) return pending;
      pending = (async () => {
        let model: ModelLike | undefined;
        setStatus(InferenceStatus.LOADING);
        try {
          held?.dispose();
          held = undefined;
          await tf.ready();
          try {
            await tf.setBackend("webgl");
            await tf.ready();
          } catch (webglError) {
            console.warn("WebGL backend failed, falling back to CPU:", webglError);
            await tf.setBackend("cpu");
            await tf.ready();
          }

          model = await tf.loadGraphModel(MODEL_URL);
          setStatus(InferenceStatus.WARMING_UP);
          const shape = model.inputs[0]?.shape;
          if (shape) {
            const dummy = tf.ones(shape);
            let response: TensorLike | TensorLike[] | undefined;
            try {
              response = await model.executeAsync(dummy);
            } finally {
              dummy.dispose();
              if (Array.isArray(response)) response.forEach((tensor) => tensor.dispose());
              else response?.dispose();
            }
          }
          held = model;
          setStatus(InferenceStatus.READY);
        } catch (error) {
          model?.dispose();
          console.error("Failed to initialize model:", error);
          setStatus(InferenceStatus.ERROR);
        }
      })().finally(() => {
        pending = undefined;
      });
      return pending;
    },
    async infer(frame: FrameInput): Promise<InferenceResult[]> {
      if (!held) throw new Error("Model not initialized. Call initLocalModel() first.");
      const shape = held.inputs[0]?.shape;
      if (!shape) throw new Error("Model input shape is undefined!");
      const model = held;
      const [modelWidth, modelHeight] = shape.slice(1, 3);
      if (!modelWidth || !modelHeight) throw new Error("Model input shape is undefined!");
      if (frame.pixels.length !== frame.width * frame.height * 4) {
        throw new Error("Recognition frame size does not match its pixels");
      }

      const imageData = new ImageData(new Uint8ClampedArray(frame.pixels), frame.width, frame.height);
      let input: Disposable | undefined;
      let output: TensorLike | TensorLike[] | undefined;
      try {
        await tf.ready();
        input = tf.tidy(() => {
          const pixels = tf.browser.fromPixels(imageData).resizeBilinear([modelWidth, modelHeight]);
          if (!frame.isSketch) return pixels.div(255.0).expandDims(0);
          return pixels.mean(2).expandDims(2).tile([1, 1, 3]).div(255.0).expandDims(0);
        });
        output = await model.executeAsync(input);
        const resultTensor = Array.isArray(output) ? output[0] : output;
        if (!resultTensor) throw new Error("Model returned no output tensor");
        const raw = await resultTensor.data();
        return parseDetections(
          raw,
          resultTensor.shape,
          labels,
          frame.isSketch ? 0.3 : 0.5
        );
      } finally {
        input?.dispose();
        if (Array.isArray(output)) output.forEach((tensor) => tensor.dispose());
        else output?.dispose();
      }
    },
  };
}
