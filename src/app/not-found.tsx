import Link from "next/link";
import { Box } from "lucide-react";

export default function NotFound() {
  return (
    <section className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-ink px-4 text-center">
      <div aria-hidden className="grid-bg pointer-events-none absolute inset-0 opacity-50" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-accent-deep/30 via-transparent to-transparent"
      />
      <div className="relative z-10 flex flex-col items-center">
        <Box size={40} className="mb-8 animate-spin-slow text-accent" strokeWidth={1.25} />
        <p className="mb-4 font-mono text-xs uppercase tracking-[0.3em] text-accent-soft">
          Signal Lost — 404
        </p>
        <h1 className="text-[clamp(3.5rem,14vw,11rem)] font-black uppercase leading-[0.85] tracking-tighter">
          <span className="text-outline block">Lost in</span>
          <span className="block text-white">Space</span>
        </h1>
        <p className="mt-8 max-w-md font-light text-gray-400">
          This coordinate doesn&apos;t exist. Let&apos;s get you back to known
          space.
        </p>
        <Link
          href="/"
          className="mt-10 rounded-full bg-accent px-10 py-4 font-mono text-xs font-bold uppercase tracking-[0.2em] text-black transition-colors hover:bg-accent-soft"
        >
          ← Return Home
        </Link>
      </div>
    </section>
  );
}
