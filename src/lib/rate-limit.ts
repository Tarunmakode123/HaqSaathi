import { NextRequest, NextResponse } from "next/server";
import { Language } from "@/types/haqsaathi";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export interface RateLimiter {
  check: (key: string, limit: number, windowMs?: number) => RateLimitResult;
  reset: () => void;
}

/**
 * In-memory sliding-window rate limiter keyed by client IP.
 *
 * NOTE: On serverless platforms (like Vercel), memory is per-instance and
 * best-effort across concurrent cold starts. Replace this implementation with
 * Upstash Redis (`@upstash/ratelimit`) using the same `RateLimiter` interface
 * when moving to multi-region distributed enforcement.
 */
class SlidingWindowRateLimiter implements RateLimiter {
  private hits = new Map<string, number[]>();

  check(key: string, limit: number, windowMs = 60_000): RateLimitResult {
    const now = Date.now();
    const cutoff = now - windowMs;
    const timestamps = (this.hits.get(key) ?? []).filter((ts) => ts > cutoff);

    if (timestamps.length >= limit) {
      const oldest = timestamps[0] ?? now;
      const retryAfterMs = Math.max(1000, oldest + windowMs - now);
      this.hits.set(key, timestamps);
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
      };
    }

    timestamps.push(now);
    this.hits.set(key, timestamps);
    return {
      allowed: true,
      remaining: Math.max(0, limit - timestamps.length),
      retryAfterSeconds: 0,
    };
  }

  reset() {
    this.hits.clear();
  }
}

export const rateLimiter: RateLimiter = new SlidingWindowRateLimiter();

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const firstIp = forwarded.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  return realIp || "unknown";
}

export const RATE_LIMIT_MESSAGES: Record<Language, string> = {
  en: "Too many requests right now. Please wait a few seconds and try again.",
  hi: "अभी बहुत अधिक अनुरोध आए हैं। कृपया कुछ सेकंड प्रतीक्षा करें और फिर प्रयास करें।",
  mr: "सध्या खूप जास्त विनंत्या आल्या आहेत. कृपया काही सेकंद थांबा आणि पुन्हा प्रयत्न करा.",
};

export function createRateLimitResponse(
  retryAfterSeconds: number,
  language: Language = "en"
) {
  return NextResponse.json(
    {
      error: RATE_LIMIT_MESSAGES[language],
      messages: RATE_LIMIT_MESSAGES,
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfterSeconds),
      },
    }
  );
}

export function enforceRateLimit(
  req: NextRequest,
  routeKey: string,
  limitPerMinute: number,
  language: Language = "en"
): NextResponse | null {
  const ip = getClientIp(req);
  const result = rateLimiter.check(`${routeKey}:${ip}`, limitPerMinute, 60_000);
  if (!result.allowed) {
    return createRateLimitResponse(result.retryAfterSeconds, language);
  }
  return null;
}
