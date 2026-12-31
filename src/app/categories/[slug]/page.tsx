"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { api } from "@convex/_generated/api";
import { MARKETPLACE_CATEGORIES } from "@/data/marketplace";
import { useSafeQuery } from "@/lib/backend";
import { formatCurrency } from "@/lib/config";
import { StatusBadge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";

export default function CategoryDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ?? "";
  const liveCat = useSafeQuery<any>(api.categories.getBySlug, { slug });
  const fallback = MARKETPLACE_CATEGORIES.find((c) => c.slug === slug);
  const category = liveCat ?? fallback;

  const services = useSafeQuery<any[]>(
    api.services.list,
    liveCat?._id ? { categoryId: liveCat._id } : "skip",
  );
  const projects = useSafeQuery<any[]>(
    api.projects.list,
    liveCat?._id ? { categoryId: liveCat._id, status: "all" } : "skip",
  );

  return (
    <div className="min-h-screen bg-ink px-6 pb-24 pt-28 lg:px-10">
      <div className="mx-auto max-w-[1440px]">
        <Link
          href="/categories"
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-neutral-400 hover:text-accent-soft"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> All Categories
        </Link>

        <h1 className="mt-6 font-display text-4xl font-bold uppercase tracking-tight text-white sm:text-6xl">
          {category?.name ?? slug.replaceAll("-", " ")}
        </h1>
        <p className="mt-3 max-w-2xl text-base text-neutral-300">
          {category?.description ??
            "Explore top services and open project briefs in this category."}
        </p>

        <div className="mt-14 space-y-14">
          <section>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-white">
                Services
              </h2>
              <Link
                href="/explore/services"
                className="inline-flex items-center gap-1.5 text-sm text-accent-soft hover:text-white"
              >
                All Services <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            {services && services.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {services.map((s) => (
                  <Link
                    key={s._id}
                    href={`/services/${s.slug}`}
                    className="rounded-2xl border border-white/10 bg-panel p-5 hover:border-accent-soft/40"
                  >
                    <h3 className="font-display text-lg font-bold text-white">
                      {s.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-neutral-400">
                      {s.shortDescription}
                    </p>
                    <p className="mt-4 font-display text-xl font-bold text-accent-soft">
                      {formatCurrency(s.price)}
                    </p>
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState
                title="No services in this category yet"
                description="Connect your Convex backend and seed or create services under this category."
              />
            )}
          </section>

          <section>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-white">
                Projects ({projects?.length ?? 0})
              </h2>
              <Link
                href="/client/projects/new"
                className="inline-flex items-center gap-1.5 text-sm text-accent-soft hover:text-white"
              >
                Post Project <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            {projects && projects.length > 0 ? (
              <div className="space-y-4">
                {projects.map((p) => {
                  const liveUrl = p.attachments?.find((a: any) => a.url)?.url;
                  return (
                    <div
                      key={p._id}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-panel p-6 transition-colors hover:border-accent-soft/40 sm:flex-row sm:items-center"
                    >
                      <div className="max-w-2xl">
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge status={p.status} />
                          <span className="rounded-full bg-white/5 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-neutral-300">
                            {p.budgetType}
                          </span>
                        </div>
                        <Link
                          href={`/projects/${p.slug}`}
                          className="mt-2 block font-display text-xl font-bold text-white hover:text-accent-soft"
                        >
                          {p.title}
                        </Link>
                        <p className="mt-1.5 text-sm text-neutral-400">
                          {p.description}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
                        <div className="font-display text-xl font-bold text-white">
                          {formatCurrency(p.budgetMin)} – {formatCurrency(p.budgetMax)}
                        </div>
                        {liveUrl && (
                          <a
                            href={liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-1.5 text-xs font-semibold text-white hover:bg-accent-hover"
                          >
                            Open Site <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                title="No projects in this category yet"
                description="Post the first brief or launch a project in this category."
              />
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
