"use client";

import { Fragment, useRef } from "react";
import { gsap, prefersReducedMotion, useIsomorphicLayoutEffect } from "@/lib/gsap";
import { cn } from "@/lib/utils";

interface SplitTextRevealProps {
  text: string;
  className?: string;
  delay?: number;
  /**
   * scrub: characters reveal progressively as the section scrolls into view
   * (start "top 92%" → end "top 62%"). false (default): play once — used by
   * the hero, which animates on load.
   */
  scrub?: boolean;
}

/**
 * Character-by-character 3D text reveal — the reference's SplitTextReveal.
 * Slow cinematic timing: 1.8s, power4.out, 0.05 stagger.
 *
 * Fail-open: the hidden state is applied by GSAP before paint, so content is
 * never lost if JS/GSAP fails. Words stay unbreakable; line breaks only
 * happen between words.
 */
export default function SplitTextReveal({
  text,
  className,
  delay = 0,
  scrub = false,
}: SplitTextRevealProps) {
  const elRef = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    const el = elRef.current;
    if (!el) return;
    const chars = el.querySelectorAll(".split-char");
    if (chars.length === 0) return;

    if (prefersReducedMotion()) return; // content stays fully visible

    const ctx = gsap.context(() => {
      gsap.set(chars, { opacity: 0, y: 100, rotateX: -90 });

      if (scrub) {
        gsap.to(chars, {
          opacity: 1,
          y: 0,
          rotateX: 0,
          duration: 1.2,
          stagger: 0.06,
          ease: "power4.out",
          scrollTrigger: {
            trigger: el,
            start: "top 92%",
            end: "top 62%",
            scrub: 1,
          },
        });
      } else {
        gsap.to(chars, {
          opacity: 1,
          y: 0,
          rotateX: 0,
          duration: 1.8,
          delay,
          stagger: 0.05,
          ease: "power4.out",
          scrollTrigger: { trigger: el, start: "top 92%" },
        });
      }
    }, el);
    return () => ctx.revert();
  }, [delay, scrub, text]);

  const words = text.split(" ");

  return (
    <div
      ref={elRef}
      aria-label={text}
      className={cn("inline-block", className)}
      style={{ perspective: "1000px", overflow: "hidden" }}
    >
      {words.map((word, wi) => {
        const chars = Array.from(word);
        const spans = chars.map((char, ci) => (
          <span
            key={ci}
            aria-hidden
            className="split-char inline-block origin-bottom"
          >
            {char === " " ? "\u00A0" : char}
          </span>
        ));
        return (
          <Fragment key={wi}>
            <span aria-hidden className="inline-block whitespace-nowrap">
              {spans}
            </span>
            {wi < words.length - 1 ? " " : null}
          </Fragment>
        );
      })}
    </div>
  );
}
