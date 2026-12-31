"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { track } from "@/lib/analytics";

/**
 * Dimension Shifter — vertical scroll mapped to the X-axis (pinned
 * horizontal narrative), faithful to the reference implementation:
 * snap points, containerAnimation-driven reveals, axis-shift pill.
 */
export default function AxisShift() {
  const triggerRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const sections = gsap.utils.toArray<HTMLElement>(".h-item");
      const scrollTween = gsap.to(sections, {
        xPercent: -100 * (sections.length - 1),
        ease: "none",
        scrollTrigger: {
          trigger: triggerRef.current,
          pin: true,
          scrub: 1.5,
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
        {/* Panel 1 — axis shift */}
        <div className="h-item flex h-screen w-screen flex-col items-center justify-center border-r border-black/10 bg-white px-12 text-black">
          <div className="mb-12 animate-pulse rounded-full bg-black px-4 py-1 font-mono text-sm uppercase text-white">
            Axis Shift Detected
          </div>
          <h2 className="text-[14vw] font-black leading-none tracking-tighter">
            BEYOND <span className="italic text-accent">THE FOLD</span>
          </h2>
          <p className="mt-6 font-mono text-xs uppercase tracking-[0.3em] text-black/50">
            Scroll continues horizontally — keep going
          </p>
        </div>

        {/* Panel 2 — statement */}
        <div className="slide-2 h-item flex h-screen w-screen items-center justify-center border-r border-black/10 bg-zinc-100 p-12 md:p-24">
          <h3 className="slide-2-text max-w-4xl text-4xl font-bold uppercase leading-tight tracking-tighter text-black md:text-6xl">
            We abandon templates and static grids. Every CtrlPass build is an
            engineered narrative — designed, animated and shipped with intent.
          </h3>
        </div>

        {/* Panel 3 — new logic */}
        <div className="slide-3 h-item flex h-screen w-screen items-center justify-center border-r border-white/10 bg-black p-12 text-white md:p-24">
          <div className="grid w-full max-w-7xl grid-cols-1 gap-16 md:grid-cols-2 md:gap-24">
            <div className="slide-3-el text-7xl font-black uppercase leading-[0.8] tracking-tighter text-white md:text-[9rem]">
              New <br /> <span className="text-accent">Logic</span>
            </div>
            <div className="slide-3-el flex flex-col justify-end border-l border-white/20 pl-8 text-lg font-light text-gray-400 md:pl-12 md:text-xl">
              <p>
                By mapping vertical scroll to the X-axis, we control pacing and
                pull the reader through the story exactly as intended — proof
                that a website can be experienced, not just read.
              </p>
            </div>
          </div>
        </div>

        {/* Panel 4 — re-assemble / CTA */}
        <div className="slide-4 h-item flex h-screen w-screen items-center justify-center bg-accent">
          <Link
            href="/start-project"
            onClick={() => track("START_PROJECT_CLICK", { location: "axis-shift" })}
            data-cursor
            className="flex h-full w-full items-center justify-center"
            aria-label="Start a project with CtrlPass"
          >
            <h2 className="slide-4-text text-center text-[13vw] font-black uppercase tracking-tighter text-white mix-blend-overlay">
              Re-Assemble
            </h2>
          </Link>
        </div>
      </div>
    </section>
  );
}
