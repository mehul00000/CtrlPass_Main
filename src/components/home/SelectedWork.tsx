"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { Aperture, ArrowUpRight, Fingerprint } from "lucide-react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import Reveal from "@/components/motion/Reveal";
import { projects } from "@/data/projects";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

/**
 * Selected Work — vertical parallax masonry in the reference style.
 * Columns drift at different rates while cards grayscale→color on hover.
 */
export default function SelectedWork() {
  const container = useRef<HTMLElement>(null);
  const col1 = useRef<HTMLDivElement>(null);
  const col2 = useRef<HTMLDivElement>(null);
  const col3 = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.to(col1.current, {
        y: -150,
        ease: "none",
        scrollTrigger: {
          trigger: container.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 1.5,
        },
      });
      gsap.to(col2.current, {
        y: 100,
        ease: "none",
        scrollTrigger: {
          trigger: container.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 1.5,
        },
      });
      gsap.to(col3.current, {
        y: -250,
        ease: "none",
        scrollTrigger: {
          trigger: container.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 1.5,
        },
      });
    }, container);
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, []);

  const card = (slug: string, className?: string) => {
    const project = projects.find((p) => p.slug === slug);
    if (!project) return null;
    return (
      <Link
        href={`/work/${project.slug}`}
        onClick={() => track("PROJECT_VIEW", { project: project.slug })}
        data-cursor
        className={cn(
          "group relative block overflow-hidden rounded-[2rem] border border-white/10",
          className,
        )}
      >
        <Image
          src={project.coverImage}
          alt={`${project.title} — ${project.category} project by CtrlPass`}
          width={1000}
          height={1200}
          sizes="(max-width: 768px) 100vw, 33vw"
          className="masonry-img h-[520px] w-full object-cover grayscale transition-all duration-700 group-hover:scale-[1.03] group-hover:grayscale-0 md:h-[560px]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
        <div className="absolute right-6 top-6 flex h-11 w-11 translate-y-2 items-center justify-center rounded-full border border-white/30 bg-black/40 opacity-0 backdrop-blur-md transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight size={18} className="text-accent-soft" />
        </div>
        <div className="absolute inset-x-0 bottom-0 p-7">
          <div className="mb-3 flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.25em] text-accent-soft">
            <span className="rounded-full border border-accent/40 bg-black/50 px-3 py-1">
              {project.category}
            </span>
            <span className="text-white/50">{project.year}</span>
          </div>
          <h3 className="text-3xl font-black uppercase tracking-tighter text-white">
            {project.title}
          </h3>
          <p className="mt-2 max-w-md text-sm font-light leading-relaxed text-gray-300 opacity-0 transition-all duration-500 group-hover:opacity-100 md:translate-y-2 md:group-hover:translate-y-0">
            {project.description}
          </p>
        </div>
      </Link>
    );
  };

  return (
    <section
      ref={container}
      id="work"
      className="relative z-10 min-h-[150vh] border-t border-white/10 bg-ink px-4 py-32 md:px-12"
    >
      <div className="mb-24 flex flex-col items-start gap-4">
        <Reveal y={24}>
          <div className="flex items-center gap-2 rounded-full border border-white/20 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.2em] text-accent-soft">
            <Aperture size={14} /> 01 — Selected Work
          </div>
        </Reveal>
        <h2 className="text-[clamp(2.25rem,12.5vw,6rem)] font-black uppercase leading-[0.9] tracking-tighter text-white">
          <Reveal y={60} className="block">
            Proof, not
          </Reveal>
          <span className="text-accent">
            <Reveal y={60} delay={0.1} className="block">
              promises.
            </Reveal>
          </span>
        </h2>
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 md:grid-cols-3">
        <div ref={col1} className="flex flex-col gap-8 md:pt-24">
          {card("nimbus-analytics")}
          {card("haven-studio")}
        </div>

        <div ref={col2} className="flex flex-col gap-8">
          {card("atelier-noir")}
          <div className="flex min-h-[400px] flex-col justify-between rounded-[2rem] border border-white/10 bg-gradient-to-br from-white/5 to-transparent p-8">
            <Fingerprint size={32} className="text-accent" strokeWidth={1.5} />
            <p className="font-mono text-lg uppercase tracking-widest text-white md:text-xl">
              &ldquo;Design is not decoration. It is engineering frozen in
              motion.&rdquo;
            </p>
          </div>
        </div>

        <div ref={col3} className="flex flex-col gap-8 md:pt-48">
          {card("vertex-configurator")}
          {card("meridian-journal")}
        </div>
      </div>

      <Reveal className="mt-20 flex justify-center" y={24}>
        <Link
          href="/work"
          className="group inline-flex items-center gap-3 rounded-full border border-white/25 px-8 py-4 font-mono text-xs uppercase tracking-[0.2em] text-white transition-colors hover:border-accent-soft hover:text-accent-soft"
        >
          View All Work
          <ArrowUpRight
            size={16}
            className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
          />
        </Link>
      </Reveal>
    </section>
  );
}
