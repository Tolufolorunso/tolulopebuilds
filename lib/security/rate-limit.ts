/**
 * Bounded in-memory sliding-window rate limiter for single-instance v1 APIs.
 * Stores only hashed/raw client IP keys and timestamps in memory with an upper
 * bound on tracked keys so memory stays predictable without external Redis.
 */

export interface RateLimitConfig {
  limit: number;
  windowMs: number;
  maxEntries?: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

const DEFAULT_MAX_ENTRIES = 2000;

export class SlidingWindowRateLimiter {
  private readonly store = new Map<string, number[]>();
  private readonly limit: number;
  private readonly windowMs: number;
  private readonly maxEntries: number;

  constructor(config: RateLimitConfig) {
    this.limit = config.limit;
    this.windowMs = config.windowMs;
    this.maxEntries = config.maxEntries ?? DEFAULT_MAX_ENTRIES;
  }

  check(key: string, now = Date.now()): RateLimitResult {
    const windowStart = now - this.windowMs;
    const existing = this.store.get(key) ?? [];
    const recent = existing.filter((timestamp) => timestamp > windowStart);

    if (recent.length >= this.limit) {
      this.store.set(key, recent);
      const oldest = recent[0] ?? now;
      const retryAfterMs = Math.max(1000, oldest + this.windowMs - now);
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
      };
    }

    if (!this.store.has(key) && this.store.size >= this.maxEntries) {
      this.prune(now);
      if (this.store.size >= this.maxEntries) {
        const oldestKey = this.store.keys().next().value;
        if (oldestKey !== undefined) {
          this.store.delete(oldestKey);
        }
      }
    }

    recent.push(now);
    this.store.set(key, recent);

    return {
      allowed: true,
      remaining: Math.max(0, this.limit - recent.length),
      retryAfterSeconds: 0,
    };
  }

  private prune(now: number) {
    const windowStart = now - this.windowMs;
    for (const [entryKey, timestamps] of this.store.entries()) {
      const recent = timestamps.filter((timestamp) => timestamp > windowStart);
      if (recent.length === 0) {
        this.store.delete(entryKey);
      } else {
        this.store.set(entryKey, recent);
      }
    }
  }
}

export function getClientIpKey(headers: Headers): string {
  // Prioritize platform-authoritative single-IP headers before proxy chains.
  const directHeaders = [
    "x-nf-client-connection-ip",
    "cf-connecting-ip",
    "x-real-ip",
  ];

  for (const headerName of directHeaders) {
    const value = headers.get(headerName)?.trim();
    if (value) return value.slice(0, 128);
  }

  const vercelForwarded = headers.get("x-vercel-forwarded-for");
  if (vercelForwarded) {
    const hops = vercelForwarded
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    const rightmost = hops[hops.length - 1];
    if (rightmost) return rightmost.slice(0, 128);
  }

  // Standard reverse proxies append the real client IP to the right of X-Forwarded-For.
  const forwardedFor = headers.get("x-forwarded-for");
  if (forwardedFor) {
    const hops = forwardedFor
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    const rightmost = hops[hops.length - 1];
    if (rightmost) return rightmost.slice(0, 128);
  }

  return "unknown";
}

const globalForRateLimit = globalThis as typeof globalThis & {
  __tolulopebuildsContactRateLimiter?: SlidingWindowRateLimiter;
  __tolulopebuildsLoginRateLimiter?: SlidingWindowRateLimiter;
  __tolulopebuildsPasswordResetRateLimiter?: SlidingWindowRateLimiter;
  __tolulopebuildsAiFinderRateLimiter?: SlidingWindowRateLimiter;
};

export function getContactRateLimiter(): SlidingWindowRateLimiter {
  if (!globalForRateLimit.__tolulopebuildsContactRateLimiter) {
    globalForRateLimit.__tolulopebuildsContactRateLimiter =
      new SlidingWindowRateLimiter({
        limit: 5,
        windowMs: 15 * 60 * 1000,
        maxEntries: 2000,
      });
  }
  return globalForRateLimit.__tolulopebuildsContactRateLimiter;
}

export function getLoginRateLimiter(): SlidingWindowRateLimiter {
  if (!globalForRateLimit.__tolulopebuildsLoginRateLimiter) {
    globalForRateLimit.__tolulopebuildsLoginRateLimiter =
      new SlidingWindowRateLimiter({
        limit: 10,
        windowMs: 15 * 60 * 1000,
        maxEntries: 2000,
      });
  }
  return globalForRateLimit.__tolulopebuildsLoginRateLimiter;
}

export function getPasswordResetRateLimiter(): SlidingWindowRateLimiter {
  if (!globalForRateLimit.__tolulopebuildsPasswordResetRateLimiter) {
    globalForRateLimit.__tolulopebuildsPasswordResetRateLimiter =
      new SlidingWindowRateLimiter({
        limit: 5,
        windowMs: 15 * 60 * 1000,
        maxEntries: 2000,
      });
  }
  return globalForRateLimit.__tolulopebuildsPasswordResetRateLimiter;
}

export function getAiFinderRateLimiter(): SlidingWindowRateLimiter {
  if (!globalForRateLimit.__tolulopebuildsAiFinderRateLimiter) {
    globalForRateLimit.__tolulopebuildsAiFinderRateLimiter =
      new SlidingWindowRateLimiter({
        limit: 6,
        windowMs: 15 * 60 * 1000,
        maxEntries: 2000,
      });
  }
  return globalForRateLimit.__tolulopebuildsAiFinderRateLimiter;
}
