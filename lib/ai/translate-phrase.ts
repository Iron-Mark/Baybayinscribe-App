import {
  CHAT_BLOCKED_MESSAGE,
  CHAT_TOO_LONG_MESSAGE,
  CHAT_UNAVAILABLE_MESSAGE,
  publicChatError,
  screenTranslatablePhrase,
} from "./chat-guard";
import { localTranslation } from "./lesson-glossary";
import { generateWithPanDev, isTransientAIError } from "./provider";
import { assertAIRateLimit, createSlidingWindowRateLimiter } from "./rate-limit";

const TEN_MINUTES = 10 * 60 * 1000;
const TTL_MS = 60 * 60 * 1000;
const MAX_ENTRIES = 200;

const attemptLimiter = createSlidingWindowRateLimiter({
  maxRequests: 8,
  windowMs: 60_000,
});

const modelLimiter = createSlidingWindowRateLimiter({
  maxRequests: 4,
  windowMs: TEN_MINUTES,
});

const globalLimiter = createSlidingWindowRateLimiter({
  maxRequests: 20,
  windowMs: TEN_MINUTES,
});

const cache = new Map<string, { value: string; expires: number }>();

export type TranslateDirection = "en-tl" | "tl-en";

export type TranslateReply =
  | { ok: true; text: string }
  | { ok: false; text: string };

export const TRANSLATE_UNAVAILABLE_MESSAGE = "Translation is not available right now.";

export function resetTranslatePhraseState(): void {
  attemptLimiter.reset();
  modelLimiter.reset();
  globalLimiter.reset();
  cache.clear();
}

function readCache(key: string, now = Date.now()): string | undefined {
  const hit = cache.get(key);
  if (!hit) return undefined;
  if (hit.expires <= now) {
    cache.delete(key);
    return undefined;
  }
  return hit.value;
}

function writeCache(key: string, value: string, now = Date.now()): void {
  const phrase = value.trim();
  if (!phrase || phrase.length > 200) return;
  if (cache.size >= MAX_ENTRIES) {
    const oldest = cache.keys().next().value;
    if (oldest) cache.delete(oldest);
  }
  cache.set(key, { value: phrase, expires: now + TTL_MS });
}

export function latinPhrase(raw: string): string {
  const line = raw
    .split(/\r?\n/)
    .map((part) => part.trim())
    .find(Boolean) ?? "";
  const stripped = line
    .replace(/^["'`]+|["'`]+$/g, "")
    .replace(/^(tagalog|filipino|english|translation)\s*:\s*/i, "")
    .replace(/[\u1700-\u171F]/g, "");
  return stripped
    .replace(/[^A-Za-z\s'-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 200);
}

function promptFor(direction: TranslateDirection, phrase: string): string {
  const instruction =
    direction === "en-tl"
      ? "Translate the English into Tagalog. Reply with only the Tagalog phrase in Latin letters. No Baybayin and no notes."
      : "Translate the Tagalog into English. Reply with only the English phrase. No notes.";
  return `${instruction}\n\n${phrase}`;
}

function failure(error: unknown): TranslateReply {
  const message =
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
      ? error.message
      : "";
  const safe = publicChatError(message);
  if (safe === CHAT_UNAVAILABLE_MESSAGE) {
    return { ok: false, text: TRANSLATE_UNAVAILABLE_MESSAGE };
  }
  return { ok: false, text: safe };
}

export async function translatePhrase(
  text: string,
  direction: TranslateDirection,
  options: {
    apiKey?: string;
    apiBase?: string;
    fetchImpl?: typeof fetch;
    actorKey?: string;
  } = {}
): Promise<TranslateReply> {
  const actorKey = options.actorKey?.trim() || "guest:unknown";
  try {
    assertAIRateLimit(actorKey, attemptLimiter);
  } catch (error) {
    return failure(error);
  }

  const screened = screenTranslatablePhrase(text);
  if (!screened.ok) {
    const message =
      screened.message === CHAT_BLOCKED_MESSAGE
        ? CHAT_BLOCKED_MESSAGE
        : screened.message === CHAT_TOO_LONG_MESSAGE
          ? CHAT_TOO_LONG_MESSAGE
          : TRANSLATE_UNAVAILABLE_MESSAGE;
    return { ok: false, text: message };
  }

  const local = localTranslation(screened.normalized, direction);
  if (local) return { ok: true, text: local };

  const cacheKey = `${direction}:${screened.normalized.toLowerCase()}`;
  const cached = readCache(cacheKey);
  if (cached) return { ok: true, text: cached };

  const apiKey = options.apiKey?.trim() || "";
  if (!apiKey) return { ok: false, text: TRANSLATE_UNAVAILABLE_MESSAGE };

  try {
    assertAIRateLimit(`${actorKey}:model`, modelLimiter);
    assertAIRateLimit("global-translate", globalLimiter);
  } catch (error) {
    return failure(error);
  }

  const request = () =>
    generateWithPanDev(promptFor(direction, screened.normalized), {
      apiKey,
      apiBase: options.apiBase,
      fetchImpl: options.fetchImpl,
    });

  try {
    let raw: string;
    try {
      raw = await request();
    } catch (error) {
      if (!isTransientAIError(error)) throw error;
      raw = await request();
    }
    const phrase = latinPhrase(raw);
    if (!phrase) return { ok: false, text: TRANSLATE_UNAVAILABLE_MESSAGE };
    writeCache(cacheKey, phrase);
    return { ok: true, text: phrase };
  } catch {
    return { ok: false, text: TRANSLATE_UNAVAILABLE_MESSAGE };
  }
}
