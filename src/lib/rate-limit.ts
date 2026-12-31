/**
 * Simple fixed-window rate limiter.
 *
 * In-memory by design for a single Node process. For serverless or
 * horizontally-scaled deployments, replace the Map with a shared store
 * (Upstash Redis, Vercel KV, etc.) — the interface stays the same.
 */

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

// Occasionally clear expired buckets so the map does not grow forever.
setInterval(
  () => {
    const now = Date.now();
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt < now) buckets.delete(key);
    }
  },
  10 * 60 * 1000,
).unref?.();

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
}

export function rateLimit(
  key: string,
  limit = 5,
  windowMs = 60 * 1000,
): RateLimitResult {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt < now) {
    const resetAt = now + windowMs;
    buckets.set(key, { count: 1, resetAt });
    return { success: true, limit, remaining: limit - 1, resetAt };
  }

  bucket.count += 1;
  return {
    success: bucket.count <= limit,
    limit,
    remaining: Math.max(0, limit - bucket.count),
    resetAt: bucket.resetAt,
  };
}

/**
 * Best-effort client IP for rate-limit keys. Never used for authorization.
 *
 * Preference order: ingress-set headers first (Cloudflare, nginx) because
 * they are overwritten by trusted proxies; `x-forwarded-for` last, since its
 * first value is client-supplied unless ingress strips it. The deployment
 * MUST strip/overwrite client-provided XFF (see docs/security-audit.md F2) —
 * on Vercel/Cloudflare this is default behavior; on self-hosted ingress
 * configure `proxy_set_header X-Forwarded-For $remote_addr` equivalently.
 */
export function getClientIp(headers: Headers): string {
  const cf = headers.get("cf-connecting-ip");
  if (cf) return cf.trim();
  const real = headers.get("x-real-ip");
  if (real) return real.trim();
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return "unknown";
}
