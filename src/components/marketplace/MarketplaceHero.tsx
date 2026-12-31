"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowUpRight, Search, ShieldCheck, Star } from "lucide-react";
import { api } from "@convex/_generated/api";
import { useSafeQuery } from "@/lib/backend";
import { formatCurrency } from "@/lib/config";

const QUICK_TAGS = [
  "Next.js",
  "UI/UX Design",
  "AI Agents",
  "Three.js",
  "Shopify",
  "Branding",
];

export default function MarketplaceHero() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<"services" | "freelancers" | "projects">("services");
  const liveStats = useSafeQuery<{
    freelancersCount: number;
    completedCount: number;
    onTimeDeliveryPct: number;
    totalPaidEscrow: number;
  }>(api.public.stats, {});

  const stats: [string, string][] = [
    [
      liveStats ? String(liveStats.freelancersCount) : "—",
      "Vetted Freelancers",
    ],
    [
      liveStats ? `${liveStats.onTimeDeliveryPct}%` : "—",
      "On-Time Delivery",
    ],
    [
      liveStats ? formatCurrency(liveStats.totalPaidEscrow) : "—",
      "Paid Through Escrow",
    ],
  ];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const target = `/explore/${mode}${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ""}`;
    router.push(target);
  };

  return (
    <section className="relative min-h-[92svh] w-full overflow-hidden bg-ink pt-24">
      <div
        aria-hidden
        className="grid-bg pointer-events-none absolute inset-0 opacity-50"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(205,28,24,0.34),transparent_58%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(155,19,19,0.28),transparent_55%)]"
      />
      <div
        aria-hidden
        className="bg-hero-gradient pointer-events-none absolute inset-0"
      />

      <div className="relative z-10 mx-auto flex min-h-[calc(92svh-6rem)] max-w-[1440px] flex-col justify-center px-6 py-16 lg:px-10">
        <div className="max-w-4xl">
          <div className="mb-7 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-accent px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-white shadow-ctrl-glow">
              <img
                src="/brand/ctrlpass-icon.jpg"
                alt=""
                className="h-4 w-4 rounded-full object-cover"
              />
              CtrlPass Marketplace
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-accent-soft backdrop-blur-sm">
              <ShieldCheck className="h-3 w-3" />
              Escrow Protected
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-ink/80 px-3 py-1 text-xs font-semibold text-accent-soft backdrop-blur-sm">
              <Star className="h-3 w-3 fill-accent-soft" /> Live Platform
            </span>
          </div>

          <h1 className="font-display text-[clamp(2.8rem,7.2vw,6.2rem)] font-bold uppercase leading-[0.94] tracking-tight text-white">
            Hire.
            <br />
            <span className="text-accent">Build.</span>
            <br />
            <span className="text-outline-accent">Ship Faster.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-neutral-300 sm:text-lg">
            The modern freelancing marketplace for ambitious founders and elite
            independent talent. Discover productized services, post scoped
            projects, and collaborate inside one real-time dark workspace.
          </p>

          <div className="mt-9 max-w-2xl rounded-[1.75rem] border border-white/15 bg-panel/85 p-2 shadow-ctrl-card backdrop-blur-xl">
            <div className="mb-2 flex gap-1 px-1 pt-1">
              {(["services", "freelancers", "projects"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setMode(tab)}
                  className={
                    mode === tab
                      ? "rounded-full bg-accent px-4 py-1.5 text-xs font-semibold capitalize text-white transition-all"
                      : "rounded-full px-4 py-1.5 text-xs font-medium capitalize text-neutral-400 transition-colors hover:text-white"
                  }
                >
                  {tab}
                </button>
              ))}
            </div>
            <form
              onSubmit={handleSubmit}
              className="flex flex-col gap-2 sm:flex-row sm:items-center"
            >
              <div className="flex flex-1 items-center gap-3 rounded-full bg-white/5 px-4 py-3">
                <Search className="h-4 w-4 shrink-0 text-accent-soft" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Search ${mode} (e.g. Next.js SaaS, Figma, AI agents)…`}
                  className="w-full bg-transparent text-sm text-white placeholder:text-neutral-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-7 py-3 text-sm font-semibold text-white transition-all hover:bg-accent-hover hover:shadow-ctrl-glow"
              >
                Explore
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </form>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-500">
              Popular:
            </span>
            {QUICK_TAGS.map((tag) => (
              <Link
                key={tag}
                href={`/explore/services?q=${encodeURIComponent(tag)}`}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-neutral-300 transition-colors hover:border-accent-soft/50 hover:text-accent-soft"
              >
                {tag}
              </Link>
            ))}
          </div>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              href="/client/projects/new"
              className="inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 text-sm font-semibold text-white transition-all hover:bg-accent-hover hover:shadow-ctrl-glow"
            >
              Post a Project
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/explore/freelancers"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-accent-soft hover:text-ink"
            >
              Find Talent
            </Link>
            <Link
              href="/sign-up"
              className="text-sm font-medium text-neutral-300 underline-offset-4 transition-colors hover:text-accent-soft hover:underline"
            >
              Join as Freelancer →
            </Link>
          </div>

          {/* Real-time live stats */}
          <div className="mt-14 grid max-w-2xl grid-cols-3 gap-6 border-t border-white/10 pt-8">
            {stats.map(([val, label]) => (
              <div key={label}>
                <div className="font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
                  {val}
                </div>
                <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-accent-soft/80">
                  {label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
