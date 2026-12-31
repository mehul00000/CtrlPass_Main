"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, Clock, MapPin, Briefcase } from "lucide-react";
import { api } from "@convex/_generated/api";
import { useBackendStatus, useSafeQuery } from "@/lib/backend";
import { formatCurrency, timeAgo } from "@/lib/config";
import { RatingStars } from "@/components/ui/RatingStars";
import { Badge } from "@/components/ui/Badge";

export default function FeaturedSections() {
  const { fullyConnected } = useBackendStatus();
  const services = useSafeQuery<any[]>(api.services.list, { limit: 6 });
  const freelancers = useSafeQuery<any[]>(api.users.listFreelancers, { limit: 6 });
  const projects = useSafeQuery<any[]>(api.projects.list, { limit: 4 });

  return (
    <>
      {/* Trending Services */}
      <section className="border-t border-white/10 bg-panel/40 py-24 lg:py-32">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
          <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-accent-soft">
                02 — Productized Catalog
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
                Trending Services
              </h2>
              <div className="mt-3 h-1 w-12 rounded-full bg-accent" />
            </div>
            <Link
              href="/explore/services"
              className="inline-flex items-center gap-2 text-sm font-semibold text-accent-soft hover:text-white"
            >
              Explore all services <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {!fullyConnected ? (
            <SetupCallout
              title="Live Convex Service Catalog"
              description="Connect your CTRLPASS Clerk & Convex projects in .env.local and run `npx convex run seed:seedAll` to display live services, real-time filtering, and instant package checkout."
              ctaHref="/explore/services"
              ctaLabel="Open Services Explorer"
            />
          ) : services && services.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {services.map((svc) => (
                <Link
                  key={svc._id}
                  href={`/services/${svc.slug}`}
                  className="group overflow-hidden rounded-[1.5rem] border border-white/10 bg-surface shadow-ctrl-card transition-all duration-300 hover:-translate-y-1 hover:border-accent-soft/40 hover:shadow-ctrl-hover"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-accent-deep/30">
                    <img
                      src={svc.coverImage}
                      alt={svc.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute left-3 top-3">
                      <Badge variant="glass">
                        <RatingStars rating={svc.rating || 5} />
                      </Badge>
                    </div>
                    <div className="absolute right-3 top-3">
                      <Badge variant="brand">{svc.categoryName}</Badge>
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="line-clamp-2 font-display text-lg font-bold text-white transition-colors group-hover:text-accent-soft">
                      {svc.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm text-neutral-400">
                      {svc.shortDescription}
                    </p>
                    <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent/20 text-xs font-bold text-accent-soft">
                          {svc.freelancer?.name?.[0] ?? "F"}
                        </span>
                        <span className="text-xs text-neutral-300">
                          {svc.freelancer?.name ?? "CtrlPass Talent"}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="block font-mono text-[9px] uppercase tracking-wider text-neutral-500">
                          Starting at
                        </span>
                        <span className="font-display text-lg font-bold text-white">
                          {formatCurrency(svc.price)}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <SetupCallout
              title="No services published yet"
              description="Freelancers can publish tiered services from their dashboard, or run `npx convex run seed:seedAll` to populate starter catalog items."
              ctaHref="/freelancer/services/new"
              ctaLabel="Create First Service"
            />
          )}
        </div>
      </section>

      {/* Featured Freelancers */}
      <section className="border-t border-white/10 bg-ink py-24 lg:py-32">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
          <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-accent-soft">
                03 — Verified Talent
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
                Featured Freelancers
              </h2>
              <div className="mt-3 h-1 w-12 rounded-full bg-accent" />
            </div>
            <Link
              href="/explore/freelancers"
              className="inline-flex items-center gap-2 text-sm font-semibold text-accent-soft hover:text-white"
            >
              Find freelancers <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {!fullyConnected ? (
            <SetupCallout
              title="Connect to Discover Live Talent"
              description="Once linked to Convex, verified freelancers who complete onboarding appear here with live availability, portfolios, ratings, and direct messaging."
              ctaHref="/explore/freelancers"
              ctaLabel="Browse Talent Directory"
            />
          ) : freelancers && freelancers.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {freelancers.map((f) => (
                <Link
                  key={f._id}
                  href={`/freelancers/${f._id}`}
                  className="group flex flex-col justify-between rounded-[1.75rem] border border-white/10 bg-panel p-6 shadow-ctrl-card transition-all duration-300 hover:-translate-y-1 hover:border-accent-soft/40 hover:shadow-ctrl-hover"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-accent/20">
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
                            <h3 className="font-display text-lg font-bold text-white group-hover:text-accent-soft">
                              {f.name}
                            </h3>
                            {f.verified && (
                              <BadgeCheck className="h-4 w-4 text-accent-soft" />
                            )}
                          </div>
                          <p className="text-xs text-neutral-400">
                            {f.headline ?? "Independent Specialist"}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-neutral-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent-soft" />
                    </div>
                    <p className="mt-4 line-clamp-2 text-sm text-neutral-300">
                      {f.bio ?? "Available for fixed-price and hourly engagements."}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {(f.skills ?? []).slice(0, 4).map((skill: string) => (
                        <span
                          key={skill}
                          className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-neutral-300"
                        >
                          {skill}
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
          ) : (
            <SetupCallout
              title="No freelancers yet"
              description="Complete onboarding as a freelancer or seed sample profiles to populate this showcase."
              ctaHref="/sign-up"
              ctaLabel="Join as Freelancer"
            />
          )}
        </div>
      </section>

      {/* Recent Projects */}
      {fullyConnected && projects && projects.length > 0 && (
      <section className="border-t border-white/10 bg-panel/40 py-24 lg:py-32">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
          <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-accent-soft">
                04 — Open Briefs
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
                Recent Projects
              </h2>
              <div className="mt-3 h-1 w-12 rounded-full bg-accent" />
            </div>
            <Link
              href="/explore/projects"
              className="inline-flex items-center gap-2 text-sm font-semibold text-accent-soft hover:text-white"
            >
              Browse all projects <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="divide-y divide-white/10 rounded-[2rem] border border-white/10 bg-surface">
            {projects.map((p) => (
              <Link
                key={p._id}
                href={`/projects/${p.slug}`}
                className="group flex flex-col justify-between gap-5 p-6 transition-colors hover:bg-white/[0.03] md:flex-row md:items-center md:p-8"
              >
                <div className="max-w-2xl">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <Badge variant="brand">{p.categoryName}</Badge>
                    <Badge variant="neutral">{p.budgetType}</Badge>
                    <span className="inline-flex items-center gap-1 text-xs text-neutral-400">
                      <Clock className="h-3 w-3" /> {timeAgo(p.createdAt)}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-white transition-colors group-hover:text-accent-soft sm:text-2xl">
                    {p.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm text-neutral-400">
                    {p.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {(p.skills ?? []).slice(0, 5).map((sk: string) => (
                      <span
                        key={sk}
                        className="rounded-full bg-white/5 px-2.5 py-0.5 text-[11px] text-neutral-300"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex shrink-0 flex-row items-center justify-between gap-6 md:flex-col md:items-end">
                  <div className="text-left md:text-right">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                      Budget
                    </div>
                    <div className="font-display text-xl font-bold text-white">
                      {formatCurrency(p.budgetMin)} – {formatCurrency(p.budgetMax)}
                      {p.budgetType === "hourly" ? "/hr" : ""}
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-neutral-200">
                    <Briefcase className="h-3.5 w-3.5 text-accent-soft" />
                    {p.proposalCount} proposals
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
      )}
    </>
  );
}

function SetupCallout({
  title,
  description,
  ctaHref,
  ctaLabel,
}: {
  title: string;
  description: string;
  ctaHref: string;
  ctaLabel: string;
}) {
  return (
    <div className="flex flex-col items-start justify-between gap-6 rounded-[2rem] border border-white/10 bg-card-surface p-8 sm:flex-row sm:items-center">
      <div className="max-w-xl">
        <h3 className="font-display text-xl font-bold text-white">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-neutral-300">
          {description}
        </p>
      </div>
      <Link
        href={ctaHref}
        className="shrink-0 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-accent-hover hover:shadow-ctrl-glow"
      >
        {ctaLabel}
      </Link>
    </div>
  );
}
