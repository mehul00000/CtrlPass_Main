"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

/**
 * Global smooth scrolling (Lenis) wired into GSAP's ticker, exactly like the
 * reference system. Disabled for prefers-reduced-motion users, and skipped
 * on routes that own their own Lenis instance (/dimensions).
 */
export default function SmoothScroll({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const ownsLenis = !pathname?.startsWith("/dimensions");

  useEffect(() => {
    if (!ownsLenis || prefersReducedMotion()) return;

    const lenis = new Lenis({
      duration: 1.4,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      anchors: true,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Late-arriving assets (images, fonts) change trigger positions —
    // recalculate once everything has loaded so reveals never misfire.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh).catch(() => undefined);

    // Let other components pause/resume scrolling (mobile menu, modals).
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;

    return () => {
      window.removeEventListener("load", refresh);
      gsap.ticker.remove(raf);
      lenis.destroy();
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
    };
  }, [ownsLenis]);

  return <>{children}</>;
}

/** Pause/resume helpers shared with overlays (menu, modal). */
export function stopScroll() {
  const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
  lenis?.stop();
  document.documentElement.style.overflow = "hidden";
}

export function startScroll() {
  const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
  lenis?.start();
  document.documentElement.style.overflow = "";
}

/** Reference used by section wrappers that need ScrollTrigger context cleanup. */
export function useGsapContext(
  setup: () => void,
  scopeRef: React.RefObject<HTMLElement | null>,
) {
  const setupRef = useRef(setup);
  setupRef.current = setup;
  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope) return;
    const ctx = gsap.context(() => setupRef.current(), scope);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
