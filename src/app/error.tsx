"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Client-side error reporting hook (replace with your monitoring tool).
    console.error(error);
  }, [error]);

  return (
    <section className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-ink px-4 text-center">
      <div aria-hidden className="grid-bg pointer-events-none absolute inset-0 opacity-50" />
      <div className="relative z-10 flex flex-col items-center">
        <AlertTriangle size={40} className="mb-8 text-accent" strokeWidth={1.25} />
        <p className="mb-4 font-mono text-xs uppercase tracking-[0.3em] text-accent-soft">
          System Fault
        </p>
        <h1 className="text-[clamp(2.25rem,9.4vw,4.5rem)] font-black uppercase tracking-tighter text-white">
          Something went
          <span className="text-outline block">wrong.</span>
        </h1>
        <p className="mt-8 max-w-md font-light text-gray-400">
          An unexpected error occurred. It&apos;s been logged — try again, and
          if it persists, email us.
        </p>
        <div className="mt-10 flex flex-col gap-4 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="rounded-full bg-accent px-10 py-4 font-mono text-xs font-bold uppercase tracking-[0.2em] text-black transition-colors hover:bg-accent-soft"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="rounded-full border border-white/25 px-10 py-4 font-mono text-xs font-bold uppercase tracking-[0.2em] text-white transition-colors hover:border-accent-soft hover:text-accent-soft"
          >
            Back to CtrlPass
          </Link>
        </div>
      </div>
    </section>
  );
}
