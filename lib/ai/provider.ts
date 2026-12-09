import { GoogleGenerativeAI } from "@google/generative-ai";

export const DEFAULT_PANDEV_API_BASE = "https://llmrouter.boyemma.com/v1";
export const PANDEV_MODEL = "auto";
const GEMINI_MODEL = "gemini-2.0-flash";
const TRANSIENT_HTTP_STATUSES = new Set([408, 429, 500, 502, 503, 504]);

export interface AIProviderEnv {
  GOOGLE_GENAI_API_KEY?: string;
  PANDEV_API_KEY?: string;
  PANDEV_API_BASE?: string;
}

export interface GenerateTextOptions {
  env?: AIProviderEnv;
  fetchImpl?: typeof fetch;
  geminiGenerate?: (promptText: string, apiKey: string) => Promise<string>;
}

interface PanDevChoiceMessage {
  content?: unknown;
}

interface PanDevChoice {
  message?: PanDevChoiceMessage;
}

interface PanDevCompletionResponse {
  choices?: PanDevChoice[];
}

export function sanitizeSecretError(
  error: unknown,
  secrets: Array<string | undefined>
): Error {
  const rawMessage =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : "AI request failed";

  let sanitized = rawMessage;
  for (const secret of secrets) {
    if (secret && secret.length > 0) {
      sanitized = sanitized.split(secret).join("[REDACTED]");
    }
  }

  return new Error(sanitized);
}

export function isTransientAIError(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return typeof error === "string" && isTransientErrorText(error);
  }

  const record = error as {
    status?: unknown;
    statusCode?: unknown;
    code?: unknown;
    name?: unknown;
    message?: unknown;
    cause?: unknown;
  };

  if (
    typeof record.status === "number" &&
    TRANSIENT_HTTP_STATUSES.has(record.status)
  ) {
    return true;
  }

  if (
    typeof record.statusCode === "number" &&
    TRANSIENT_HTTP_STATUSES.has(record.statusCode)
  ) {
    return true;
  }

  if (record.name === "AbortError" || record.name === "TimeoutError") {
    return true;
  }

  if (
    typeof record.code === "string" &&
    /^(ECONNRESET|ECONNREFUSED|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|UND_ERR_)/i.test(
      record.code
    )
  ) {
    return true;
  }

  if (typeof record.message === "string" && isTransientErrorText(record.message)) {
    return true;
  }

  if (record.cause && record.cause !== error) {
    return isTransientAIError(record.cause);
  }

  return false;
}

function isTransientErrorText(message: string): boolean {
  return /\b(408|429|500|502|503|504)\b|rate.?limit|quota|resource.?exhausted|overloaded|temporarily.?unavailable|service.?unavailable|timeout|timed.?out|fetch failed|network|econnreset|etimedout|enotfound/i.test(
    message
  );
}

export function buildPanDevCompletionsUrl(apiBase?: string): string {
  const normalizedBase = (apiBase?.trim() || DEFAULT_PANDEV_API_BASE).replace(
    /\/+$/,
    ""
  );
  return `${normalizedBase}/chat/completions`;
}

export async function generateWithPanDev(
  promptText: string,
  options: {
    apiKey: string;
    apiBase?: string;
    fetchImpl?: typeof fetch;
  }
): Promise<string> {
  const fetchFn = options.fetchImpl ?? fetch;
  const endpoint = buildPanDevCompletionsUrl(options.apiBase);

  const response = await fetchFn(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${options.apiKey}`,
    },
    signal: AbortSignal.timeout(55_000),
    body: JSON.stringify({
      model: PANDEV_MODEL,
      messages: [{ role: "user", content: promptText }],
      chat_template_kwargs: { enable_thinking: false },
    }),
  });

  if (!response.ok) {
    throw new Error(`PanDev fallback failed with status ${response.status}`);
  }

  const data = (await response.json()) as PanDevCompletionResponse;
  const content = data?.choices?.[0]?.message?.content;

  if (typeof content !== "string" || content.trim().length === 0) {
    throw new Error("PanDev fallback returned an empty response");
  }

  return content;
}

async function defaultGeminiGenerate(
  promptText: string,
  apiKey: string
): Promise<string> {
  const model = new GoogleGenerativeAI(apiKey).getGenerativeModel({
    model: GEMINI_MODEL,
  });
  const response = await model.generateContent([promptText]);
  return response.response.text();
}

export async function generateTextWithFallback(
  promptText: string,
  options: GenerateTextOptions = {}
): Promise<string> {
  const env = options.env ?? process.env;
  const geminiKey = env.GOOGLE_GENAI_API_KEY?.trim() || "";
  const pandevKey = env.PANDEV_API_KEY?.trim() || "";
  const pandevBase = env.PANDEV_API_BASE?.trim() || undefined;
  const secrets = [geminiKey, pandevKey];
  const runGemini = options.geminiGenerate ?? defaultGeminiGenerate;

  if (geminiKey) {
    try {
      return await runGemini(promptText, geminiKey);
    } catch (geminiError) {
      if (pandevKey && isTransientAIError(geminiError)) {
        try {
          return await generateWithPanDev(promptText, {
            apiKey: pandevKey,
            apiBase: pandevBase,
            fetchImpl: options.fetchImpl,
          });
        } catch (pandevError) {
          throw sanitizeSecretError(pandevError, secrets);
        }
      }
      throw sanitizeSecretError(geminiError, secrets);
    }
  }

  if (pandevKey) {
    try {
      return await generateWithPanDev(promptText, {
        apiKey: pandevKey,
        apiBase: pandevBase,
        fetchImpl: options.fetchImpl,
      });
    } catch (pandevError) {
      throw sanitizeSecretError(pandevError, secrets);
    }
  }

  throw new Error("GOOGLE_GENAI_API_KEY is not set");
}

export function extractJsonText(rawText: string): string {
  return rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
}
