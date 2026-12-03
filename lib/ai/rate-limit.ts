export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export interface SlidingWindowRateLimiterOptions {
  maxRequests: number;
  windowMs: number;
  maxTrackedUsers?: number;
}

export interface SlidingWindowRateLimiter {
  check(userId: string, now?: number): RateLimitResult;
  reset(userId?: string): void;
}

export const DEFAULT_AI_RATE_LIMIT_MAX = 15;
export const DEFAULT_AI_RATE_LIMIT_WINDOW_MS = 60_000;

export function createSlidingWindowRateLimiter(
  options: SlidingWindowRateLimiterOptions
): SlidingWindowRateLimiter {
  const { maxRequests, windowMs, maxTrackedUsers = 1000 } = options;
  const buckets = new Map<string, number[]>();

  function pruneStaleBuckets(now: number): void {
    if (buckets.size <= maxTrackedUsers) {
      return;
    }
    for (const [key, timestamps] of buckets.entries()) {
      const active = timestamps.filter((t) => now - t < windowMs);
      if (active.length === 0) {
        buckets.delete(key);
      } else {
        buckets.set(key, active);
      }
    }
  }

  return {
    check(userId: string, now = Date.now()): RateLimitResult {
      const key = userId.trim();
      if (!key) {
        return {
          allowed: false,
          remaining: 0,
          retryAfterSeconds: Math.ceil(windowMs / 1000),
        };
      }

      pruneStaleBuckets(now);

      const previous = buckets.get(key) ?? [];
      const active = previous.filter((timestamp) => now - timestamp < windowMs);

      if (active.length >= maxRequests) {
        buckets.set(key, active);
        const oldestActive = active[0] ?? now;
        const retryAfterMs = Math.max(1000, windowMs - (now - oldestActive));
        return {
          allowed: false,
          remaining: 0,
          retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
        };
      }

      active.push(now);
      buckets.set(key, active);
      return {
        allowed: true,
        remaining: Math.max(0, maxRequests - active.length),
        retryAfterSeconds: 0,
      };
    },

    reset(userId?: string): void {
      if (typeof userId === "string") {
        buckets.delete(userId.trim());
      } else {
        buckets.clear();
      }
    },
  };
}

export const aiRateLimiter = createSlidingWindowRateLimiter({
  maxRequests: DEFAULT_AI_RATE_LIMIT_MAX,
  windowMs: DEFAULT_AI_RATE_LIMIT_WINDOW_MS,
});

export function assertAIRateLimit(
  userId: string,
  limiter: SlidingWindowRateLimiter = aiRateLimiter
): void {
  const result = limiter.check(userId);
  if (!result.allowed) {
    throw new Error(
      `Too many AI requests. Please try again in ${result.retryAfterSeconds} seconds.`
    );
  }
}
