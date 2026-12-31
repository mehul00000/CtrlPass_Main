import Reveal from "@/components/motion/Reveal";
import CtaButton from "@/components/ui/CtaButton";
import { processSteps } from "@/data/process";

/**
 * Process — sticky heading on the left, five stages on the right.
 */
export default function ProcessTimeline() {
  return (
    <section className="border-t border-white/10 bg-ink px-4 py-32 md:px-12">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-16 lg:grid-cols-[1fr_1.4fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Reveal y={24}>
            <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-white/15 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.2em] text-accent-soft">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent-soft" />
              06 — Process
            </div>
          </Reveal>
          <h2 className="text-[clamp(2.25rem,9.4vw,4.5rem)] font-black uppercase leading-[0.9] tracking-tighter text-white md:text-7xl">
            <Reveal y={60} className="block">
              From idea
            </Reveal>
            <span className="text-outline">
              <Reveal y={60} delay={0.1} className="block">
                to launch.
              </Reveal>
            </span>
          </h2>
          <Reveal y={24} delay={0.2}>
            <p className="mt-8 max-w-md font-light leading-relaxed text-gray-400">
              Five stages, ten weeks, zero black boxes. You see the work every
              week and know exactly what happens next.
            </p>
          </Reveal>
          <Reveal y={24} delay={0.3}>
            <div className="mt-10">
              <CtaButton href="/process" variant="secondary">
                Full Process
              </CtaButton>
            </div>
          </Reveal>
        </div>

        <ol className="relative border-l border-white/10">
          {processSteps.map((step, i) => (
            <li key={step.index} className="relative pb-16 pl-10 last:pb-0">
              <span className="absolute -left-[7px] top-2 inline-block h-3.5 w-3.5 rounded-full border-2 border-accent bg-ink" />
              <Reveal y={40} delay={i * 0.05}>
                <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
                  <span className="text-6xl font-black tracking-tighter text-outline-faint md:text-7xl">
                    {step.index}
                  </span>
                  <h3 className="text-3xl font-black uppercase tracking-tighter text-white md:text-4xl">
                    {step.title}
                  </h3>
                  <span className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-accent-soft">
                    {step.duration}
                  </span>
                </div>
                <p className="mt-3 font-mono text-xs uppercase tracking-[0.2em] text-accent/80">
                  {step.tagline}
                </p>
                <ul className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {step.points.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-3 text-sm font-light text-gray-400"
                    >
                      <span className="mt-[7px] inline-block h-1 w-1 flex-shrink-0 rounded-full bg-accent" />
                      {point}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
