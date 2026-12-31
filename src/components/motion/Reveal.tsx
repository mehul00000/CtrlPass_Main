"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, prefersReducedMotion, useIsomorphicLayoutEffect } from "@/lib/gsap";
import { cn } from "@/lib/utils";

interface RevealProps {
  children: ReactNode;
  className?: string;
  y?: number;
  delay?: number;
  duration?: number;
  start?: string;
  /** Scrub end position — the element is fully revealed once its top passes this line. */
  end?: string;
  /** Subtle 3D entry (no perspective ancestor = still reads as a gentle tilt). */
  rotateX?: number;
  /**
   * scrub (default): progress is tied to scroll position between start and end,
   * so the element transforms gradually as the user approaches — the reference
   * behaviour. false = play once on enter (with reverse on leave).
   */
  scrub?: boolean;
  as?: ElementType;
}

/**
 * Scroll-driven reveal — slow, cinematic, progressively tied to the scroll.
 *
 * Fail-open: the hidden state is applied by GSAP itself (before paint, via
 * the isomorphic layout effect), never by inline styles. If GSAP/JS ever
 * fails to run, the content simply renders visible.
 */
export default function Reveal({
  children,
  className,
  y = 80,
  delay = 0,
  duration = 1.4,
  start = "top 92%",
  end = "top 62%",
  rotateX = 0,
  scrub = true,
  as: Tag = "div",
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (prefersReducedMotion()) return; // content stays fully visible

    const ctx = gsap.context(() => {
      const from = { opacity: 0, y, rotateX };
      const to = { opacity: 1, y: 0, rotateX: 0 };

      if (scrub) {
        gsap.set(el, from);
        gsap.to(el, {
          ...to,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start,
            end,
            scrub: 1, // smoothed catch-up — heavy, cinematic
          },
        });
      } else {
        gsap.set(el, from);
        gsap.to(el, {
          ...to,
          duration,
          delay,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start, toggleActions: "play none none reverse" },
        });
      }
    }, el);
    return () => ctx.revert();
  }, [y, delay, duration, start, end, rotateX, scrub]);

  return (
    <Tag ref={ref} className={cn(className)}>
      {children}
    </Tag>
  );
}
