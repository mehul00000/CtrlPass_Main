"use client";

import dynamic from "next/dynamic";

/**
 * Client-only, code-split loader for the 3D hero.
 * Nothing three.js-related ships in the initial bundle; the CSS scene
 * background is visible while the module loads (PRD §45: the site stays
 * excellent even if 3D is disabled or unavailable).
 */
const HeroScene = dynamic(() => import("@/components/three/HeroScene"), {
  ssr: false,
  loading: () => null,
});

export default function HeroSceneLazy() {
  return <HeroScene />;
}
