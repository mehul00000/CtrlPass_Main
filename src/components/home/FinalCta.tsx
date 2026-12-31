import SplitTextReveal from "@/components/motion/SplitTextReveal";
import CtaButton from "@/components/ui/CtaButton";
import Reveal from "@/components/motion/Reveal";

/**
 * Final CTA — giant outlined + solid statement before the footer.
 */
export default function FinalCta() {
  return (
    <section className="relative overflow-hidden border-t border-white/10 bg-ink px-4 py-36 text-center md:px-12">
      <div
        aria-hidden
        className="grid-bg pointer-events-none absolute inset-0 opacity-60"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-accent-deep/30 via-transparent to-transparent"
      />

      <div className="relative z-10 mx-auto flex max-w-5xl flex-col items-center">
        <Reveal y={24}>
          <p className="mb-8 font-mono text-xs uppercase tracking-[0.3em] text-accent-soft">
            08 — Final Transmission
          </p>
        </Reveal>

        <h2 className="font-black uppercase leading-[0.88] tracking-tighter">
          <span className="block text-[clamp(3rem,10vw,9rem)] text-white">
            <SplitTextReveal text="HAVE A" scrub />
          </span>
          <span className="block text-[clamp(3rem,10vw,9rem)]">
            <span className="text-outline-accent">
              <SplitTextReveal text="PROJECT" delay={0.2} scrub />
            </span>
          </span>
          <span className="block text-[clamp(3rem,10vw,9rem)] text-white">
            <SplitTextReveal text="IN MIND" delay={0.4} scrub />
            <SplitTextReveal text="?" delay={0.55} className="text-accent-soft" scrub />
          </span>
        </h2>

        <Reveal y={24} delay={0.2}>
          <p className="mt-10 max-w-lg font-light leading-relaxed text-gray-400">
            Tell us where you&apos;re headed. We&apos;ll show you the fastest
            route to a website that proves it.
          </p>
        </Reveal>

        <div className="mt-14 flex flex-col items-center gap-4 sm:flex-row">
          <CtaButton href="/start-project" event="START_PROJECT_CLICK">
            Start a Project
          </CtaButton>
          <CtaButton href="/work" variant="secondary" magnetic={false}>
            See the Proof
          </CtaButton>
        </div>
      </div>
    </section>
  );
}
