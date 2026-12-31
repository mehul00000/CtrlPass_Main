"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Briefcase, Clock, ShieldCheck } from "lucide-react";
import { api } from "@convex/_generated/api";
import { useSafeMutation, useSafeQuery } from "@/lib/backend";
import { formatCurrency, timeAgo } from "@/lib/config";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";

export default function ProjectDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const toast = useToast();
  const project = useSafeQuery<any>(api.projects.getBySlug, {
    slug: params?.slug ?? "",
  });
  const submitProposal = useSafeMutation(api.proposals.submit);

  const [open, setOpen] = useState(false);
  const [bidAmount, setBidAmount] = useState("");
  const [deliveryDays, setDeliveryDays] = useState("14");
  const [coverLetter, setCoverLetter] = useState("");
  const [loading, setLoading] = useState(false);

  if (!project) {
    return (
      <div className="min-h-screen bg-ink px-6 pb-24 pt-28 lg:px-10">
        <div className="mx-auto max-w-3xl">
          <EmptyState
            title="Project not found"
            description="Connect Convex or browse open projects in the marketplace."
            action={
              <Link
                href="/explore/projects"
                className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white"
              >
                Explore Projects
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const handleSubmit = async () => {
    const bid = Number(bidAmount) || project.budgetMin;
    if (!coverLetter.trim() || coverLetter.trim().length < 20) {
      toast.error("Write a stronger cover letter", "Include at least 20 characters.");
      return;
    }
    setLoading(true);
    try {
      await submitProposal({
        projectId: project._id,
        bidAmount: bid,
        deliveryDays: Number(deliveryDays) || 14,
        coverLetter: coverLetter.trim(),
      });
      toast.success("Proposal submitted!", "The client has been notified.");
      setOpen(false);
      router.push("/freelancer/proposals");
    } catch (err: any) {
      toast.error("Could not submit proposal", err?.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ink px-6 pb-24 pt-28 lg:px-10">
      <div className="mx-auto max-w-[1440px]">
        <Link
          href="/explore/projects"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-neutral-400 hover:text-accent-soft"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Projects
        </Link>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1.6fr_1fr]">
          <div className="rounded-[2rem] border border-white/10 bg-panel p-6 sm:p-10">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <StatusBadge status={project.status} />
              <Badge variant="brand">{project.category?.name ?? "Project"}</Badge>
              <Badge variant="peach">{project.budgetType}</Badge>
              <span className="inline-flex items-center gap-1 text-xs text-neutral-400">
                <Clock className="h-3.5 w-3.5" /> Posted {timeAgo(project.createdAt)}
              </span>
            </div>

            <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">
              {project.title}
            </h1>
            <p className="mt-6 whitespace-pre-wrap text-sm leading-relaxed text-neutral-300">
              {project.description}
            </p>

            <div className="mt-8 border-t border-white/10 pt-6">
              <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-accent-soft">
                Required Skills
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {(project.skills ?? []).map((sk: string) => (
                  <span
                    key={sk}
                    className="rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs text-neutral-200"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-[2rem] border border-white/15 bg-panel p-6 shadow-ctrl-card sm:p-8">
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-500">
                Client Budget
              </div>
              <div className="mt-2 font-display text-3xl font-bold text-white">
                {formatCurrency(project.budgetMin)} – {formatCurrency(project.budgetMax)}
                {project.budgetType === "hourly" ? "/hr" : ""}
              </div>
              <div className="mt-5 space-y-3 border-t border-white/10 pt-5 text-sm text-neutral-300">
                <div className="flex justify-between">
                  <span className="text-neutral-400">Timeline</span>
                  <span className="font-medium text-white">{project.timeline}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Experience</span>
                  <span className="capitalize text-white">
                    {project.experienceLevel ?? "intermediate"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">Proposals</span>
                  <span className="inline-flex items-center gap-1.5 text-white">
                    <Briefcase className="h-3.5 w-3.5 text-accent-soft" />
                    {project.proposalCount}
                  </span>
                </div>
              </div>

              {project.status === "open" && (
                <Button
                  size="lg"
                  className="mt-7 w-full"
                  onClick={() => {
                    setBidAmount(String(project.budgetMin));
                    setOpen(true);
                  }}
                >
                  Submit Proposal
                </Button>
              )}
              <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-neutral-400">
                <ShieldCheck className="h-4 w-4 text-accent-soft" />
                Escrow-protected milestones
              </p>
            </div>

            {project.client && (
              <div className="rounded-[2rem] border border-white/10 bg-panel p-6">
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent-soft">
                  About the Client
                </div>
                <div className="mt-3 font-display text-lg font-bold text-white">
                  {project.client.name}
                </div>
                {project.client.company && (
                  <p className="text-xs text-neutral-400">
                    {project.client.company}
                  </p>
                )}
                <p className="mt-3 text-xs text-neutral-400">
                  Total spent: {formatCurrency(project.client.totalSpent ?? 0)}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Submit Proposal"
        description={`Send your bid and pitch for "${project.title}".`}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400">
                Your Bid (₹)
              </label>
              <input
                type="number"
                min={10}
                value={bidAmount}
                onChange={(e) => setBidAmount(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-surface px-4 py-3 text-sm text-white focus:border-accent-soft focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400">
                Delivery (Days)
              </label>
              <input
                type="number"
                min={1}
                value={deliveryDays}
                onChange={(e) => setDeliveryDays(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-surface px-4 py-3 text-sm text-white focus:border-accent-soft focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400">
              Cover Letter
            </label>
            <textarea
              rows={5}
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              placeholder="Explain why you're the right fit, relevant work, and your delivery plan…"
              className="w-full rounded-xl border border-white/15 bg-surface px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:border-accent-soft focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button loading={loading} onClick={handleSubmit}>
              Send Proposal
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
