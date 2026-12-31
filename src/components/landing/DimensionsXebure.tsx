"use client";

import React, {
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import Image from "next/image";
import Lenis from "lenis";
import {
  Aperture,
  Box,
  Fingerprint,
  Layers,
  Maximize2,
  MoveDownRight,
  Zap,
} from "lucide-react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import { projects } from "@/data/projects";
import type { Project } from "@/types";

/**
 * XEBURE / DIMENSIONS — the reference landing component, adapted to Xebure.
 *
 * The motion system is the supplied reference implementation, unchanged:
 * GSAP + ScrollTrigger + Lenis, scrub-driven hero background parallax,
 * three independent parallax masonry columns, pinned horizontal scroll with
 * snap + containerAnimation panel reveals, the staggered bento entrance,
 * the infinite marquee with click-to-open modal, and the cinematic footer.
 */

/* ------------------------------------------------------------------ */
/* UTILS                                                               */
/* ------------------------------------------------------------------ */

export const SplitTextReveal = ({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) => {
  const elRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = elRef.current;
    if (!el) return;
    const chars = el.querySelectorAll(".split-char");
    gsap.fromTo(
      chars,
      { opacity: 0, y: 100, rotateX: -90 },
      {
        opacity: 1,
        y: 0,
        rotateX: 0,
        duration: 1.2,
        stagger: 0.02,
        ease: "power4.out",
        scrollTrigger: { trigger: el, start: "top 85%" },
      },
    );
  }, [text]);

  // Reference renders every character; words are grouped so lines only
  // break between words (identical animation, safer wrapping).
  const words = text.split(" ");

  return (
    <div
      ref={elRef}
      aria-label={text}
      className={cn("inline-block", className)}
      style={{ perspective: "1000px", overflow: "hidden" }}
    >
      {words.map((word, wi) => (
        <Fragment key={wi}>
          <span aria-hidden className="inline-block whitespace-nowrap">
            {Array.from(word).map((char, ci) => (
              <span
                key={ci}
                className="split-char inline-block transform-origin-bottom"
              >
                {char}
              </span>
            ))}
          </span>
          {wi < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 1. INTRO / HERO                                                     */
/* ------------------------------------------------------------------ */

function DimensionsHero({
  title = "DIGITAL",
  subtitle = "EXPERIENCES",
}: {
  title?: string;
  subtitle?: string;
}) {
  const containerRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(bgRef.current, {
        yPercent: 50,
        ease: "none",
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-black pt-24"
    >
      <div ref={bgRef} className="absolute inset-0 z-0 opacity-20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-accent-deep via-black to-black" />
        <div className="grid-bg absolute inset-0" />
      </div>

      <div className="z-10 flex flex-col items-center text-center px-4">
        <div className="mb-8 rounded-full border border-accent/30 bg-accent/10 px-6 py-2 backdrop-blur-md">
          <span className="text-sm font-mono tracking-widest text-accent-soft uppercase">
            CtrlPass System Online
          </span>
        </div>

        <h1 className="text-[clamp(3.5rem,13vw,12rem)] font-black uppercase leading-[0.85] tracking-tighter text-white">
          <SplitTextReveal text={title} />
        </h1>
        <h1 className="text-[clamp(2.5rem,10.5vw,10rem)] font-black uppercase leading-[0.85] tracking-tighter mt-4 text-outline">
          <SplitTextReveal text={subtitle} />
        </h1>

        <p className="mt-12 max-w-lg text-lg text-gray-400 font-light">
          CtrlPass designs and develops high-performance websites and digital
          experiences people remember — breaking the traditional constraints
          of web design.
        </p>

        <div className="mt-16 animate-bounce">
          <MoveDownRight size={48} className="text-accent-soft" strokeWidth={1} />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 2. VERTICAL PARALLAX MASONRY                                        */
/* ------------------------------------------------------------------ */

function ParallaxMasonry({ items }: { items: Project[] }) {
  const container = useRef<HTMLElement>(null);
  const col1 = useRef<HTMLDivElement>(null);
  const col2 = useRef<HTMLDivElement>(null);
  const col3 = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(col1.current, {
        y: -150,
        ease: "none",
        scrollTrigger: {
          trigger: container.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });
      gsap.to(col2.current, {
        y: 100,
        ease: "none",
        scrollTrigger: {
          trigger: container.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });
      gsap.to(col3.current, {
        y: -250,
        ease: "none",
        scrollTrigger: {
          trigger: container.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });
    }, container);
    return () => ctx.revert();
  }, []);

  const card = (project: Project, height: string) => (
    <Link
      href={`/work/${project.slug}`}
      className={`group relative ${height} w-full rounded-[2rem] overflow-hidden block`}
    >
      <Image
        src={project.coverImage}
        alt={`${project.title} — ${project.category} project`}
        fill
        sizes="(max-width: 768px) 100vw, 33vw"
        className="object-cover grayscale transition-all duration-700 group-hover:grayscale-0 group-hover:scale-[1.02]"
      />
    </Link>
  );

  return (
    <section
      ref={container}
      className="relative z-10 min-h-[150vh] bg-ink px-4 py-32 md:px-12 border-t border-white/10"
    >
      <div className="mb-24 flex flex-col items-start gap-4">
        <div className="rounded-full border border-white/20 px-4 py-1 text-xs font-bold uppercase tracking-widest text-accent-soft flex items-center gap-2">
          <Aperture size={14} /> 01 — Selected Work
        </div>
        <h2 className="text-[clamp(2.25rem,12.5vw,6rem)] font-black uppercase leading-[0.9] tracking-tighter text-white">
          Selected <br /> <span className="text-accent">Work</span>
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-3 mx-auto max-w-7xl">
        <div ref={col1} className="flex flex-col gap-8 pt-24">
          {card(items[0], "h-[600px]")}
          {card(items[1], "h-[400px]")}
        </div>
        <div ref={col2} className="flex flex-col gap-8">
          {card(items[2], "h-[500px]")}
          <div className="flex h-[400px] flex-col justify-between rounded-[2rem] border border-white/10 bg-gradient-to-br from-white/5 to-transparent p-8">
            <Fingerprint size={32} className="text-accent" />
            <p className="font-mono text-xl text-white tracking-widest uppercase">
              &ldquo;Design is not decoration.
              <br /> It is engineering frozen in motion.&rdquo;
            </p>
          </div>
        </div>
        <div ref={col3} className="flex flex-col gap-8 pt-48">
          {card(items[3], "h-[450px]")}
          {card(items[4], "h-[550px]")}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 3. DIMENSION SHIFTER (Vertical -> Horizontal Scroll)                */
/* ------------------------------------------------------------------ */

function DimensionShifter({ statement }: { statement: string }) {
  const triggerRef = useRef<HTMLElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const sections = gsap.utils.toArray(".h-item");
      const scrollTween = gsap.to(sections, {
        xPercent: -100 * (sections.length - 1),
        ease: "none",
        scrollTrigger: {
          trigger: triggerRef.current,
          pin: true,
          scrub: 1,
          snap: 1 / (sections.length - 1),
          end: () => "+=" + (sectionRef.current as HTMLElement).offsetWidth,
        },
      });

      gsap.from(".slide-2-text", {
        opacity: 0,
        y: 100,
        filter: "blur(10px)",
        duration: 1,
        scrollTrigger: {
          trigger: ".slide-2",
          containerAnimation: scrollTween,
          start: "left 70%",
          toggleActions: "play none none reverse",
        },
      });

      gsap.from(".slide-3-el", {
        opacity: 0,
        x: 100,
        stagger: 0.2,
        duration: 1,
        scrollTrigger: {
          trigger: ".slide-3",
          containerAnimation: scrollTween,
          start: "left 70%",
          toggleActions: "play none none reverse",
        },
      });

      gsap.from(".slide-4-text", {
        scale: 0.5,
        opacity: 0,
        duration: 1,
        ease: "back.out(1.5)",
        scrollTrigger: {
          trigger: ".slide-4",
          containerAnimation: scrollTween,
          start: "left 70%",
          toggleActions: "play none none reverse",
        },
      });
    }, triggerRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={triggerRef} className="overflow-hidden bg-white text-black">
      <div ref={sectionRef} className="flex h-screen w-[400vw]">
        {/* Panel 1 */}
        <div className="h-item flex h-screen w-screen flex-col items-center justify-center bg-white px-12 border-r border-black/10 text-black">
          <div className="bg-black text-white px-4 py-1 rounded-full font-mono text-sm uppercase mb-12 animate-pulse">
            Axis Shift Detected
          </div>
          <h2 className="text-[15vw] font-black leading-none tracking-tighter">
            BEYOND <span className="italic text-accent">THE FOLD</span>
          </h2>
        </div>

        {/* Panel 2 */}
        <div className="h-item slide-2 flex h-screen w-screen items-center justify-center bg-zinc-100 p-12 md:p-24 border-r border-black/10">
          <h3 className="slide-2-text text-4xl md:text-7xl font-bold uppercase leading-tight max-w-4xl tracking-tighter text-black">
            {statement}
          </h3>
        </div>

        {/* Panel 3 */}
        <div className="h-item slide-3 flex h-screen w-screen items-center justify-center bg-black text-white p-12 md:p-24 border-r border-white/10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-24 w-full max-w-7xl">
            <div className="slide-3-el text-7xl md:text-[clamp(5.5rem,9.5vw,10rem)] font-black uppercase leading-[0.8] tracking-tighter text-white">
              New <br /> <span className="text-accent">Logic</span>
            </div>
            <div className="slide-3-el flex flex-col justify-end text-xl text-gray-400 font-light border-l border-white/20 pl-12">
              <p>
                By hijacking the vertical scroll and mapping it to the X-axis,
                we force the user to slow down and consume the narrative
                exactly as we intended — holding true to CtrlPass&apos;s ideals.
              </p>
            </div>
          </div>
        </div>

        {/* Panel 4 */}
        <div className="h-item slide-4 flex h-screen w-screen items-center justify-center bg-accent text-black">
          <Link
            href="/start-project"
            aria-label="Start a project with CtrlPass"
            className="flex h-full w-full items-center justify-center"
          >
            <h2 className="slide-4-text text-[12vw] font-black uppercase tracking-tighter text-white mix-blend-overlay">
              Re-Assemble
            </h2>
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 4. EXPLODING BENTO GRID                                             */
/* ------------------------------------------------------------------ */

function ExplodingBento({ items }: { items: Project[] }) {
  const container = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".bento-item", {
        y: 150,
        scale: 0.8,
        rotationX: 45,
        opacity: 0,
        duration: 1.2,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: container.current,
          start: "top 75%",
        },
      });
    }, container);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={container}
      className="min-h-screen bg-ink px-6 py-32 md:px-12 perspective-1000"
    >
      <div className="mb-24 flex items-center justify-between mx-auto max-w-7xl min-w-0 flex-col items-start gap-6 sm:flex-row sm:items-center">
        <h2 className="text-[clamp(2.25rem,9.4vw,4.5rem)] font-black uppercase text-white tracking-tighter">
          Component
          <br />
          Geometry
        </h2>
        <div className="rounded-full border border-accent/30 bg-accent/10 px-6 py-2">
          <span className="text-sm font-mono tracking-widest text-accent-soft uppercase">
            Modular
          </span>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 md:grid-cols-4 md:grid-rows-3 lg:h-[800px]">
        {/* Large Card */}
        <div className="bento-item md:col-span-2 md:row-span-2 relative overflow-hidden rounded-[2rem] border border-white/10 bg-surface group">
          <Image
            src={items[5].coverImage}
            alt={`${items[5].title} — featured build`}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="absolute inset-0 h-full w-full object-cover opacity-50 transition-transform duration-1000 group-hover:scale-105 group-hover:opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
          <div className="absolute bottom-0 left-0 p-8">
            <h3 className="text-4xl font-black text-white uppercase tracking-tighter">
              Main Module
            </h3>
          </div>
        </div>

        {/* Info Card */}
        <div className="bento-item md:col-span-1 md:row-span-1 rounded-[2rem] border border-white/10 bg-accent p-8 text-black flex flex-col justify-between hover:bg-accent-soft transition-colors">
          <Zap size={40} className="stroke-[1.5]" />
          <div className="font-black text-3xl uppercase tracking-tighter">
            Speed
          </div>
        </div>

        {/* Tall Card */}
        <div className="bento-item md:col-span-1 md:row-span-2 rounded-[2rem] border border-white/10 bg-[#1a1a1a] p-8 text-white flex flex-col justify-between group overflow-hidden relative">
          <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="flex justify-between relative z-10">
            <Maximize2
              size={32}
              className="text-gray-500 group-hover:text-accent-soft transition-colors"
            />
            <span className="text-sm font-mono tracking-widest text-accent">
              AXIS Z
            </span>
          </div>
          <p className="text-xl text-gray-300 font-light relative z-10 leading-relaxed">
            Vertical integration of design systems across every plane of the
            build.
          </p>
        </div>

        {/* Filler Card to Fix Empty Grid Gap */}
        <div className="bento-item md:col-span-1 md:row-span-1 border border-accent/30 rounded-[2rem] bg-accent/5 p-6 flex flex-col items-center justify-center text-center hover:bg-accent/10 transition-colors">
          <div className="text-accent font-mono text-sm tracking-widest uppercase mb-2">
            CtrlPass Asset
          </div>
          <div className="text-white font-black text-2xl">XB.CORE</div>
        </div>

        {/* Wide Card */}
        <div className="bento-item md:col-span-2 md:row-span-1 rounded-[2rem] border border-white/10 bg-surface p-8 flex items-center gap-8 hover:bg-[#151515] transition-colors cursor-pointer">
          <div className="h-20 w-20 rounded-2xl bg-white/5 flex items-center justify-center flex-shrink-0">
            <Layers className="text-accent" size={32} />
          </div>
          <div>
            <h3 className="text-2xl font-black text-white uppercase tracking-tighter">
              Stacked Layers
            </h3>
            <p className="text-gray-500 mt-2">
              Depth perception through deliberate Z-axis composition.
            </p>
          </div>
        </div>

        {/* Fillers */}
        <div className="bento-item md:col-span-1 md:row-span-1 rounded-[2rem] border border-white/10 bg-panel flex items-center justify-center">
          <Box size={48} className="text-white/10 animate-spin-slow" strokeWidth={1} />
        </div>

        <div className="bento-item md:col-span-1 md:row-span-1 relative overflow-hidden rounded-[2rem] border border-white/10 bg-surface group">
          <Image
            src={items[0].coverImage}
            alt={`${items[0].title} preview`}
            fill
            sizes="(max-width: 768px) 100vw, 25vw"
            className="absolute inset-0 h-full w-full object-cover grayscale opacity-50 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700"
          />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 6. CONTINUOUS CAROUSEL                                              */
/* ------------------------------------------------------------------ */

function InfiniteCards({ items }: { items: Project[] }) {
  const [selected, setSelected] = useState<Project | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  return (
    <section className="py-32 bg-ink overflow-hidden">
      <h2 className="text-4xl md:text-6xl font-black uppercase text-white/20 text-center mb-16 tracking-widest">
        Endless Loop
      </h2>
      <div
        className={cn(
          "flex gap-8 w-max flex-nowrap animate-marquee",
          selected && "[animation-play-state:paused]",
        )}
        style={{ animationDuration: "30s" }}
      >
        {[...items, ...items].map((project, i) => (
          <button
            key={i}
            onClick={() => setSelected(project)}
            aria-label={`Open ${project.title} details`}
            className="w-[300px] md:w-[450px] aspect-[4/5] rounded-[2rem] overflow-hidden border border-white/10 relative group flex-shrink-0 cursor-pointer text-left"
          >
            <Image
              src={project.coverImage}
              alt={`${project.title} archive preview`}
              fill
              sizes="(max-width: 768px) 300px, 450px"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-70 group-hover:opacity-100"
            />
            <div className="absolute inset-x-0 bottom-0 p-8 bg-gradient-to-t from-black to-transparent">
              <span className="text-white font-mono uppercase tracking-widest text-sm">
                ARCHIVE_{i.toString().padStart(2, "0")}
              </span>
            </div>
            <div className="absolute inset-0 bg-accent/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
              <span className="text-white font-bold tracking-widest bg-black/50 px-6 py-3 rounded-full uppercase">
                View Data
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-xl"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${selected.title} details`}
        >
          <div
            className="bg-surface p-8 rounded-[2rem] max-w-4xl w-full border border-white/10 flex flex-col md:flex-row gap-8 items-center relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="absolute top-6 right-6 text-white/50 hover:text-white uppercase font-bold tracking-widest text-xs"
              onClick={() => setSelected(null)}
            >
              Close X
            </button>
            <div className="relative w-full md:w-1/2 aspect-square rounded-3xl overflow-hidden">
              <Image
                src={selected.coverImage}
                alt={`${selected.title} full asset`}
                fill
                sizes="(max-width: 768px) 100vw, 480px"
                className="object-cover"
              />
            </div>
            <div className="text-white md:w-1/2 mt-4 md:mt-0">
              <p className="font-mono text-xs uppercase tracking-widest text-accent/70 mb-2">
                Classified Asset
              </p>
              <h3 className="text-4xl font-black uppercase tracking-tighter text-accent mb-4">
                {selected.title}
              </h3>
              <p className="text-gray-400 mb-8 font-light leading-relaxed">
                {selected.description} Pulled from the CtrlPass project archives
                — it represents the structural integrity of our design system.
              </p>
              <div className="flex flex-col gap-2 font-mono text-sm text-accent/70 mb-8">
                <span>CLIENT: {selected.client}</span>
                <span>CATEGORY: {selected.category}</span>
                <span>YEAR: {selected.year}</span>
                <span>STATUS: SHIPPED</span>
              </div>
              <Link
                href={`/work/${selected.slug}`}
                className="inline-block text-white font-bold tracking-widest bg-accent hover:bg-accent-soft transition-colors px-6 py-3 rounded-full uppercase text-xs"
              >
                Open Case Study →
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 7. FOOTER                                                           */
/* ------------------------------------------------------------------ */

export function EnhancedFooter() {
  return (
    <footer className="min-h-[80vh] bg-accent-dark flex flex-col items-center justify-between text-center py-24 border-t border-accent/20 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-accent-deep/20 via-transparent to-transparent" />

      <div className="relative z-10 flex flex-col items-center">
        <Box size={48} className="text-accent mb-8" />
        <p className="text-accent-soft font-mono tracking-widest uppercase mb-4">
          End of Transmission
        </p>
        <h2 className="text-[12vw] font-black uppercase leading-[0.8] text-white tracking-tighter">
          Return <br /> <span className="text-accent">Home</span>
        </h2>
      </div>

      <div className="relative z-10 flex flex-col items-center gap-6">
        <div className="flex gap-8 font-mono text-sm text-accent/50 uppercase">
          <Link href="/privacy" className="hover:text-accent-soft transition-colors">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-accent-soft transition-colors">
            Terms
          </Link>
          <Link href="/start-project" className="hover:text-accent-soft transition-colors">
            Start a Project
          </Link>
        </div>
        <p className="font-mono text-xs uppercase tracking-widest text-accent/30">
          © 2026 CtrlPass
        </p>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/* MAIN PAGE EXPORT                                                    */
/* ------------------------------------------------------------------ */

export interface DimensionsXebureProps {
  heroTitle?: string;
  heroSubtitle?: string;
  shifterStatement?: string;
  projects?: Project[];
}

export default function DimensionsXeburePage({
  heroTitle = "DIGITAL",
  heroSubtitle = "EXPERIENCES",
  shifterStatement = "We abandon templates and static grids to explore narrative through physical space and controlled pacing.",
  projects: items = projects,
}: DimensionsXebureProps) {
  // Smooth Scrolling Setup inside the component — reference-exact.
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.destroy();
      gsap.ticker.remove(raf);
    };
  }, []);

  return (
    <div className="bg-ink font-sans selection:bg-accent selection:text-black">
      <nav className="fixed top-0 left-0 right-0 z-50 flex justify-between px-8 py-6 mix-blend-difference pointer-events-none">
        <Link
          href="/"
          className="pointer-events-auto text-white font-bold tracking-widest text-xl"
        >
          CTRLPASS
        </Link>
        <span className="text-white font-mono text-xs border border-white/20 px-3 py-1 rounded-full backdrop-blur-sm pointer-events-auto">
          SYS.V1
        </span>
      </nav>

      {/* Rendered inside the root layout's <main> — a nested <main> here
          would be invalid HTML. */}
      <div>
        <DimensionsHero title={heroTitle} subtitle={heroSubtitle} />
        <ParallaxMasonry items={items} />
        <DimensionShifter statement={shifterStatement} />
        <ExplodingBento items={items} />
        <InfiniteCards items={items} />
      </div>

      <EnhancedFooter />
    </div>
  );
}
