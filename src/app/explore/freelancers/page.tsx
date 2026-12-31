"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BadgeCheck, MapPin, Search, Users } from "lucide-react";
import { api } from "@convex/_generated/api";
import { useBackendStatus, useSafeQuery } from "@/lib/backend";
import { RatingStars } from "@/components/ui/RatingStars";
import { StatusBadge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { CardSkeletonGrid } from "@/components/ui/Skeleton";

function ExploreFreelancersContent() {
  const sp = useSearchParams();
  const { fullyConnected } = useBackendStatus();
  const [search, setSearch] = useState(sp.get("q") ?? "");
  const [skill, setSkill] = useState("");
  const [availability, setAvailability] = useState("all");
  const [sort, setSort] = useState("rating");

  const freelancers = useSafeQuery<any[]>(api.users.listFreelancers, {
    search: search || undefined,
    skill: skill || undefined,
    availability,
    sort,
  });

  return (
    <div className="min-h-screen bg-ink px-6 pb-24 pt-28 lg:px-10">
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-10">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-accent-soft">
            Marketplace · Talent
          </p>
          <h1 className="mt-3 font-display text-4xl font-bold uppercase tracking-tight text-white sm:text-5xl">
            Find <span className="text-accent">Freelancers</span>
          </h1>
          <p className="mt-2 max-w-xl text-sm text-neutral-400">
            Vetted engineers, product designers, AI specialists, and 3D creators
            ready to join your next sprint.
          </p>
        </div>

        <div className="mb-10 grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-panel p-4 md:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
          <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-surface px-4 py-2.5 focus-within:border-accent-soft/60">
            <Search className="h-4 w-4 text-accent-soft" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, role, bio, skills…"
              className="w-full bg-transparent text-sm text-white placeholder:text-neutral-500 focus:outline-none"
            />
          </div>
          <input
            type="text"
            value={skill}
            onChange={(e) => setSkill(e.target.value)}
            placeholder="Filter by skill (e.g. Figma)"
            className="rounded-xl border border-white/10 bg-surface px-4 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-accent-soft focus:outline-none"
          />
          <select
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            className="rounded-xl border border-white/10 bg-surface px-4 py-2.5 text-sm text-white focus:border-accent-soft focus:outline-none"
          >
            <option value="all">Any Availability</option>
            <option value="available">Available Now</option>
            <option value="busy">Busy</option>
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-xl border border-white/10 bg-surface px-4 py-2.5 text-sm text-white focus:border-accent-soft focus:outline-none"
          >
            <option value="rating">Highest Rated</option>
            <option value="completed">Most Projects</option>
            <option value="rate_asc">Rate: Low to High</option>
            <option value="rate_desc">Rate: High to Low</option>
          </select>
        </div>

        {!fullyConnected ? (
          <EmptyState
            icon={Users}
            title="Connect Convex to browse live talent"
            description="Once your CTRLPASS Convex & Clerk projects are connected, every registered freelancer profile appears here with live availability and messaging."
          />
        ) : freelancers === undefined ? (
          <CardSkeletonGrid count={6} />
        ) : freelancers.length === 0 ? (
          <EmptyState
            title="No freelancers match your filter"
            description="Try a broader search term or skill filter."
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {freelancers.map((f) => (
              <Link
                key={f._id}
                href={`/freelancers/${f._id}`}
                className="group flex flex-col justify-between rounded-[1.75rem] border border-white/10 bg-panel p-6 shadow-ctrl-card transition-all hover:-translate-y-1 hover:border-accent-soft/40 hover:shadow-ctrl-hover"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-accent/20">
                        {f.avatarUrl ? (
                          <img
                            src={f.avatarUrl}
                            alt={f.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center font-display text-xl font-bold text-accent-soft">
                            {f.name[0]}
                          </span>
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h2 className="font-display text-lg font-bold text-white group-hover:text-accent-soft">
                            {f.name}
                          </h2>
                          {f.verified && (
                            <BadgeCheck className="h-4 w-4 text-accent-soft" />
                          )}
                        </div>
                        <p className="text-xs text-neutral-400">
                          {f.headline ?? "Freelance Specialist"}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={f.availability ?? "available"} />
                  </div>
                  <p className="mt-4 line-clamp-2 text-sm text-neutral-300">
                    {f.bio ?? "Open to freelance contracts and fixed-price projects."}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {(f.skills ?? []).slice(0, 5).map((s: string) => (
                      <span
                        key={s}
                        className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-neutral-300"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
                  <div className="flex items-center gap-3">
                    <RatingStars rating={f.rating || 5} count={f.reviewCount} />
                    {f.location && (
                      <span className="hidden items-center gap-1 text-neutral-400 sm:inline-flex">
                        <MapPin className="h-3 w-3" /> {f.location}
                      </span>
                    )}
                  </div>
                  <span className="font-display text-base font-bold text-white">
                    {f.hourlyRate ? `₹${f.hourlyRate}/hr` : "Custom"}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ExploreFreelancersPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-ink pt-28" />}>
      <ExploreFreelancersContent />
    </Suspense>
  );
}
