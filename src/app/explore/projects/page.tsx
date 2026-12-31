"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Briefcase, Clock, Search } from "lucide-react";
import { api } from "@convex/_generated/api";
import { useBackendStatus, useSafeQuery } from "@/lib/backend";
import { formatCurrency, timeAgo } from "@/lib/config";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { CardSkeletonGrid } from "@/components/ui/Skeleton";

function ExploreProjectsContent() {
  const sp = useSearchParams();
  const { fullyConnected } = useBackendStatus();
  const [search, setSearch] = useState(sp.get("q") ?? "");
  const [categoryId, setCategoryId] = useState("");
  const [budgetType, setBudgetType] = useState("all");
  const [experienceLevel, setExperienceLevel] = useState("all");
  const [sort, setSort] = useState("newest");

  const categories = useSafeQuery<any[]>(api.categories.list, {});
  const projects = useSafeQuery<any[]>(api.projects.list, {
    search: search || undefined,
    categoryId: categoryId || undefined,
    budgetType,
    experienceLevel,
    sort,
    status: "open",
  });

  return (
    <div className="min-h-screen bg-ink px-6 pb-24 pt-28 lg:px-10">
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-accent-soft">
              Marketplace · Briefs
            </p>
            <h1 className="mt-3 font-display text-4xl font-bold uppercase tracking-tight text-white sm:text-5xl">
              Find <span className="text-accent">Projects</span>
            </h1>
            <p className="mt-2 max-w-xl text-sm text-neutral-400">
              Submit tailored proposals with custom milestones and win scoped
              client engagements.
            </p>
          </div>
          <Link
            href="/client/projects/new"
            className="inline-flex w-fit items-center rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white hover:bg-accent-hover hover:shadow-ctrl-glow"
          >
            Post a Project
          </Link>
        </div>

        <div className="mb-10 grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-panel p-4 md:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
          <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-surface px-4 py-2.5 focus-within:border-accent-soft/60">
            <Search className="h-4 w-4 text-accent-soft" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search project briefs, skills…"
              className="w-full bg-transparent text-sm text-white placeholder:text-neutral-500 focus:outline-none"
            />
          </div>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="rounded-xl border border-white/10 bg-surface px-4 py-2.5 text-sm text-white focus:border-accent-soft focus:outline-none"
          >
            <option value="">All Categories</option>
            {(categories ?? []).map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={budgetType}
            onChange={(e) => setBudgetType(e.target.value)}
            className="rounded-xl border border-white/10 bg-surface px-4 py-2.5 text-sm text-white focus:border-accent-soft focus:outline-none"
          >
            <option value="all">Fixed &amp; Hourly</option>
            <option value="fixed">Fixed Price</option>
            <option value="hourly">Hourly</option>
          </select>
          <select
            value={experienceLevel}
            onChange={(e) => setExperienceLevel(e.target.value)}
            className="rounded-xl border border-white/10 bg-surface px-4 py-2.5 text-sm text-white focus:border-accent-soft focus:outline-none"
          >
            <option value="all">Any Level</option>
            <option value="entry">Entry</option>
            <option value="intermediate">Intermediate</option>
            <option value="expert">Expert</option>
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-xl border border-white/10 bg-surface px-4 py-2.5 text-sm text-white focus:border-accent-soft focus:outline-none"
          >
            <option value="newest">Newest First</option>
            <option value="budget_desc">Highest Budget</option>
            <option value="budget_asc">Lowest Budget</option>
            <option value="fewest_proposals">Fewest Proposals</option>
          </select>
        </div>

        {!fullyConnected ? (
          <EmptyState
            icon={Briefcase}
            title="Connect Convex to view open projects"
            description="Once connected to your CTRLPASS Convex project, every posted brief appears here in real time for proposal submission."
          />
        ) : projects === undefined ? (
          <CardSkeletonGrid count={3} />
        ) : projects.length === 0 ? (
          <EmptyState
            title="No open projects match your filters"
            description="Clear filters or check back shortly for newly posted client briefs."
          />
        ) : (
          <div className="space-y-4">
            {projects.map((p) => (
              <Link
                key={p._id}
                href={`/projects/${p.slug}`}
                className="group flex flex-col justify-between gap-6 rounded-[1.75rem] border border-white/10 bg-panel p-6 shadow-ctrl-card transition-all hover:border-accent-soft/40 hover:shadow-ctrl-hover md:flex-row md:items-center md:p-8"
              >
                <div className="max-w-3xl">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <Badge variant="brand">{p.categoryName}</Badge>
                    <Badge variant="peach">{p.experienceLevel ?? "intermediate"}</Badge>
                    <Badge variant="neutral">{p.budgetType}</Badge>
                    <span className="inline-flex items-center gap-1 text-xs text-neutral-400">
                      <Clock className="h-3.5 w-3.5" /> {timeAgo(p.createdAt)}
                    </span>
                  </div>
                  <h2 className="font-display text-2xl font-bold text-white transition-colors group-hover:text-accent-soft">
                    {p.title}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-neutral-300">
                    {p.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {(p.skills ?? []).map((sk: string) => (
                      <span
                        key={sk}
                        className="rounded-full bg-white/5 px-3 py-1 text-xs text-neutral-300"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex shrink-0 flex-row items-center justify-between gap-5 md:flex-col md:items-end">
                  <div className="md:text-right">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                      Budget
                    </div>
                    <div className="font-display text-2xl font-bold text-white">
                      {formatCurrency(p.budgetMin)} – {formatCurrency(p.budgetMax)}
                      {p.budgetType === "hourly" ? "/hr" : ""}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-neutral-200">
                    <Briefcase className="h-3.5 w-3.5 text-accent-soft" />
                    {p.proposalCount} proposals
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

export default function ExploreProjectsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-ink pt-28" />}>
      <ExploreProjectsContent />
    </Suspense>
  );
}
