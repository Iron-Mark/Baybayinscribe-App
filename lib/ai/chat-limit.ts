import { createHash } from "node:crypto";
import { assertAIRateLimit, createSlidingWindowRateLimiter } from "./rate-limit";

const TEN_MINUTES = 10 * 60 * 1000;

export const chatAttemptLimiter = createSlidingWindowRateLimiter({
  maxRequests: 8,
  windowMs: 60_000,
});

export const chatModelLimiter = createSlidingWindowRateLimiter({
  maxRequests: 4,
  windowMs: TEN_MINUTES,
});

export const chatGlobalLimiter = createSlidingWindowRateLimiter({
  maxRequests: 20,
  windowMs: TEN_MINUTES,
});

export function resetChatLimits(): void {
  chatAttemptLimiter.reset();
  chatModelLimiter.reset();
  chatGlobalLimiter.reset();
}

export function chatActorKey(headerList: Headers, userId?: string): string {
  if (userId) return `user:${userId}`;
  const forwarded = headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  const ip = forwarded || headerList.get("x-real-ip")?.trim() || "unknown";
  const digest = createHash("sha256").update(ip).digest("hex").slice(0, 16);
  return `guest:${digest}`;
}

export function assertChatAttempt(actorKey: string): void {
  assertAIRateLimit(actorKey, chatAttemptLimiter);
}

export function assertChatModelBudget(actorKey: string): void {
  assertAIRateLimit(actorKey, chatModelLimiter);
  assertAIRateLimit("global-chat", chatGlobalLimiter);
}
