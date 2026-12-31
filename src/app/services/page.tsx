import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import PageHero from "@/components/ui/PageHero";
import Reveal from "@/components/motion/Reveal";
import { services } from "@/data/services";
import { icons } from "@/components/icons";

export const metadata: Metadata = {
  title: "Services — Design, Development, E-commerce, 3D",
  description:
    "Web design, web development, landing pages, e-commerce, interactive experiences, 3D websites and redesigns — by CtrlPass.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="02 — Services"
        title="WHAT WE"
        titleOutlined="BUILD"
        copy="Seven disciplines, one team, zero handoff gaps. Strategy through launch — and past it."
      />

      <section className="bg-ink px-4 pb-32 md:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {services.map((service, i) => {
              const Icon = icons[service.icon];
              return (
                <Reveal key={service.slug} y={40} delay={(i % 2) * 0.08}>
                  <Link
                    href={`/services/${service.slug}`}
                    data-cursor
                    className="group flex h-full flex-col justify-between rounded-[2rem] border border-white/10 bg-panel p-8 transition-all duration-300 hover:border-accent/40 hover:bg-surface md:p-10"
                  >
                    <div>
                      <div className="mb-8 flex items-center justify-between">
                        {Icon && (
                          <Icon
                            size={30}
                            strokeWidth={1.5}
                            className="text-accent"
                          />
                        )}
                        <span className="font-mono text-xs text-gray-600">
                          0{i + 1}
                        </span>
                      </div>
                      <h2 className="text-2xl font-black uppercase tracking-tighter text-white transition-colors group-hover:text-accent-soft md:text-3xl">
                        {service.name}
                      </h2>
                      <p className="mt-3 max-w-md text-sm font-light leading-relaxed text-gray-400">
                        {service.description}
                      </p>
                    </div>
                    <div className="mt-10 flex items-center justify-between border-t border-white/10 pt-6">
                      <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-accent">
                        Explore Service
                      </span>
                      <ArrowUpRight
                        size={18}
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
    </>
  );
}
