"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { prefersReducedMotion } from "@/lib/gsap";

/**
 * Hero 3D scene — a slowly rotating wireframe polyhedron with an inner core
 * and a sparse orbital particle field, reacting subtly to the pointer.
 *
 * - Pauses when off-screen or when the tab is hidden.
 * - Renders a single static frame for prefers-reduced-motion.
 * - Fails silently (CSS background remains) when WebGL is unavailable.
 */
export default function HeroScene() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      return; // WebGL unavailable — the CSS fallback stays in place.
    }

    const width = mount.clientWidth;
    const height = mount.clientHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    camera.position.set(0, 0, 9);

    const group = new THREE.Group();
    scene.add(group);

    const disposables: { dispose(): void }[] = [];

    // Outer wireframe shell
    const shellGeometry = new THREE.IcosahedronGeometry(3.4, 1);
    const shellEdges = new THREE.EdgesGeometry(shellGeometry);
    const shellMaterial = new THREE.LineBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.28,
    });
    const shell = new THREE.LineSegments(shellEdges, shellMaterial);
    group.add(shell);
    disposables.push(shellGeometry, shellEdges, shellMaterial);

    // Inner core
    const coreGeometry = new THREE.IcosahedronGeometry(1.7, 1);
    const coreMaterial = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      wireframe: true,
      transparent: true,
      opacity: 0.16,
    });
    const core = new THREE.Mesh(coreGeometry, coreMaterial);
    group.add(core);
    disposables.push(coreGeometry, coreMaterial);

    // Sparse particle field (deterministic fibonacci sphere — no PRNG jitter)
    const COUNT = 700;
    const positions = new Float32Array(COUNT * 3);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < COUNT; i++) {
      const y = 1 - (i / (COUNT - 1)) * 2;
      const radius = Math.sqrt(1 - y * y);
      const theta = golden * i;
      const r = 4.6 + (i % 5) * 0.18;
      positions[i * 3] = Math.cos(theta) * radius * r;
      positions[i * 3 + 1] = y * r;
      positions[i * 3 + 2] = Math.sin(theta) * radius * r;
    }
    const pointsGeometry = new THREE.BufferGeometry();
    pointsGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3),
    );
    const pointsMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.02,
      transparent: true,
      opacity: 0.45,
      sizeAttenuation: true,
      depthWrite: false,
    });
    const points = new THREE.Points(pointsGeometry, pointsMaterial);
    scene.add(points);
    disposables.push(pointsGeometry, pointsMaterial);

    // Pointer parallax
    let mouseX = 0;
    let mouseY = 0;
    let easedX = 0;
    let easedY = 0;
    const onPointerMove = (e: PointerEvent) => {
      mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    // Pause when hero is off-screen or tab hidden
    let visible = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0 },
    );
    io.observe(mount);

    const onVisibility = () => {
      visible = !document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibility);

    const reduced = prefersReducedMotion();
    const clock = new THREE.Clock();
    let raf = 0;

    const render = () => {
      renderer.render(scene, camera);
    };

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;

      const delta = Math.min(clock.getDelta(), 0.05);
      easedX += (mouseX - easedX) * 0.04;
      easedY += (mouseY - easedY) * 0.04;

      group.rotation.y += delta * 0.1;
      group.rotation.x = Math.sin(clock.elapsedTime * 0.18) * 0.12 + easedY * 0.18;
      group.position.x = easedX * 0.35;
      group.position.y = -easedY * 0.25;

      core.rotation.y -= delta * 0.28;
      core.rotation.z += delta * 0.1;

      points.rotation.y -= delta * 0.02;

      camera.position.x = easedX * 0.4;
      camera.position.y = -easedY * 0.3;
      camera.lookAt(0, 0, 0);

      render();
    };

    const onResize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(mount);

    if (reduced) {
      group.rotation.y = 0.6;
      group.rotation.x = 0.15;
      render(); // single static frame
    } else {
      tick();
    }

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibility);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mountRef} aria-hidden className="absolute inset-0" />;
}
