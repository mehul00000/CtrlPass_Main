"use client";

import { api } from "@convex/_generated/api";
import { useSafeQuery } from "@/lib/backend";

export default function TestimonialsSection() {
  const testimonials = useSafeQuery<any[]>(api.testimonials.listPublic, {});

  if (!testimonials || testimonials.length === 0) {
    return null;
  }

  return (
    <section className="border-t border-white/10 bg-panel/40 py-24 lg:py-32">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <div className="mb-14">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-accent-soft">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-soft" />
            03 — Testimonials
          </p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Trusted by builders &amp;{" "}
            <span className="text-accent">independent pros.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {testimonials.map((t) => (
            <figure
              key={t._id}
              className="flex h-full flex-col justify-between rounded-[2rem] border border-white/10 bg-panel p-8 shadow-ctrl-card transition-colors hover:border-accent-soft/40"
            >
              <blockquote className="text-lg font-light leading-relaxed text-neutral-200">
                <span className="mr-1.5 text-2xl font-bold text-accent">
                  &ldquo;
                </span>
                {t.quote}
              </blockquote>
              <figcaption className="mt-8 flex items-center gap-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-accent-soft/40 bg-accent/20 font-mono text-sm font-bold text-accent-soft">
                  {t.initials}
                </span>
                <div>
                  <div className="text-sm font-bold text-white">{t.name}</div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-neutral-400">
                    {t.role} — {t.company}
                  </div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
