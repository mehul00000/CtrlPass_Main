"use client";

import { ArrowUpRight, Award, Crown } from "lucide-react";
import Link from "next/link";

/**
 * Hero — replaced with the VANGUARD-style video hero, adapted to CtrlPass:
 * fullscreen looping background video, PODIUM display heading, staggered
 * fade-up entrance (0.8s ease-out, 0.2s sequence), CTA row routed to the
 * existing /work page, and the stats band. The global navbar, routes and
 * the rest of the site are untouched.
 */

const HERO_CSS = `
.hero-podium { font-family: "FSP DEMO - PODIUM Sharp 4.11", serif; }
.hero-inter { font-family: Inter, sans-serif; }

@keyframes fade-up {
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes scale-in {
  from { opacity: 0; transform: scale(0.9); }
  to { opacity: 1; transform: scale(1); }
}

.animate-fade-up { animation: fade-up 0.8s ease-out forwards; }
.animate-fade-up-delay-1 { animation: fade-up 0.8s ease-out 0.2s forwards; opacity: 0; }
.animate-fade-up-delay-2 { animation: fade-up 0.8s ease-out 0.4s forwards; opacity: 0; }
.animate-fade-up-delay-3 { animation: fade-up 0.8s ease-out 0.6s forwards; opacity: 0; }
.animate-fade-up-delay-4 { animation: fade-up 0.8s ease-out 0.8s forwards; opacity: 0; }
.animate-fade-in { animation: fade-in 0.8s ease-out forwards; }
.animate-fade-in-delay { animation: fade-in 0.8s ease-out 0.2s forwards; opacity: 0; }

@media (prefers-reduced-motion: reduce) {
  .animate-fade-up, .animate-fade-up-delay-1, .animate-fade-up-delay-2,
  .animate-fade-up-delay-3, .animate-fade-up-delay-4,
  .animate-fade-in, .animate-fade-in-delay {
    animation: none !important;
    opacity: 1 !important;
    transform: none !important;
  }
}
`;

const STATS: [string, string][] = [
  ["250+", "Brands Transformed"],
  ["95%", "Client Retention"],
  ["10+", "Years in the Game"],
];

export default function Hero() {
  return (
    <section className="relative min-h-svh w-full overflow-hidden bg-black">
      <style dangerouslySetInnerHTML={{ __html: HERO_CSS }} />
      <link
        rel="stylesheet"
        href="https://db.onlinewebfonts.com/c/8b75d9dcff6a48c35a46656192adf019?family=FSP+DEMO+-+PODIUM+Sharp+4.11"
      />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
      />

      {/* Fullscreen looping background video */}
      <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 h-full w-full object-cover"
        src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260606_154941_df1a96e1-a06f-450c-bd02-d863414cc1a0.mp4"
      />

      {/* Legibility scrim */}
      <div className="absolute inset-0 bg-black/35" aria-hidden="true" />

      <div className="relative z-10 flex min-h-svh flex-col px-6 sm:px-10 lg:px-16">
        <div className="flex flex-1 flex-col justify-center py-28">
          {/* Tagline */}
          <div className="mb-6 flex items-center gap-3 lg:mb-8 animate-fade-up">
            <Crown className="h-4 w-4 text-white/70" />
            <span className="hero-inter text-xs uppercase tracking-[0.3em] text-white/70 sm:text-sm">
              World-Class Digital Collective
            </span>
          </div>

          {/* Main heading */}
          <h1 className="hero-podium animate-fade-up-delay-1 uppercase leading-[0.92] tracking-tight text-white">
            <span className="block text-[clamp(2.8rem,8vw,7rem)]">Design.</span>
            <span className="block text-[clamp(2.8rem,8vw,7rem)]">Disrupt.</span>
            <span className="block text-[clamp(2.8rem,8vw,7rem)]">Conquer.</span>
          </h1>

          {/* Subtext */}
          <p className="hero-inter mt-6 max-w-md text-sm leading-relaxed text-white/70 sm:text-base lg:mt-8 animate-fade-up-delay-2">
            We build fierce brand identities
            <br />
            that don&apos;t just turn heads —
            <br />
            <span className="font-bold text-white">they lead.</span>
          </p>

          {/* CTA row */}
          <div className="mt-8 flex flex-wrap items-center gap-4 sm:gap-6 lg:mt-10 animate-fade-up-delay-3">
            <Link
              href="/work"
              className="hero-inter group inline-flex items-center gap-2 bg-black px-5 py-3 text-[11px] uppercase tracking-widest text-white transition-colors hover:bg-neutral-900 sm:px-7 sm:py-4 sm:text-xs"
            >
              See Our Work
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
            <div className="hidden items-center gap-3 sm:flex">
              <Award className="h-8 w-8 text-white/50" />
              <div className="hero-inter text-xs uppercase tracking-wider text-white/60">
                <div>Top-Rated</div>
                <div>Brand Studio</div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-8 flex flex-wrap gap-6 sm:mt-10 sm:gap-12 lg:mt-14 lg:gap-16 animate-fade-up-delay-4">
            {STATS.map(([value, label]) => (
              <div key={label}>
                <div className="hero-inter text-2xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                  {value}
                </div>
                <div className="mt-1 text-[9px] uppercase tracking-widest text-white/50 sm:text-xs">
                  {label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
