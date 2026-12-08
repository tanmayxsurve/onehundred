/**
 * Simple in-memory rate limiter for edge runtime
 * Uses sliding window counter approach
 */

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const store = new Map<string, RateLimitEntry>();

export interface RateLimitConfig {
  maxRequests: number;
  windowMs: number; // Time window in milliseconds
}

export function rateLimit(key: string, config: RateLimitConfig): { allowed: boolean; remaining: number; resetTime: number } {
  const now = Date.now();
  const entry = store.get(key);

  // Clean up old entries
  if (entry && now > entry.resetTime) {
    store.delete(key);
  }

  const current = store.get(key) || { count: 0, resetTime: now + config.windowMs };

  if (current.count >= config.maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetTime: current.resetTime,
    };
  }

  current.count++;
  store.set(key, current);

  return {
    allowed: true,
    remaining: config.maxRequests - current.count,
    resetTime: current.resetTime,
  };
}

export function getRateLimitKey(request: Request): string {
  // Only trust cf-connecting-ip header set by Cloudflare
  // Do NOT use x-forwarded-for as it can be spoofed
  // This requires the app to be deployed behind Cloudflare
  const ip = request.headers.get('cf-connecting-ip') || 'unknown';

  // Add User-Agent fingerprinting for additional protection
  const userAgent = request.headers.get('user-agent') || 'unknown';
  const fingerprint = `${ip}:${userAgent.substring(0, 50)}`;

  return fingerprint;
}
