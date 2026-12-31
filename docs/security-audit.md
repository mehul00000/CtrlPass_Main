# Xebure Security Audit Report

**Methodology:** [security-audit-skill](https://github.com/cloudflare/security-audit-skill) (Cloudflare) — source-first review across the applicable attack classes: injection, access control, resource & file handling, resource exhaustion, web protocol/auth, client-side, data lifecycle, supply chain, deployment.

**Scope:** the full Xebure Next.js application (`src/`, `next.config.ts`, dependencies). Public website; no authentication or admin surface exists yet (Phase 2).

**Evidence bar:** `confirmed` requires a complete source trace naming the trust boundary, affected principal/resource and concrete result. `needs_validation` records name the exact missing deployment fact. Severity applies to `confirmed` only.

**Target state:** commit at audit time — Xebure v1.0 MVP build (Next.js 15.5.28), clean worktree.

---

## Confirmed findings (fixed in this pass)

### F1 — Unbounded request body buffered before validation
- **Class:** resource exhaustion / availability
- **Boundary:** unauthenticated internet user → `POST /api/project-request`, `POST /api/contact`
- **Evidence:** `src/app/api/project-request/route.ts` — `await request.formData()` buffers the entire body (all files fully in memory) before the 10 MB-per-file / 5-file checks run. App Router route handlers have **no default body limit** (unlike the Pages Router's 1 MB), so a single multi-gigabyte multipart POST exhausts server memory and stops the shared service. Same shape in `/api/contact` via `request.json()`.
- **Severity:** high (unauthenticated remote stop of a shared service) — on platforms with an ingress body cap (Vercel ≈ 4.5 MB) the effect is bounded; on self-hosted `next start` it is fully realizable.
- **Fix (applied):** early `Content-Length` guard via `src/lib/http/body-limit.ts` — 60 MB for the project pipeline (5 × 10 MB + overhead), 64 KB for contact JSON — returning `413` before buffering.
- **Residual:** a chunked request without `Content-Length` bypasses the header check. **Enforce an ingress body limit (reverse proxy / platform) in production.**

### F2 — Rate-limit key trusts client-supplied header
- **Class:** access control (control weakening)
- **Boundary:** unauthenticated user → rate limiter on both public POST endpoints
- **Evidence:** `src/lib/rate-limit.ts` `getClientIp()` read `x-forwarded-for` first, whose first hop is client-controlled whenever traffic reaches Node directly. Rotating the header defeats the 5-per-10-minutes lead throttle → unlimited lead-store and email spend.
- **Severity:** medium (fully defeats an explicit control; consequences are spam + spend, not data access)
- **Fix (applied):** preference order is now ingress-set headers (`cf-connecting-ip` → `x-real-ip` → `x-forwarded-for`).
- **Residual → needs validation:** the deployment must strip/overwrite client-provided `X-Forwarded-For`. True by default on Vercel/Cloudflare; on self-hosted ingress set `proxy_set_header X-Forwarded-For $remote_addr` (nginx) or equivalent. **Owner check:** send a request with a forged XFF and confirm the app logs the real address.

### F3 — Unhandled email-provider rejection can crash the Node process
- **Class:** availability / error handling
- **Boundary:** any visitor triggering the contact flow once a real `EMAIL_API_KEY` is configured
- **Evidence:** `src/app/api/contact/route.ts` called `getEmailService().sendContactNotification(contact)` **without `await`** — inside a try/catch, so the rejection escaped the handler entirely. With `ResendEmailService`, a 4xx (unverified sending domain, malformed address) rejects asynchronously; Node ≥15 treats unhandled rejections as fatal → remote-triggerable process crash loop.
- **Severity:** medium (remote crash requires a provider error, which an attacker can provoke by submitting an address that the provider rejects)
- **Fix (applied):** `await` added; provider failures log and leave the user-facing flow intact.

### F4 — Concurrent lead writes could silently drop submissions
- **Class:** data lifecycle / race (TOCTOU on read-modify-write)
- **Boundary:** two simultaneous public submissions → JSON lead store
- **Evidence:** `src/lib/db/store.ts` performed unsynchronized read → mutate → write cycles on `leads.json`; two concurrent requests could overwrite each other's insert — directly violating the primary business invariant ("project submissions must not disappear", docs/trd.md §54).
- **Severity:** low (dev-grade store, single instance; consequence is lost leads, not disclosure)
- **Fix (applied):** all mutators serialize behind a promise mutex (`withLock`). A database transaction replaces this when the store moves to PostgreSQL.

### F5 — No security response headers
- **Class:** deployment hardening / clickjacking
- **Evidence:** `next.config.ts` defined no headers — no CSP, no `frame-ancestors`, no `nosniff`, `HSTS`, `Referrer-Policy`, `Permissions-Policy`. docs/security.md §30–31 explicitly requires frame protection.
- **Severity:** low (public marketing pages; no authenticated UI exists yet to clickjack)
- **Fix (applied):** full header set in `next.config.ts`, including CSP (`frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`) plus `X-Frame-Options: DENY`.
- **Accepted tradeoff:** `script-src 'unsafe-inline'` is required by the Next.js streaming bootstrap and JSON-LD block; no external scripts are loaded. Upgrade path if third-party scripts ever arrive: nonce-based CSP via middleware.

### F6 — zod memory exhaustion on oversized collections (GHSA-mrhx-c7xc-m3w5)
- **Class:** resource exhaustion via dependency
- **Evidence:** `npm audit --omit=dev` flags zod < 4.6.6 (high): oversized arrays can exhaust memory before `.max()` enforcement. Our exposure: the `references`/`services` arrays built from `formData.getAll()` before schema validation, bounded only by the body size.
- **Severity:** medium pre-fix (bounded by F1's 60 MB cap), informational post-fix
- **Fix (applied):** arrays sliced to their schema maxima **before** zod runs. **Follow-up:** migrate to zod 4 (breaking change, scheduled with the Prisma migration).

---

## Needs validation (deployment facts outside the repository)

### V1 — In-memory rate limiter is per-process
Fixed-window counters live in a `Map` (src/lib/rate-limit.ts). Multi-instance/serverless deployments multiply the effective limit by instance count. Replace with a shared store (Upstash Redis, Vercel KV) when deploying beyond one Node process. **Resolves by:** checking the production topology.

### V2 — Placeholder canonical domain
`NEXT_PUBLIC_SITE_URL` defaults to `https://xebure.com`; if unset in production, canonical/OG metadata and the Resend `from` domain point at the placeholder. **Resolves by:** confirming the env var in the production environment.

### V3 — Chunked-upload ingress limit (residual of F1)
**Resolves by:** verifying the proxy/platform maximum request body size covers both POST endpoints.

## Rejected candidates (checked, not vulnerabilities)

- **JSON-LD `dangerouslySetInnerHTML`** — content is server-generated constants; no user input reaches it. If lead data ever does, escape `<` as `\u003c`.
- **Path traversal in uploads** — storage keys are `${serverUUID}/${randomUUID}.${allowlisted-ext}`; no user-supplied path component is ever joined. ZIPs are never extracted.
- **XSS** — React auto-escaping throughout; no `dangerouslySetInnerHTML` on dynamic content; no `href` built from user input (all URLs validated to `https?://` before storage).
- **SQL injection** — no SQL; JSON store uses `JSON.stringify`/`parse`.
- **SSRF / open redirect** — the server never fetches or redirects to user-supplied URLs.
- **CSRF** — public endpoints are cookie-less; no ambient credential exists to ride. Revisit when admin auth lands (SameSite + origin checks per docs/security.md §12).
- **IDOR** — the only exposed identifier (`XB-1001`) is a display number; record lookup uses server-generated UUIDs and no public GET-by-id exists.
- **Weak randomness** — IDs and storage keys use `crypto.randomUUID` (CSPRNG).

## Supply chain

`npm audit --omit=dev`: **zod** (fixed via mitigation F6, upgrade tracked) and **postcss ≤8.5.22 bundled in Next 15.5.28** (high — build-time only; requires processing attacker-controlled CSS to trigger, ours is first-party). Both clear with the Next 16 major upgrade; deferred as breaking. Dev-only audit clean. Lockfile committed; re-run `npm audit` in CI per docs/trd.md §42.

## Verified working (security tests exercised this build)

- Valid multipart submission with PNG → lead `XB-1001`, file stored under server-generated key, activity logged.
- Disallowed `.txt` upload → rejected with safe error.
- Empty name / invalid email / short description → `400` with per-field errors, no internal details.
- Honeypot submission → fake success, nothing persisted.
- Contact submission → stored, notification dispatched (awaited).

## Coverage statement

Single-pass source review of every route, API handler, lib module and config file plus dependency audit. This is a partial-coverage statement: no penetration testing, no fuzzing, no dependency-license review, and the three `needs_validation` items remain open. Re-run after the Phase 2 admin/auth work lands.
