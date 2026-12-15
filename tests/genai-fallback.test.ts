import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { runInNewContext } from "node:vm";
import test from "node:test";
import { transformSync } from "esbuild";
import {
  assertAIRateLimit,
  createSlidingWindowRateLimiter,
} from "../lib/ai/rate-limit";
import { resetChatCache } from "../lib/ai/chat-cache";
import * as chatGuard from "../lib/ai/chat-guard";
import { resetChatLimits } from "../lib/ai/chat-limit";
import * as chatLimit from "../lib/ai/chat-limit";
import * as lessonAnswers from "../lib/ai/lesson-answers";
import * as chatCache from "../lib/ai/chat-cache";
import {
  DEFAULT_PANDEV_API_BASE,
  PANDEV_MODEL,
  extractJsonText,
  generateTextWithFallback,
  isTransientAIError,
} from "../lib/ai/provider";

type PublicChatReply = { ok: true; text: string } | { ok: false; text: string };
type GenAIModule = {
  promptGemini: (userQuery: string) => Promise<PublicChatReply>;
  generateQuiz: (
    question_count: number,
    topic: string,
    difficulty: string,
    quiz_name?: string,
    quiz_description?: string
  ) => Promise<unknown>;
};

function loadGenAIAction(options: {
  session: { user: { id: string; role: string; banned?: boolean } } | null;
  maxRequests?: number;
  generateText?: (promptText: string) => Promise<string>;
}): GenAIModule {
  const limiter = createSlidingWindowRateLimiter({
    maxRequests: options.maxRequests ?? 2,
    windowMs: 60_000,
  });
  const holder = { exports: {} as GenAIModule };
  const source = readFileSync("lib/genai.ts", "utf8");
  runInNewContext(transformSync(source, { loader: "ts", format: "cjs" }).code, {
    module: holder,
    exports: holder.exports,
    process: { env: { PANDEV_API_KEY: "synthetic-pandev-key" } },
    console: { error: () => undefined, log: () => undefined },
    require: (specifier: string) => {
      if (specifier === "next/headers") {
        return { headers: async () => new Headers() };
      }
      if (specifier === "@/app/lib/auth") {
        return {
          auth: {
            api: {
              getSession: async () => options.session,
            },
          },
        };
      }
      if (specifier === "./ai/rate-limit") {
        return {
          assertAIRateLimit: (userId: string) =>
            assertAIRateLimit(userId, limiter),
        };
      }
      if (specifier === "./ai/chat-guard") return chatGuard;
      if (specifier === "./ai/chat-cache") return chatCache;
      if (specifier === "./ai/chat-limit") return chatLimit;
      if (specifier === "./ai/lesson-answers") return lessonAnswers;
      if (specifier === "./ai/provider") {
        return {
          extractJsonText,
          generateTextWithFallback:
            options.generateText ?? (async () => "||bahay||"),
          generateWithPanDev: options.generateText ?? (async () => "||bahay||"),
          isTransientAIError,
        };
      }
      throw new Error(`Unexpected genai dependency: ${specifier}`);
    },
  });
  return holder.exports;
}

test("sliding-window rate limiter enforces per-user limits, isolates users, and resets after window", () => {
  const limiter = createSlidingWindowRateLimiter({
    maxRequests: 2,
    windowMs: 10_000,
  });

  assert.equal(limiter.check("user-a", 1_000).allowed, true);
  assert.equal(limiter.check("user-a", 2_000).allowed, true);

  const blocked = limiter.check("user-a", 3_000);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.remaining, 0);
  assert.equal(blocked.retryAfterSeconds, 8);

  // Different user has an independent bucket.
  assert.equal(limiter.check("user-b", 3_000).allowed, true);

  // Once the oldest timestamp ages out of the 10s window, user-a is allowed again.
  assert.equal(limiter.check("user-a", 11_001).allowed, true);
});

test("public chat filters before PanDev, caches a repeat, and rate-limits the model", async () => {
  resetChatCache();
  resetChatLimits();
  let calls = 0;
  const anon = loadGenAIAction({
    session: null,
    generateText: async () => {
      calls += 1;
      return "||bahay||";
    },
  });
  const weather = await anon.promptGemini("what is the weather in manila");
  const slur = await anon.promptGemini("fuck");
  assert.equal(weather.ok, false);
  assert.equal(slur.ok, false);
  if (!weather.ok) assert.match(weather.text, /Ask a Baybayin question/);
  if (!slur.ok) assert.match(slur.text, /can't be sent/);
  assert.equal(calls, 0);
  const taught = await anon.promptGemini("How do you write bata?");
  assert.equal(taught.ok, true);
  if (taught.ok) assert.match(taught.text, /ᜊᜆ/);
  assert.equal(calls, 0);
  for (const question of ["bahay", "  Bahay ", "araw", "gabi", "tubig"]) {
    const reply = await anon.promptGemini(question);
    assert.equal(reply.ok, true);
    if (reply.ok) assert.equal(reply.text, "||bahay||");
  }
  assert.equal(calls, 4);
  const limited = await anon.promptGemini("ina");
  assert.equal(limited.ok, false);
  if (!limited.ok) assert.match(limited.text, /Too many AI requests/);
  assert.equal(calls, 4);

  const banned = loadGenAIAction({
    session: { user: { id: "banned", role: "user", banned: true } },
  });
  const bannedReply = await banned.promptGemini("kudlit");
  assert.equal(bannedReply.ok, false);
  if (!bannedReply.ok) assert.match(bannedReply.text, /Sign in to use live AI chat/);
  assert.equal(calls, 4);
});

test("public chat retries one stalled PanDev response", async () => {
  resetChatCache();
  resetChatLimits();
  let calls = 0;
  const anon = loadGenAIAction({
    session: null,
    generateText: async () => {
      calls += 1;
      if (calls === 1) {
        const error = new Error("The operation was aborted due to timeout");
        error.name = "TimeoutError";
        throw error;
      }
      return "||kudlit||";
    },
  });
  const reply = await anon.promptGemini("kudlit");
  assert.equal(reply.ok, true);
  if (reply.ok) assert.equal(reply.text, "||kudlit||");
  assert.equal(calls, 2);
});

test("generateQuiz stays limited to an administrator", async () => {
  const learner = loadGenAIAction({
    session: { user: { id: "user-1", role: "user" } },
  });
  await assert.rejects(
    () => learner.generateQuiz(3, "Common Words", "Easy"),
    /Administrator access required/
  );
  const admin = loadGenAIAction({
    session: { user: { id: "admin-1", role: "admin" } },
    maxRequests: 1,
    generateText: async () =>
      '```json\n{"quiz":{"metadata":{"quiz_name":"Test"},"questions":[]}}\n```',
  });
  const quiz = (await admin.generateQuiz(1, "Common Words", "Easy")) as {
    metadata: { quiz_name: string };
  };
  assert.equal(quiz.metadata.quiz_name, "Test");
  await assert.rejects(
    () => admin.generateQuiz(1, "Common Words", "Easy"),
    /Too many AI requests/
  );
});

test("Gemini primary takes precedence over PanDev when GOOGLE_GENAI_API_KEY is set", async () => {
  let pandevCalled = false;
  const result = await generateTextWithFallback("hello baybayin", {
    env: {
      GOOGLE_GENAI_API_KEY: "gemini-synthetic-key",
      PANDEV_API_KEY: "pandev-synthetic-key",
    },
    geminiGenerate: async () => "gemini-primary-answer",
    fetchImpl: async () => {
      pandevCalled = true;
      throw new Error("PanDev must not be called when Gemini succeeds");
    },
  });

  assert.equal(result, "gemini-primary-answer");
  assert.equal(pandevCalled, false);
});

test("PanDev fallback runs when GOOGLE_GENAI_API_KEY is missing and honors strict request/response contract", async () => {
  let capturedUrl = "";
  let capturedInit: RequestInit | undefined;

  const result = await generateTextWithFallback("translate house", {
    env: {
      GOOGLE_GENAI_API_KEY: "",
      PANDEV_API_KEY: "pandev-synthetic-key",
    },
    fetchImpl: async (input, init) => {
      capturedUrl = String(input);
      capturedInit = init;
      return new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: "||bahay||",
                reasoning_content: "internal chain of thought must be ignored",
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    },
  });

  assert.equal(result, "||bahay||");
  assert.equal(capturedUrl, `${DEFAULT_PANDEV_API_BASE}/chat/completions`);
  assert.equal(capturedInit?.method, "POST");

  const headers = capturedInit?.headers as Record<string, string>;
  assert.equal(headers.Authorization, "Bearer pandev-synthetic-key");

  const body = JSON.parse(String(capturedInit?.body));
  assert.equal(body.model, PANDEV_MODEL);
  assert.deepEqual(body.chat_template_kwargs, { enable_thinking: false });
  assert.deepEqual(body.messages, [{ role: "user", content: "translate house" }]);
});

test("PanDev fallback runs on transient Gemini errors and respects PANDEV_API_BASE override", async () => {
  let capturedUrl = "";

  const result = await generateTextWithFallback("hello", {
    env: {
      GOOGLE_GENAI_API_KEY: "gemini-synthetic-key",
      PANDEV_API_KEY: "pandev-synthetic-key",
      PANDEV_API_BASE: "https://custom-router.example.invalid/v1/",
    },
    geminiGenerate: async () => {
      const err = new Error("429 Too Many Requests: RESOURCE_EXHAUSTED");
      (err as Error & { status?: number }).status = 429;
      throw err;
    },
    fetchImpl: async (input) => {
      capturedUrl = String(input);
      return new Response(
        JSON.stringify({
          choices: [{ message: { content: "fallback-ok" } }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    },
  });

  assert.equal(result, "fallback-ok");
  assert.equal(
    capturedUrl,
    "https://custom-router.example.invalid/v1/chat/completions"
  );
});

test("PanDev fallback rejects responses with only reasoning_content and no message.content", async () => {
  await assert.rejects(
    () =>
      generateTextWithFallback("hello", {
        env: { PANDEV_API_KEY: "pandev-synthetic-key" },
        fetchImpl: async () =>
          new Response(
            JSON.stringify({
              choices: [
                {
                  message: {
                    reasoning_content: "thinking only",
                  },
                },
              ],
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          ),
      }),
    /empty response/
  );
});

test("errors never leak GOOGLE_GENAI_API_KEY or PANDEV_API_KEY and keys are never exposed via NEXT_PUBLIC_", async () => {
  const geminiSecret = "AIza-synthetic-secret-value-999";
  const pandevSecret = "sk-pandev-synthetic-secret-888";

  await assert.rejects(
    () =>
      generateTextWithFallback("hello", {
        env: {
          GOOGLE_GENAI_API_KEY: geminiSecret,
          PANDEV_API_KEY: pandevSecret,
        },
        geminiGenerate: async () => {
          throw new Error(`503 upstream failed for key ${geminiSecret}`);
        },
        fetchImpl: async () => {
          throw new Error(`network error with token ${pandevSecret}`);
        },
      }),
    (err: unknown) => {
      assert.ok(err instanceof Error);
      assert.equal(err.message.includes(geminiSecret), false);
      assert.equal(err.message.includes(pandevSecret), false);
      assert.equal(err.message.includes("[REDACTED]"), true);
      return true;
    }
  );

  // Verify no NEXT_PUBLIC_PANDEV or NEXT_PUBLIC_GOOGLE_GENAI references exist in app/components/lib.
  function scan(folder: string) {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      if (entry.name === "node_modules" || entry.isSymbolicLink()) continue;
      const fullPath = join(folder, entry.name);
      if (entry.isDirectory()) scan(fullPath);
      else if (/\.tsx?$/.test(entry.name)) {
        const content = readFileSync(fullPath, "utf8");
        assert.equal(
          /NEXT_PUBLIC_(?:PANDEV|GOOGLE_GENAI)/i.test(content),
          false,
          `Client-exposed AI secret reference in ${fullPath}`
        );
      }
    }
  }
  for (const dir of ["app", "components", "lib"]) {
    scan(join(process.cwd(), dir));
  }
});
