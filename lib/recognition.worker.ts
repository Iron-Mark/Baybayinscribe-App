import { LABELS } from "@/constants";
import { createGraphSession, InferenceStatus } from "@/lib/recognition-runtime";
import type { FrameInput } from "@/lib/recognition-runtime";

type InitMessage = { id: number; type: "init" };
type InferMessage = { id: number; type: "infer" } & FrameInput;
type Inbound = InitMessage | InferMessage;

const phaseTarget: { id: number } = { id: 0 };

function installWorkerDocument() {
  if (typeof document !== "undefined" || typeof OffscreenCanvas === "undefined") return;
  const canvas = new OffscreenCanvas(1, 1);
  const scope = globalThis as unknown as {
    document: { createElement: () => OffscreenCanvas };
    window: typeof globalThis;
  };
  scope.document = { createElement: () => canvas };
  scope.window = globalThis;
}

installWorkerDocument();

const tfPromise = import("@tensorflow/tfjs");
const sessionPromise = tfPromise.then((tf) =>
  createGraphSession(tf as unknown as Parameters<typeof createGraphSession>[0], LABELS, (status) => {
    postMessage({ id: phaseTarget.id, phase: status });
  })
);

async function handle(message: Inbound) {
  phaseTarget.id = message.id;
  const session = await sessionPromise;
  if (message.type === "init") {
    await session.init();
    const ready = session.status === InferenceStatus.READY;
    postMessage({
      id: message.id,
      done: true,
      ok: ready,
      error: ready ? undefined : "Recognition could not start",
    });
    return;
  }
  if (session.status !== InferenceStatus.READY) {
    postMessage({ id: message.id, done: true, ok: false, error: "Model not initialized" });
    return;
  }
  const results = await session.infer(message);
  postMessage({ id: message.id, done: true, ok: true, results });
}

addEventListener("message", (event: MessageEvent<Inbound>) => {
  void handle(event.data).catch((error: unknown) => {
    const message = error instanceof Error ? error.message : "Recognition could not start";
    postMessage({ id: event.data?.id, done: true, ok: false, error: message });
  });
});
