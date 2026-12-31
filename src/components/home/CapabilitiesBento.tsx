"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef } from "react";
import { Box, Maximize2, ShoppingBag, Zap } from "lucide-react";
import { gsap, prefersReducedMotion, useIsomorphicLayoutEffect } from "@/lib/gsap";
import Reveal from "@/components/motion/Reveal";
import { IMAGES } from "@/data/images";

/**
 * Exploding Bento — the reference's capability grid, carrying CtrlPass's real
 * services. Cards fly in with a slow rotationX flip, staggered, as the
 * section enters the viewport.
 */
export default function CapabilitiesBento() {
  const container = useRef<HTMLElement>(null);

  useIsomorphicLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      // Cards rise progressively, staggered, tied to scroll position.
      gsap
        .timeline({
          scrollTrigger: {
            trigger: container.current,
            start: "top 92%",
            end: "top 22%",
            scrub: 1.2,
          },
        })
        .from(".bento-item", {
          y: 150,
          scale: 0.85,
          rotationX: 18,
          opacity: 0,
          duration: 1,
          stagger: 0.14,
          ease: "power4.out",
        });
    }, container);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={container}
      className="perspective-1000 min-h-screen border-t border-white/10 bg-ink px-6 py-32 md:px-12"
    >
      <div className="mx-auto mb-24 flex max-w-7xl items-end justify-between">
        <div className="min-w-0">
          <Reveal y={24}>
            <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-white/15 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.2em] text-accent-soft">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent-soft" />
              04 — What We Build
            </div>
          </Reveal>
          <h2 className="text-[clamp(2.25rem,9.4vw,4.5rem)] font-black uppercase tracking-tighter text-white">
            <Reveal y={60} className="block">
              Component
            </Reveal>
            <Reveal y={60} delay={0.12} className="block">
              Geometry
            </Reveal>
          </h2>
        </div>
        <Reveal y={24} delay={0.2} className="min-w-0">
          <div className="hidden rounded-full border border-accent/30 bg-accent/10 px-6 py-2 md:block">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-accent-soft">
              Modular System
            </span>
          </div>
        </Reveal>
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 md:grid-cols-4 md:grid-rows-3 lg:h-[800px]">
        {/* Large card — Web Design */}
        <Link
          href="/services/web-design"
          data-cursor
          className="bento-item group relative overflow-hidden rounded-[2rem] border border-white/10 bg-surface md:col-span-2 md:row-span-2"
        >
          <Image
            src={IMAGES.darkProduct}
            alt="Dark, precise product visual from the CtrlPass design system"
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover opacity-50 transition-all duration-1000 group-hover:scale-105 group-hover:opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
          <div className="absolute bottom-0 left-0 p-8">
            <h3 className="text-4xl font-black uppercase tracking-tighter text-white">
              Web Design
            </h3>
            <p className="mt-2 max-w-sm text-sm font-light text-gray-400">
              Interfaces designed around decisions, not templates.
            </p>
          </div>
        </Link>

        {/* Cyan card — Web Development */}
        <Link
          href="/services/web-development"
          data-cursor
          className="bento-item flex flex-col justify-between rounded-[2rem] border border-white/10 bg-accent p-8 text-black transition-colors hover:bg-accent-soft md:col-span-1 md:row-span-1"
        >
          <Zap size={40} strokeWidth={1.5} />
          <div>
            <div className="text-3xl font-black uppercase tracking-tighter">
              Web Dev
            </div>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-black/60">
              Next.js · TypeScript
            </p>
          </div>
        </Link>

        {/* Tall card — 3D Experiences */}
        <Link
          href="/services/3d-websites"
          data-cursor
          className="bento-item group relative flex flex-col justify-between overflow-hidden rounded-[2rem] border border-white/10 bg-[#1a1a1a] p-8 text-white md:col-span-1 md:row-span-2"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
          <div className="relative z-10 flex justify-between">
            <Maximize2
              size={32}
              strokeWidth={1.5}
              className="text-gray-500 transition-colors group-hover:text-accent-soft"
            />
            <span className="font-mono text-sm tracking-widest text-accent">
              AXIS Z
            </span>
          </div>
          <div className="relative z-10">
            <h3 className="mb-3 text-2xl font-black uppercase tracking-tighter text-white">
              3D Experiences
            </h3>
            <p className="text-xl font-light leading-relaxed text-gray-300">
              Real-time WebGL scenes with graceful 2D fallbacks — orbit,
              configure, assemble.
            </p>
          </div>
        </Link>

        {/* Pill card — Landing Pages */}
        <Link
          href="/services/landing-pages"
          data-cursor
          className="bento-item flex flex-col items-center justify-center rounded-[2rem] border border-accent/30 bg-accent/5 p-6 text-center transition-colors hover:bg-accent/10 md:col-span-1 md:row-span-1"
        >
          <div className="mb-2 font-mono text-xs uppercase tracking-widest text-accent">
            Conversion-first
          </div>
          <div className="text-2xl font-black text-white">Landing Pages</div>
        </Link>

        {/* Wide card — E-commerce */}
        <Link
          href="/services/e-commerce"
          data-cursor
          className="bento-item flex items-center gap-8 rounded-[2rem] border border-white/10 bg-surface p-8 transition-colors hover:bg-[#151515] md:col-span-2 md:row-span-1"
        >
          <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-2xl bg-white/5">
            <ShoppingBag size={32} className="text-accent" strokeWidth={1.5} />
          </div>
          <div>
            <h3 className="text-2xl font-black uppercase tracking-tighter text-white">
              E-commerce
            </h3>
            <p className="mt-2 text-gray-500">
              Headless storefronts where product presentation is the product.
            </p>
          </div>
        </Link>

        {/* Spinning filler */}
        <div className="bento-item flex items-center justify-center rounded-[2rem] border border-white/10 bg-panel md:col-span-1 md:row-span-1">
          <Box
            size={48}
            strokeWidth={1}
            className="animate-spin-slow text-white/10"
          />
        </div>

        {/* Image card — Interactive Experiences */}
        <Link
          href="/services/interactive-experiences"
          data-cursor
          className="bento-item group relative overflow-hidden rounded-[2rem] border border-white/10 bg-surface md:col-span-1 md:row-span-1"
        >
          <Image
            src={IMAGES.architecture}
            alt="Interactive experiences by CtrlPass"
            fill
            sizes="(max-width: 768px) 100vw, 25vw"
            className="object-cover opacity-50 grayscale transition-all duration-1000 group-hover:scale-105 group-hover:opacity-100 group-hover:grayscale-0"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black to-transparent p-5">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white">
              Interactive
            </span>
          </div>
        </Link>
      </div>
    </section>
  );
}
