"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Bookmark,
  MapPin,
  MessageSquare,
} from "lucide-react";
import { api } from "@convex/_generated/api";
import { useSafeMutation, useSafeQuery } from "@/lib/backend";
import { formatCurrency } from "@/lib/config";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { RatingStars } from "@/components/ui/RatingStars";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";

export default function FreelancerProfilePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const profile = useSafeQuery<any>(api.users.getPublicProfile, {
    userId: params?.id,
  });
  const toggleSave = useSafeMutation(api.users.toggleSavedFreelancer);
  const startChat = useSafeMutation(api.messages.getOrCreateConversation);

  if (!profile) {
    return (
      <div className="min-h-screen bg-ink px-6 pb-24 pt-28 lg:px-10">
        <div className="mx-auto max-w-4xl">
          <EmptyState
            title="Profile unavailable"
            description="Connect Convex or browse active freelancers from the directory."
            action={
              <Link
                href="/explore/freelancers"
                className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white"
              >
                Explore Freelancers
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const handleSave = async () => {
    try {
      const res = await toggleSave({ freelancerId: profile._id });
      toast.success(res.saved ? "Saved to shortlist" : "Removed from shortlist");
    } catch (err: any) {
      toast.error("Sign in required", err?.message);
    }
  };

  const handleMessage = async () => {
    try {
      await startChat({
        participantId: profile._id,
        title: `Chat with ${profile.name}`,
      });
      router.push("/client/messages");
    } catch (err: any) {
      toast.error("Could not start chat", err?.message);
    }
  };

  return (
    <div className="min-h-screen bg-ink px-6 pb-24 pt-28 lg:px-10">
      <div className="mx-auto max-w-[1440px]">
        <Link
          href="/explore/freelancers"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-neutral-400 hover:text-accent-soft"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Talent
        </Link>

        {/* Hero Profile Card */}
        <div className="mt-8 rounded-[2rem] border border-white/10 bg-panel p-6 shadow-ctrl-card sm:p-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-3xl border border-white/15 bg-accent/20">
                {profile.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt={profile.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center font-display text-3xl font-bold text-accent-soft">
                    {profile.name[0]}
                  </span>
                )}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-display text-3xl font-bold text-white">
                    {profile.name}
                  </h1>
                  {profile.verified && (
                    <Badge variant="peach">
                      <BadgeCheck className="h-3.5 w-3.5" /> Verified
                    </Badge>
                  )}
                  <StatusBadge status={profile.availability ?? "available"} />
                </div>
                <p className="mt-1 text-base text-neutral-300">
                  {profile.headline ?? "Independent Specialist"}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-neutral-400">
                  <RatingStars
                    rating={profile.rating || 5}
                    count={profile.reviewCount}
                  />
                  {profile.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {profile.location}
                    </span>
                  )}
                  <span>{profile.completedProjects} completed projects</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="mr-2 text-left lg:text-right">
                <div className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                  Hourly Rate
                </div>
                <div className="font-display text-2xl font-bold text-white">
                  {profile.hourlyRate ? `₹${profile.hourlyRate}/hr` : "Custom"}
                </div>
              </div>
              <Button variant="outline" onClick={handleSave}>
                <Bookmark className="h-4 w-4" /> Save
              </Button>
              <Button onClick={handleMessage}>
                <MessageSquare className="h-4 w-4" /> Message
              </Button>
            </div>
          </div>

          <p className="mt-8 max-w-3xl text-sm leading-relaxed text-neutral-300">
            {profile.bio ?? "Experienced freelancer on CtrlPass."}
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {(profile.skills ?? []).map((sk: string) => (
              <span
                key={sk}
                className="rounded-full border border-white/10 bg-white/5 px-3.5 py-1 text-xs text-neutral-200"
              >
                {sk}
              </span>
            ))}
          </div>
        </div>

        {/* Portfolio & Services */}
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="rounded-[2rem] border border-white/10 bg-panel p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-white">
              Portfolio
            </h2>
            {profile.portfolio?.length ? (
              <div className="mt-6 grid grid-cols-1 gap-5">
                {profile.portfolio.map((item: any) => (
                  <div
                    key={item.id}
                    className="overflow-hidden rounded-2xl border border-white/10 bg-surface"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="aspect-[16/9] w-full object-cover"
                    />
                    <div className="p-4">
                      <h3 className="font-display text-lg font-bold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm text-neutral-400">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-neutral-400">
                No portfolio items added yet.
              </p>
            )}
          </div>

          <div className="space-y-8">
            <div className="rounded-[2rem] border border-white/10 bg-panel p-6 sm:p-8">
              <h2 className="font-display text-2xl font-bold text-white">
                Services ({profile.services?.length ?? 0})
              </h2>
              <div className="mt-5 space-y-4">
                {(profile.services ?? []).map((svc: any) => (
                  <Link
                    key={svc._id}
                    href={`/services/${svc.slug}`}
                    className="block rounded-2xl border border-white/10 bg-surface p-4 hover:border-accent-soft/40"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="font-display text-base font-bold text-white">
                        {svc.title}
                      </h3>
                      <span className="font-display text-lg font-bold text-accent-soft">
                        {formatCurrency(svc.price)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-neutral-400">
                      {svc.shortDescription}
                    </p>
                  </Link>
                ))}
                {!profile.services?.length && (
                  <p className="text-sm text-neutral-400">
                    No active services listed yet.
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-[2rem] border border-white/10 bg-panel p-6 sm:p-8">
              <h2 className="font-display text-2xl font-bold text-white">
                Reviews ({profile.reviews?.length ?? 0})
              </h2>
              <div className="mt-5 space-y-4">
                {(profile.reviews ?? []).map((r: any) => (
                  <div
                    key={r._id}
                    className="border-b border-white/10 pb-4 last:border-0 last:pb-0"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-white">
                        {r.authorName}
                      </span>
                      <RatingStars rating={r.rating} />
                    </div>
                    <p className="mt-1.5 text-sm text-neutral-300">
                      {r.comment}
                    </p>
                  </div>
                ))}
                {!profile.reviews?.length && (
                  <p className="text-sm text-neutral-400">No reviews yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
