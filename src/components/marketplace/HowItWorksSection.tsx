import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HOW_IT_WORKS_STEPS } from "@/data/marketplace";

/**
 * How It Works — directly adapted from CtrlPass's ProcessTimeline.tsx,
 * restyled with CtrlPass oxblood, crimson & warm peach tokens.
 */
export default function HowItWorksSection() {
  return (
    <section className="border-t border-white/10 bg-ink py-24 lg:py-32">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-16 px-6 lg:grid-cols-[1fr_1.45fr] lg:px-10">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-accent-soft">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-soft" />
            02 — How It Works
          </p>
          <h2 className="font-display text-4xl font-bold uppercase leading-[0.94] tracking-tight text-white sm:text-6xl">
            From brief
            <span className="block text-outline">to shipped.</span>
          </h2>
          <p className="mt-6 max-w-md text-base leading-relaxed text-neutral-400">
            Five transparent stages designed to eliminate hiring friction,
            protect every milestone, and reward great work fast.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/how-it-works"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-accent-soft hover:text-accent-soft"
            >
              Read Full Guide <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <ol className="relative border-l border-white/10">
          {HOW_IT_WORKS_STEPS.map((step) => (
            <li key={step.index} className="relative pb-14 pl-8 last:pb-0 sm:pl-10">
              <span className="absolute -left-[7px] top-2 h-3.5 w-3.5 rounded-full border-2 border-accent bg-ink" />
              <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2">
                <span className="font-display text-5xl font-bold tracking-tight text-outline-faint sm:text-6xl">
                  {step.index}
                </span>
                <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-white sm:text-3xl">
                  {step.title}
                </h3>
                <span className="rounded-full border border-accent-soft/30 bg-accent/15 px-3 py-0.5 font-mono text-[10px] uppercase tracking-[0.2em] text-accent-soft">
                  {step.duration}
                </span>
              </div>
              <p className="mt-2 font-mono text-xs uppercase tracking-[0.2em] text-accent-soft/80">
                {step.tagline}
              </p>
              <ul className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {step.points.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-sm text-neutral-300"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    {point}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
