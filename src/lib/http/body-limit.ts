/**
 * Request-body size guard (resource-exhaustion control).
 *
 * Next.js App Router route handlers do not impose the 1MB body limit the
 * Pages Router had — `request.formData()` / `request.json()` buffer the full
 * stream before any field-level validation runs. This guard rejects
 * oversized bodies at the last trusted decision point, before buffering.
 *
 * Remaining gap: a chunked request without Content-Length bypasses this
 * check — enforce a platform/ingress body limit in production (documented in
 * docs/security-audit.md, F1).
 */

export function bodyTooLarge(request: Request, maxBytes: number): boolean {
  const contentLength = request.headers.get("content-length");
  if (!contentLength) return false; // chunked — enforce at ingress
  const size = Number.parseInt(contentLength, 10);
  return Number.isFinite(size) && size > maxBytes;
}

export const MAX_PROJECT_REQUEST_BODY_BYTES = 60 * 1024 * 1024; // 5 files × 10MB + form overhead
export const MAX_CONTACT_BODY_BYTES = 64 * 1024; // JSON only
