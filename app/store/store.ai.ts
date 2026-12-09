import { create } from "zustand";
import { Status } from "../../types/type.loading";
import { promptGemini } from "../../lib/genai";

interface AiStore {
  status: Status;
  response: string;
  error: string | null;
  sendPrompt: (prompt: string) => Promise<void>;
  reset: () => void;
}

export const useAiStore = create<AiStore>((set) => ({
  status: "Idle",
  response: "",
  error: null,
  sendPrompt: async (prompt) => {
    set({ status: "Loading", error: null, response: "" });
    try {
      const result = await promptGemini(prompt);
      if (!result.ok) {
        set({ status: "Error", error: result.text });
        return;
      }
      set({ status: "Loaded", response: result.text });
    } catch (e: unknown) {
      set({ status: "Error", error: (e as Error).message || "Unknown error" });
    }
  },
  reset: () => {
    set({ status: "Idle", response: "", error: null });
  },
}));
