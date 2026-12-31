"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Check, Clock, RefreshCw, ShieldCheck } from "lucide-react";
import { api } from "@convex/_generated/api";
import { useSafeMutation, useSafeQuery } from "@/lib/backend";
import { formatCurrency } from "@/lib/config";
import { Badge } from "@/components/ui/Badge";
import { RatingStars } from "@/components/ui/RatingStars";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { EmptyState } from "@/components/ui/EmptyState";
import { cn } from "@/lib/utils";

export default function ServiceDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const toast = useToast();
  const service = useSafeQuery<any>(api.services.getBySlug, {
    slug: params?.slug ?? "",
  });
  const createOrder = useSafeMutation(api.orders.createFromService);

  const [selectedPkg, setSelectedPkg] = useState(0);
  const [orderOpen, setOrderOpen] = useState(false);
  const [requirements, setRequirements] = useState("");
  const [loading, setLoading] = useState(false);

  if (service === undefined) {
    return (
      <div className="min-h-screen bg-ink px-6 pb-24 pt-28 lg:px-10">
        <div className="mx-auto max-w-[1440px]">
          <EmptyState
            title="Loading service details…"
            description="Make sure your CTRLPASS Convex backend is connected and seeded."
          />
        </div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen bg-ink px-6 pb-24 pt-28 lg:px-10">
        <div className="mx-auto max-w-3xl">
          <EmptyState
            title="Service not found"
            description="This service may have been paused or removed."
            action={
              <Link
                href="/explore/services"
                className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white"
              >
                Back to Services
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const packages = service.packages?.length
    ? service.packages
    : [
        {
          name: "Standard",
          description: service.shortDescription,
          price: service.price,
          deliveryDays: service.deliveryDays,
          revisions: service.revisions,
          features: service.features ?? [],
        },
      ];
  const pkg = packages[selectedPkg] ?? packages[0];

  const handleOrder = async () => {
    if (!requirements.trim()) {
      toast.error("Add requirements", "Tell the freelancer what you need built.");
      return;
    }
    setLoading(true);
    try {
      await createOrder({
        serviceId: service._id,
        packageName: pkg.name,
        requirements: requirements.trim(),
      });
      toast.success("Order placed!", "Escrow is active and your chat room is open.");
      setOrderOpen(false);
      router.push("/client/orders");
    } catch (err: any) {
      toast.error("Could not place order", err?.message ?? "Please sign in first.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ink px-6 pb-24 pt-28 lg:px-10">
      <div className="mx-auto max-w-[1440px]">
        <Link
          href="/explore/services"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-neutral-400 hover:text-accent-soft"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Services
        </Link>

        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[1.5fr_1fr]">
          {/* Left content */}
          <div className="space-y-8">
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <Badge variant="brand">{service.category?.name ?? "Service"}</Badge>
                <RatingStars
                  rating={service.rating || 5}
                  count={service.reviewCount}
                />
              </div>
              <h1 className="font-display text-3xl font-bold text-white sm:text-5xl">
                {service.title}
              </h1>
              <p className="mt-3 text-base text-neutral-300">
                {service.shortDescription}
              </p>
            </div>

            <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-surface">
              <img
                src={service.coverImage}
                alt={service.title}
                className="aspect-[16/9] w-full object-cover"
              />
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-panel p-6 sm:p-8">
              <h2 className="font-display text-2xl font-bold text-white">
                About this service
              </h2>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-neutral-300">
                {service.description}
              </p>

              {service.features?.length > 0 && (
                <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {service.features.map((f: string) => (
                    <div
                      key={f}
                      className="flex items-center gap-2.5 text-sm text-neutral-200"
                    >
                      <Check className="h-4 w-4 text-accent-soft" />
                      {f}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {service.freelancer && (
              <Link
                href={`/freelancers/${service.freelancer._id}`}
                className="flex items-center justify-between rounded-[2rem] border border-white/10 bg-panel p-6 transition-colors hover:border-accent-soft/40"
              >
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 overflow-hidden rounded-2xl bg-accent/20">
                    {service.freelancer.avatarUrl ? (
                      <img
                        src={service.freelancer.avatarUrl}
                        alt={service.freelancer.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center font-display text-xl font-bold text-accent-soft">
                        {service.freelancer.name[0]}
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-white">
                      {service.freelancer.name}
                    </h3>
                    <p className="text-xs text-neutral-400">
                      {service.freelancer.headline ?? "Verified CtrlPass Talent"}
                    </p>
                  </div>
                </div>
                <span className="rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-accent-soft">
                  View Profile
                </span>
              </Link>
            )}

            {service.reviews?.length > 0 && (
              <div className="rounded-[2rem] border border-white/10 bg-panel p-6 sm:p-8">
                <h2 className="font-display text-2xl font-bold text-white">
                  Client Reviews ({service.reviews.length})
                </h2>
                <div className="mt-6 space-y-5">
                  {service.reviews.map((r: any) => (
                    <div
                      key={r._id}
                      className="border-b border-white/10 pb-5 last:border-0 last:pb-0"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-white">
                          {r.authorName}
                        </span>
                        <RatingStars rating={r.rating} />
                      </div>
                      <p className="mt-2 text-sm text-neutral-300">{r.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sticky package checkout card */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="overflow-hidden rounded-[2rem] border border-white/15 bg-panel shadow-ctrl-card">
              <div className="grid grid-cols-3 border-b border-white/10 bg-surface">
                {packages.slice(0, 3).map((p: any, idx: number) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => setSelectedPkg(idx)}
                    className={cn(
                      "px-3 py-4 text-xs font-bold uppercase tracking-wider transition-colors",
                      selectedPkg === idx
                        ? "border-b-2 border-accent bg-accent/15 text-accent-soft"
                        : "text-neutral-400 hover:text-white",
                    )}
                  >
                    {p.name}
                  </button>
                ))}
              </div>

              <div className="p-6 sm:p-7">
                <div className="flex items-baseline justify-between">
                  <span className="font-display text-lg font-bold text-white">
                    {pkg.name} Package
                  </span>
                  <span className="font-display text-3xl font-bold text-white">
                    {formatCurrency(pkg.price)}
                  </span>
                </div>
                <p className="mt-3 text-sm text-neutral-400">{pkg.description}</p>

                <div className="mt-5 flex items-center gap-5 text-xs text-neutral-300">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-accent-soft" />
                    {pkg.deliveryDays} days delivery
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <RefreshCw className="h-4 w-4 text-accent-soft" />
                    {pkg.revisions >= 99 ? "Unlimited" : pkg.revisions} revisions
                  </span>
                </div>

                <ul className="mt-5 space-y-2 border-t border-white/10 pt-5">
                  {(pkg.features ?? []).map((feat: string) => (
                    <li
                      key={feat}
                      className="flex items-center gap-2 text-sm text-neutral-200"
                    >
                      <Check className="h-4 w-4 shrink-0 text-accent-soft" />
                      {feat}
                    </li>
                  ))}
                </ul>

                <Button
                  size="lg"
                  className="mt-7 w-full"
                  onClick={() => setOrderOpen(true)}
                >
                  Continue — {formatCurrency(pkg.price)}
                </Button>
                <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-neutral-400">
                  <ShieldCheck className="h-4 w-4 text-accent-soft" />
                  CtrlPass Escrow Protection Included
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={orderOpen}
        onClose={() => setOrderOpen(false)}
        title={`Order ${pkg.name} — ${formatCurrency(pkg.price)}`}
        description="Share your project requirements to kick off this escrow order."
      >
        <textarea
          rows={5}
          value={requirements}
          onChange={(e) => setRequirements(e.target.value)}
          placeholder="Describe your goals, brand links, deadlines, and any must-have deliverables…"
          className="w-full rounded-xl border border-white/15 bg-surface px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:border-accent-soft focus:outline-none"
        />
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={() => setOrderOpen(false)}>
            Cancel
          </Button>
          <Button loading={loading} onClick={handleOrder}>
            Place Escrow Order
          </Button>
        </div>
      </Modal>
    </div>
  );
}
