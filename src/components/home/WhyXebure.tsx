import {
  Compass,
  Gauge,
  MousePointerClick,
  Code2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Reveal from "@/components/motion/Reveal";

const principles = [
  {
    icon: Gauge,
    title: "Performance is a feature",
    copy: "Every build ships against a Core Web Vitals budget. Beauty that loads in under 2.5 seconds — or it isn't beautiful yet.",
  },
  {
    icon: MousePointerClick,
    title: "Design that converts",
    copy: "Every screen is engineered around a decision. If an element doesn't move a metric, it doesn't ship.",
  },
  {
    icon: Code2,
    title: "Engineering depth",
    copy: "Typed, documented, componentized. No page builders, no plugin soup, no handover cliff when we leave.",
  },
  {
    icon: Sparkles,
    title: "Motion with purpose",
    copy: "Animation explains, guides and brands. It never decorates for its own sake — and it always respects reduced motion.",
  },
  {
    icon: ShieldCheck,
    title: "Accessible by default",
    copy: "WCAG 2.2 AA: keyboard paths, visible focus, semantic markup and forms that announce themselves properly.",
  },
  {
    icon: Compass,
    title: "Radical transparency",
    copy: "Weekly demos, open boards, honest timelines. You always know exactly where the project stands.",
  },
];

/**
 * Why CtrlPass — the principles grid (PRD homepage structure).
 */
export default function WhyCtrlPass() {
  return (
    <section className="border-t border-white/10 bg-ink px-4 py-32 md:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-16">
          <Reveal y={24}>
            <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-white/15 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.2em] text-accent-soft">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent-soft" />
              05 — Why CtrlPass
            </div>
          </Reveal>
          <h2 className="text-[clamp(2.25rem,9.4vw,4.5rem)] font-black uppercase leading-[0.9] tracking-tighter text-white">
            <Reveal y={60} className="block">
              Standards, not
            </Reveal>
            <span className="text-accent">
              <Reveal y={60} delay={0.1} className="block">
                slogans.
              </Reveal>
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {principles.map((principle, i) => (
            <Reveal key={principle.title} y={40} delay={i * 0.06}>
              <article className="group h-full rounded-[2rem] border border-white/10 bg-panel p-8 transition-colors duration-300 hover:border-accent/40">
                <principle.icon
                  size={30}
                  strokeWidth={1.5}
                  className="mb-8 text-accent"
                />
                <h3 className="mb-3 text-xl font-black uppercase tracking-tight text-white">
                  {principle.title}
                </h3>
                <p className="text-sm font-light leading-relaxed text-gray-400">
                  {principle.copy}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
