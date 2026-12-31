import type { Metadata } from "next";
import PageHero from "@/components/ui/PageHero";
import Reveal from "@/components/motion/Reveal";
import CtaButton from "@/components/ui/CtaButton";
import { processSteps } from "@/data/process";

export const metadata: Metadata = {
  title: "Process — From Idea to Launch",
  description:
    "Discover, strategize, design, develop, launch. The five-stage CtrlPass process, explained stage by stage.",
  alternates: { canonical: "/process" },
};

export default function ProcessPage() {
  return (
    <>
      <PageHero
        eyebrow="Process"
        title="FROM IDEA"
        titleOutlined="TO LAUNCH."
        copy="Five stages. Zero black boxes. You see working software every week and always know what happens next."
      />

      <section className="mx-auto max-w-7xl px-4 pb-32 md:px-12">
        <div className="flex flex-col gap-6">
          {processSteps.map((step, i) => (
            <Reveal key={step.index} y={40} delay={i * 0.05}>
              <article className="group grid grid-cols-1 gap-8 rounded-[2rem] border border-white/10 bg-panel p-8 transition-colors hover:border-accent/40 md:grid-cols-[auto_1fr_1.2fr] md:p-12">
                <div className="text-outline-faint text-7xl font-black tracking-tighter md:text-8xl">
                  {step.index}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-4">
                    <h2 className="text-3xl font-black uppercase tracking-tighter text-white md:text-4xl">
                      {step.title}
                    </h2>
                    <span className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-accent-soft">
                      {step.duration}
                    </span>
                  </div>
                  <p className="mt-2 font-mono text-xs uppercase tracking-[0.2em] text-accent/80">
                    {step.tagline}
                  </p>
                </div>
                <ul className="flex flex-col gap-3 lg:border-l lg:border-white/10 lg:pl-8">
                  {step.points.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-3 text-sm font-light text-gray-300"
                    >
                      <span className="mt-[7px] h-1 w-1 flex-shrink-0 rounded-full bg-accent" />
                      {point}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal y={24} className="mt-20 text-center">
          <p className="mb-8 text-xl font-light text-gray-400">
            Step zero is telling us what you&apos;re building.
          </p>
          <CtaButton href="/start-project" event="START_PROJECT_CLICK">
            Start a Project
          </CtaButton>
        </Reveal>
      </section>
    </>
  );
}
