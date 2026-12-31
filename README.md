# XEBURE — Digital Design & Development Studio

> **We build digital experiences people remember.**

The Xebure website is simultaneously the studio's marketing site, portfolio,
lead-generation platform and proof of capability — built exactly to
`docs/prd.md`, `docs/trd.md` and `docs/security.md`.

Dark, editorial, cyan-accented design language with GSAP scroll choreography,
Lenis smooth scrolling and a Three.js hero — all progressive enhancements
over a fully accessible, server-rendered experience.

---

## Stack

| Layer      | Technology                                        |
| ---------- | ------------------------------------------------- |
| Framework  | Next.js 15 (App Router) · React 19 · TypeScript   |
| Styling    | Tailwind CSS 4 · Geist Sans / Geist Mono          |
| Motion     | GSAP + ScrollTrigger · Lenis · Framer Motion      |
| 3D         | Three.js (code-split, client-only, graceful fallback) |
| Validation | Zod (shared client + server schemas)              |
| Data       | Data-driven content in `src/data`                 |
| Leads      | JSON store (dev) behind a repository interface    |

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

```bash
npm run build      # production build
npm run start      # serve the production build
npm run lint       # eslint
```

## Routes

```text
/                    Homepage: hero (3D) → selected work (parallax masonry)
                     → axis shift (horizontal scroll) → services
                     → capabilities bento → archive marquee → why Xebure
                     → process → testimonials → final CTA → footer
/work                Project grid with category filtering
/work/[slug]         Case study (challenge → strategy → design → dev → results)
/services            Service index
/services/[slug]     Service detail (problem → approach → deliverables → FAQ)
/about               Team, beliefs, capabilities
/process             Five-stage process
/start-project       7-step project wizard → lead created
/contact             Contact form
/privacy, /terms     Legal
/api/project-request POST — validated, rate-limited lead pipeline
/api/contact         POST — validated, rate-limited contact endpoint
/api/projects        GET  — project data
/api/services        GET  — service data
/sitemap.xml         Generated from data
/robots.txt
```

## Architecture

```text
src/
├── app/                 # App Router pages + API routes
├── components/
│   ├── forms/           # ProjectWizard, FileUploader, ContactForm
│   ├── home/            # Homepage sections
│   ├── layout/          # Navbar, Footer
│   ├── motion/          # Reveal, SplitTextReveal, Magnetic, Cursor
│   ├── providers/       # SmoothScroll (Lenis + ScrollTrigger)
│   ├── three/           # HeroScene (lazy-loaded, WebGL fallback)
│   ├── ui/              # CtaButton, SectionHeading, PageHero
│   └── work/            # WorkGrid (filterable)
├── data/                # Projects, services, process, testimonials, team, site config
├── lib/
│   ├── validation/      # Zod schemas + file policy (shared client/server)
│   ├── db/              # Lead/contact store (swap for Prisma in production)
│   ├── email/           # EmailService abstraction (Resend | console)
│   ├── storage/         # StorageService abstraction (local disk | S3/R2)
│   ├── rate-limit.ts    # Fixed-window limiter (swap for Redis in serverless)
│   └── analytics.ts     # Event tracking abstraction
└── types/
```

## Production wiring (when the business needs it)

The MVP intentionally keeps third-party services behind abstractions:

- **Database** — `src/lib/db/store.ts` implements the lead/contact repository
  over JSON files. Re-implement it with Prisma + PostgreSQL (tables defined in
  `docs/trd.md` §07–16); no UI or route code changes needed.
- **Email** — set `EMAIL_API_KEY` (Resend) to send real email; otherwise
  notifications log to the server console.
- **File storage** — uploads land in `.data/uploads` (gitignored) with
  server-generated keys. Wire an S3/R2 provider in
  `src/lib/storage/storage.service.ts` for production.
- **Rate limiting** — in-memory by default; swap in a shared store
  (Upstash Redis / Vercel KV) for serverless or multi-instance deploys.
- **Analytics** — `track()` pushes to `window.dataLayer`; connect GA4,
  Plausible or PostHog there. No PII is ever sent.

Copy `.env.example` to `.env.local` and fill in what you use.
**Never commit `.env` files.**

## Security (summary — full spec in `docs/security.md`, findings in `docs/security-audit.md`)

- Server-side Zod validation on every submission — client validation is UX only
- Honeypot + rate limiting on public POST endpoints
- Request-body size guards (413) before buffering; platform ingress limit still required
- File uploads: extension + MIME + size + count validation, random storage keys
- Security response headers: CSP, HSTS, `frame-ancestors 'none'`, nosniff, Referrer-Policy, Permissions-Policy
- Safe error responses (no internal details leaked), full server-side logging
- Serialized lead-store writes (no lost updates); strict TypeScript throughout

## Accessibility & performance

- Semantic landmarks, skip-link, focus-visible rings, keyboard-operable UI
- `prefers-reduced-motion` disables Lenis, 3D animation, reveals and marquees
- 3D hero is dynamically imported (`ssr: false`) and paused when off-screen
- Images served via `next/image` with responsive `sizes`
- Server components by default; client islands only where interaction demands
