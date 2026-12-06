interface RateLimitConfig {
  requests: number;
  window: number; // milliseconds
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const memoryStore = new Map<string, RateLimitEntry>();

export function checkRateLimit(
  key: string,
  config: RateLimitConfig
): { allowed: boolean; remaining: number; resetAt: number; retryAfter?: number } {
  const now = Date.now();
  const entry = memoryStore.get(key);

  if (!entry || now > entry.resetAt) {
    const resetAt = now + config.window;
    memoryStore.set(key, { count: 1, resetAt });
    return { allowed: true, remaining: config.requests - 1, resetAt };
  }

  if (entry.count >= config.requests) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: entry.resetAt,
      retryAfter: Math.ceil((entry.resetAt - now) / 1000),
    };
  }

  entry.count++;
  return { allowed: true, remaining: config.requests - entry.count, resetAt: entry.resetAt };
}

export function getRateLimitHeaders(result: ReturnType<typeof checkRateLimit>) {
  return {
    'X-RateLimit-Limit': config.requests.toString(),
    'X-RateLimit-Remaining': result.remaining.toString(),
    'X-RateLimit-Reset': Math.ceil(result.resetAt / 1000).toString(),
    ...(result.retryAfter ? { 'Retry-After': result.retryAfter.toString() } : {}),
  };
}

const config = { requests: 100, window: 60_000 }; // default

export function createRateLimiter(customConfig: Partial<RateLimitConfig> = {}) {
  const finalConfig = { ...config, ...customConfig };
  return (key: string) => checkRateLimit(key, finalConfig);
}

// Cleanup old entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of memoryStore.entries()) {
    if (now > entry.resetAt) memoryStore.delete(key);
  }
}, 5 * 60 * 1000); // Every 5 minutes