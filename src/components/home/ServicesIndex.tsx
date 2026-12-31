import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Reveal from "@/components/motion/Reveal";
import { services } from "@/data/services";
import { icons } from "@/components/icons";

/**
 * Services index — editorial hover rows in the reference's typographic style.
 */
export default function ServicesIndex() {
  return (
    <section className="relative z-10 border-t border-white/10 bg-ink px-4 py-32 md:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-16 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Reveal y={24}>
              <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-white/15 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.2em] text-accent-soft">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent-soft" />
                03 — Services
              </div>
            </Reveal>
            <h2 className="text-[clamp(2.25rem,9.4vw,4.5rem)] font-black uppercase leading-[0.9] tracking-tighter text-white">
              <Reveal y={60} className="block">
                What we
              </Reveal>
              <span className="text-accent">
                <Reveal y={60} delay={0.1} className="block">
                  engineer
                </Reveal>
              </span>
            </h2>
          </div>
          <Reveal y={24} delay={0.2}>
            <p className="max-w-sm font-light leading-relaxed text-gray-400">
              Seven disciplines, one standard: the work must be good enough
              that you&apos;d want CtrlPass to build yours.
            </p>
          </Reveal>
        </div>

        <div className="border-t border-white/10">
          {services.map((service, i) => {
            const Icon = icons[service.icon];
            return (
              <Reveal key={service.slug} y={32} delay={i * 0.04}>
                <Link
                  href={`/services/${service.slug}`}
                  data-cursor
                  className="group grid grid-cols-[auto_1fr_auto] items-center gap-6 border-b border-white/10 py-8 transition-colors duration-300 hover:bg-white/[0.03] md:grid-cols-[64px_1fr_1fr_auto] md:gap-10 md:px-6"
                >
                  <span className="font-mono text-xs text-accent/70">
                    0{i + 1}
                  </span>
                  <h3 className="text-2xl font-black uppercase tracking-tighter text-white transition-all duration-300 group-hover:translate-x-2 group-hover:text-accent-soft md:text-4xl">
                    {service.name}
                  </h3>
                  <p className="hidden max-w-md text-sm font-light leading-relaxed text-gray-500 md:block">
                    {service.shortDescription}
                  </p>
                  <div className="flex items-center gap-4">
                    {Icon && (
                      <Icon
                        size={22}
                        strokeWidth={1.5}
                        className="hidden text-white/30 transition-colors duration-300 group-hover:text-accent-soft sm:block"
                      />
                    )}
                    <ArrowUpRight
                      size={20}
                      className="text-white/40 transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent-soft"
                    />
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
