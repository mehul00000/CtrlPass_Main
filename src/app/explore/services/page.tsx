"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Clock, Search, SlidersHorizontal } from "lucide-react";
import { api } from "@convex/_generated/api";
import { useBackendStatus, useSafeQuery } from "@/lib/backend";
import { formatCurrency } from "@/lib/config";
import { Badge } from "@/components/ui/Badge";
import { RatingStars } from "@/components/ui/RatingStars";
import { EmptyState } from "@/components/ui/EmptyState";
import { CardSkeletonGrid } from "@/components/ui/Skeleton";

function ExploreServicesContent() {
  const sp = useSearchParams();
  const { fullyConnected } = useBackendStatus();
  const [search, setSearch] = useState(sp.get("q") ?? "");
  const [categoryId, setCategoryId] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [maxDelivery, setMaxDelivery] = useState<string>("");
  const [sort, setSort] = useState<string>("rating");

  const categories = useSafeQuery<any[]>(api.categories.list, {});
  const services = useSafeQuery<any[]>(api.services.list, {
    search: search || undefined,
    categoryId: categoryId || undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    maxDelivery: maxDelivery ? Number(maxDelivery) : undefined,
    sort,
  });

  return (
    <div className="min-h-screen bg-ink px-6 pb-24 pt-28 lg:px-10">
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-accent-soft">
              Marketplace · Services
            </p>
            <h1 className="mt-3 font-display text-4xl font-bold uppercase tracking-tight text-white sm:text-5xl">
              Explore <span className="text-accent">Services</span>
            </h1>
            <p className="mt-2 max-w-xl text-sm text-neutral-400">
              Fixed-price productized packages with clear timelines, revisions,
              and escrow protection.
            </p>
          </div>
          <Link
            href="/freelancer/services/new"
            className="inline-flex w-fit items-center rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white hover:bg-accent-hover hover:shadow-ctrl-glow"
          >
            Offer a Service
          </Link>
        </div>

        {/* Filters toolbar */}
        <div className="mb-10 grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-panel p-4 md:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
          <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-surface px-4 py-2.5 focus-within:border-accent-soft/60">
            <Search className="h-4 w-4 text-accent-soft" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search services, tools, keywords…"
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
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="rounded-xl border border-white/10 bg-surface px-4 py-2.5 text-sm text-white focus:border-accent-soft focus:outline-none"
          >
            <option value="">Any Budget</option>
            <option value="5000">Under ₹5,000</option>
            <option value="15000">Under ₹15,000</option>
            <option value="50000">Under ₹50,000</option>
            <option value="100000">Under ₹1,00,000</option>
          </select>
          <select
            value={maxDelivery}
            onChange={(e) => setMaxDelivery(e.target.value)}
            className="rounded-xl border border-white/10 bg-surface px-4 py-2.5 text-sm text-white focus:border-accent-soft focus:outline-none"
          >
            <option value="">Any Delivery</option>
            <option value="3">Up to 3 days</option>
            <option value="7">Up to 7 days</option>
            <option value="14">Up to 14 days</option>
            <option value="30">Up to 30 days</option>
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-xl border border-white/10 bg-surface px-4 py-2.5 text-sm text-white focus:border-accent-soft focus:outline-none"
          >
            <option value="rating">Top Rated</option>
            <option value="orders">Best Selling</option>
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>

        {!fullyConnected ? (
          <EmptyState
            icon={SlidersHorizontal}
            title="Connect Convex to load live services"
            description="Add your CTRLPASS Clerk & Convex credentials to .env.local and run `npx convex run seed:seedAll` to browse and order real services."
          />
        ) : services === undefined ? (
          <CardSkeletonGrid count={6} />
        ) : services.length === 0 ? (
          <EmptyState
            title="No matching services"
            description="Try adjusting your search query or clearing filters."
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map((svc) => (
              <Link
                key={svc._id}
                href={`/services/${svc.slug}`}
                className="group overflow-hidden rounded-[1.5rem] border border-white/10 bg-panel shadow-ctrl-card transition-all duration-300 hover:-translate-y-1 hover:border-accent-soft/40 hover:shadow-ctrl-hover"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-accent-deep/30">
                  <img
                    src={svc.coverImage}
                    alt={svc.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute left-3 top-3">
                    <Badge variant="glass">
                      <RatingStars rating={svc.rating || 5} count={svc.reviewCount} />
                    </Badge>
                  </div>
                  <div className="absolute right-3 top-3">
                    <Badge variant="brand">{svc.categoryName}</Badge>
                  </div>
                </div>
                <div className="p-5">
                  <h2 className="line-clamp-2 font-display text-lg font-bold text-white group-hover:text-accent-soft">
                    {svc.title}
                  </h2>
                  <p className="mt-2 line-clamp-2 text-sm text-neutral-400">
                    {svc.shortDescription}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {(svc.tags ?? []).slice(0, 3).map((tag: string) => (
                      <span
                        key={tag}
                        className="rounded-full bg-white/5 px-2.5 py-0.5 text-[11px] text-neutral-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                    <span className="inline-flex items-center gap-1.5 text-xs text-neutral-400">
                      <Clock className="h-3.5 w-3.5 text-accent-soft" />
                      {svc.deliveryDays}d delivery
                    </span>
                    <span className="font-display text-xl font-bold text-white">
                      {formatCurrency(svc.price)}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ExploreServicesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-ink pt-28" />}>
      <ExploreServicesContent />
    </Suspense>
  );
}
