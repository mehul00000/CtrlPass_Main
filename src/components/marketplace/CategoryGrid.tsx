"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { api } from "@convex/_generated/api";
import { MARKETPLACE_CATEGORIES } from "@/data/marketplace";
import { icons } from "@/components/icons";
import { useSafeQuery } from "@/lib/backend";
import { cn } from "@/lib/utils";

export default function CategoryGrid() {
  const liveCats = useSafeQuery<any[]>(api.categories.list, {});
  const categories = liveCats?.length
    ? liveCats.map((c, idx) => ({
        name: c.name,
        slug: c.slug,
        description: c.description,
        icon: c.icon,
        count: (c.serviceCount ?? 0) + (c.projectCount ?? 0),
        gradient:
          MARKETPLACE_CATEGORIES[idx % MARKETPLACE_CATEGORIES.length].gradient,
      }))
    : MARKETPLACE_CATEGORIES;

  return (
    <section className="relative border-t border-white/10 bg-ink py-24 lg:py-32">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-accent-soft">
              <span className="h-1.5 w-1.5 rounded-full bg-accent-soft" />
              01 — Browse Categories
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Popular Disciplines
            </h2>
            <div className="mt-3 h-1 w-12 rounded-full bg-accent" />
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-2 text-sm font-semibold text-accent-soft transition-colors hover:text-white"
          >
            Explore all categories
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* CtrlPass.in rotating gradient cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
          {categories.map((cat) => {
            const Icon = icons[cat.icon] ?? icons.Code2;
            return (
              <Link
                key={cat.slug}
                href={`/categories/${cat.slug}`}
                className={cn(
                  "group relative flex min-h-[190px] flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br p-5 shadow-ctrl-card transition-all duration-300 hover:-translate-y-1 hover:border-accent-soft/40 hover:shadow-ctrl-hover",
                  cat.gradient,
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-accent-soft backdrop-blur-sm">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-ink/70 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-neutral-200 backdrop-blur-sm">
                    {cat.count} {cat.count === 1 ? "project" : "projects"}
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold leading-snug text-white">
                    {cat.name}
                  </h3>
                  <div className="mt-3 flex items-center justify-between text-xs text-neutral-300">
                    <span className="line-clamp-1">{cat.description}</span>
                    <ArrowRight className="ml-2 h-4 w-4 shrink-0 text-accent-soft transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
