"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Bookmark,
  Briefcase,
  CreditCard,
  FileText,
  FolderKanban,
  LayoutDashboard,
  MessageSquare,
  PlusCircle,
  Search,
  Send,
  Settings,
  Star,
} from "lucide-react";
import { api } from "@convex/_generated/api";
import DashboardShell, {
  type SidebarNavItem,
} from "@/components/dashboard/DashboardShell";
import { StatCard } from "@/components/dashboard/StatCard";
import MessagesWorkspace from "@/components/dashboard/MessagesWorkspace";
import SettingsPanel from "@/components/dashboard/SettingsPanel";
import { StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { RatingStars } from "@/components/ui/RatingStars";
import { useToast } from "@/components/ui/Toast";
import { useSafeMutation, useSafeQuery } from "@/lib/backend";
import { formatCurrency, formatDate } from "@/lib/config";

const NAV: SidebarNavItem[] = [
  { label: "Overview", href: "/client", icon: LayoutDashboard },
  { label: "Post Project", href: "/client/projects/new", icon: PlusCircle },
  { label: "My Projects", href: "/client/projects", icon: FolderKanban },
  { label: "Proposals", href: "/client/proposals", icon: Send },
  { label: "Active Contracts", href: "/client/contracts", icon: Briefcase },
  { label: "Orders", href: "/client/orders", icon: FileText },
  { label: "Saved Freelancers", href: "/client/saved", icon: Bookmark },
  { label: "Find Talent", href: "/explore/freelancers", icon: Search },
  { label: "Messages", href: "/client/messages", icon: MessageSquare },
  { label: "Payments", href: "/client/payments", icon: CreditCard },
  { label: "Reviews", href: "/client/reviews", icon: Star },
  { label: "Settings", href: "/client/settings", icon: Settings },
];

export default function ClientDashboardPage() {
  const params = useParams<{ section?: string[] }>();
  const section = (params?.section ?? []).join("/") || "overview";

  const titles: Record<string, [string, string]> = {
    overview: ["Client Overview", "Manage projects, proposals, and active talent."],
    "projects/new": ["Post a Project", "Create a scoped brief and receive proposals."],
    projects: ["My Projects", "Track open, in-progress, and completed briefs."],
    proposals: ["Incoming Proposals", "Shortlist, reject, or hire freelancers in one click."],
    contracts: ["Active Contracts", "Approve milestones and release escrow securely."],
    orders: ["Service Orders", "Review delivered service packages and approve."],
    saved: ["Saved Freelancers", "Your curated shortlist of verified talent."],
    messages: ["Messages", "Real-time chat with freelancers & attachments."],
    payments: ["Payments Ledger", "All escrow payments, fees, and history."],
    reviews: ["Reviews", "Feedback given and received across contracts."],
    settings: ["Settings", "Manage company profile and preferences."],
  };

  const [title, subtitle] = titles[section] ?? titles.overview;

  return (
    <DashboardShell
      workspace="client"
      title={title}
      subtitle={subtitle}
      navItems={NAV}
    >
      {section === "overview" && <ClientOverview />}
      {section === "projects/new" && <PostProjectView />}
      {section === "projects" && <MyProjectsView />}
      {section === "proposals" && <IncomingProposalsView />}
      {section === "contracts" && <ClientContractsView />}
      {section === "orders" && <ClientOrdersView />}
      {section === "saved" && <SavedFreelancersView />}
      {section === "messages" && <MessagesWorkspace />}
      {section === "payments" && <PaymentsView />}
      {section === "reviews" && <ClientReviewsView />}
      {section === "settings" && <SettingsPanel />}
    </DashboardShell>
  );
}

function ClientOverview() {
  const me = useSafeQuery<any>(api.users.me, {});
  const projects = useSafeQuery<any[]>(api.projects.listMine, {}) ?? [];
  const proposals = useSafeQuery<any[]>(api.proposals.listForClient, {}) ?? [];
  const contracts = useSafeQuery<any[]>(api.contracts.listMine, { role: "client" }) ?? [];
  const orders = useSafeQuery<any[]>(api.orders.listMine, { role: "client" }) ?? [];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Spent"
          value={formatCurrency(me?.totalSpent ?? 0)}
          icon={CreditCard}
          accent
        />
        <StatCard
          label="Open Projects"
          value={projects.filter((p) => p.status === "open").length}
          hint={`${projects.length} total posted`}
          icon={FolderKanban}
        />
        <StatCard
          label="Pending Proposals"
          value={proposals.filter((p) => p.status === "pending").length}
          icon={Send}
        />
        <StatCard
          label="Active Contracts"
          value={contracts.filter((c) => c.status === "active").length + orders.filter((o) => o.status === "in_progress").length}
          icon={Briefcase}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          href="/client/projects/new"
          className="rounded-2xl border border-accent/40 bg-accent/15 p-5 text-sm font-semibold text-white hover:bg-accent"
        >
          + Post New Project
        </Link>
        <Link
          href="/explore/services"
          className="rounded-2xl border border-white/10 bg-panel p-5 text-sm font-semibold text-white hover:border-accent-soft"
        >
          Explore Services →
        </Link>
        <Link
          href="/client/proposals"
          className="rounded-2xl border border-white/10 bg-panel p-5 text-sm font-semibold text-white hover:border-accent-soft"
        >
          Review Proposals
        </Link>
        <Link
          href="/client/messages"
          className="rounded-2xl border border-white/10 bg-panel p-5 text-sm font-semibold text-white hover:border-accent-soft"
        >
          Message Talent
        </Link>
      </div>
    </div>
  );
}

function PostProjectView() {
  const router = useRouter();
  const toast = useToast();
  const categories = useSafeQuery<any[]>(api.categories.list, {}) ?? [];
  const createProject = useSafeMutation(api.projects.create);

  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [budgetType, setBudgetType] = useState<"fixed" | "hourly">("fixed");
  const [budgetMin, setBudgetMin] = useState("1500");
  const [budgetMax, setBudgetMax] = useState("4000");
  const [timeline, setTimeline] = useState("3–4 weeks");
  const [experienceLevel, setExperienceLevel] = useState<"entry" | "intermediate" | "expert">("intermediate");
  const [skills, setSkills] = useState("Next.js, TypeScript, Convex");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cat = categoryId || categories[0]?._id;
    if (!cat) {
      toast.error("No category found", "Connect and seed Convex categories first.");
      return;
    }
    setLoading(true);
    try {
      await createProject({
        categoryId: cat,
        title,
        description,
        skills: skills.split(",").map((s) => s.trim()).filter(Boolean),
        budgetMin: Number(budgetMin) || 500,
        budgetMax: Number(budgetMax) || 1500,
        budgetType,
        timeline,
        experienceLevel,
      });
      toast.success("Project posted!", "Freelancers can now submit proposals.");
      router.push("/client/projects");
    } catch (err: any) {
      toast.error("Could not post project", err?.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-3xl space-y-5 rounded-[2rem] border border-white/10 bg-panel p-6 sm:p-8"
    >
      <div>
        <label className={lblCls}>Project Title</label>
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Redesign our SaaS marketing site & dashboard"
          className={inputCls}
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={lblCls}>Category</label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className={inputCls}
          >
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={lblCls}>Budget Type</label>
          <select
            value={budgetType}
            onChange={(e) => setBudgetType(e.target.value as any)}
            className={inputCls}
          >
            <option value="fixed">Fixed Price</option>
            <option value="hourly">Hourly Rate</option>
          </select>
        </div>
        <div>
          <label className={lblCls}>Min Budget (₹)</label>
          <input
            type="number"
            value={budgetMin}
            onChange={(e) => setBudgetMin(e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label className={lblCls}>Max Budget (₹)</label>
          <input
            type="number"
            value={budgetMax}
            onChange={(e) => setBudgetMax(e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label className={lblCls}>Timeline</label>
          <input
            value={timeline}
            onChange={(e) => setTimeline(e.target.value)}
            placeholder="e.g. 4 weeks"
            className={inputCls}
          />
        </div>
        <div>
          <label className={lblCls}>Experience Level</label>
          <select
            value={experienceLevel}
            onChange={(e) => setExperienceLevel(e.target.value as any)}
            className={inputCls}
          >
            <option value="entry">Entry</option>
            <option value="intermediate">Intermediate</option>
            <option value="expert">Expert</option>
          </select>
        </div>
      </div>
      <div>
        <label className={lblCls}>Skills (comma separated)</label>
        <input value={skills} onChange={(e) => setSkills(e.target.value)} className={inputCls} />
      </div>
      <div>
        <label className={lblCls}>Project Description &amp; Deliverables</label>
        <textarea
          required
          rows={6}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Outline scope, goals, design references, and key deliverables…"
          className={inputCls}
        />
      </div>
      <Button type="submit" size="lg" loading={loading}>
        Publish Project Brief
      </Button>
    </form>
  );
}

function MyProjectsView() {
  const projects = useSafeQuery<any[]>(api.projects.listMine, {});
  if (!projects?.length) {
    return (
      <EmptyState
        icon={FolderKanban}
        title="No projects posted yet"
        description="Post your first project brief to receive proposals from vetted freelancers."
        action={
          <Link
            href="/client/projects/new"
            className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white"
          >
            Post a Project
          </Link>
        }
      />
    );
  }
  return (
    <div className="space-y-4">
      {projects.map((p) => (
        <div
          key={p._id}
          className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-panel p-6 sm:flex-row sm:items-center"
        >
          <div>
            <div className="mb-2 flex items-center gap-2">
              <StatusBadge status={p.status} />
              <span className="text-xs text-neutral-400">{p.categoryName}</span>
            </div>
            <h3 className="font-display text-xl font-bold text-white">
              {p.title}
            </h3>
            <p className="mt-1 text-xs text-neutral-400">
              {p.proposalCount} proposals · Posted {formatDate(p.createdAt)}
            </p>
          </div>
          <div className="text-right">
            <div className="font-display text-xl font-bold text-white">
              {formatCurrency(p.budgetMin)} – {formatCurrency(p.budgetMax)}
            </div>
            <Link
              href="/client/proposals"
              className="mt-2 inline-block text-xs font-semibold text-accent-soft hover:underline"
            >
              Review Proposals →
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}

function IncomingProposalsView() {
  const toast = useToast();
  const proposals = useSafeQuery<any[]>(api.proposals.listForClient, {});
  const acceptAndHire = useSafeMutation(api.proposals.acceptAndHire);
  const updateStatus = useSafeMutation(api.proposals.updateStatus);

  if (!proposals?.length) {
    return (
      <EmptyState
        icon={Send}
        title="No proposals received yet"
        description="Once freelancers bid on your open projects, you can shortlist or hire them here."
      />
    );
  }

  return (
    <div className="space-y-4">
      {proposals.map((p) => (
        <div
          key={p._id}
          className="rounded-2xl border border-white/10 bg-panel p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <StatusBadge status={p.status} />
                <span className="text-xs text-accent-soft">{p.projectTitle}</span>
              </div>
              <h3 className="font-display text-lg font-bold text-white">
                {p.freelancer?.name ?? "Freelancer"}
              </h3>
              <p className="text-xs text-neutral-400">
                {p.freelancer?.headline}
              </p>
            </div>
            <div className="text-right">
              <div className="font-display text-2xl font-bold text-white">
                {formatCurrency(p.bidAmount)}
              </div>
              <div className="text-xs text-neutral-400">
                {p.deliveryDays} days delivery
              </div>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-neutral-300">
            {p.coverLetter}
          </p>
          {(p.status === "pending" || p.status === "shortlisted") && (
            <div className="mt-5 flex flex-wrap gap-2 border-t border-white/10 pt-4">
              <Button
                size="sm"
                onClick={async () => {
                  try {
                    await acceptAndHire({ id: p._id });
                    toast.success("Freelancer hired!", "Contract & escrow created.");
                  } catch (e: any) {
                    toast.error("Error", e?.message);
                  }
                }}
              >
                Accept &amp; Hire
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={async () => {
                  try {
                    await updateStatus({ id: p._id, status: "shortlisted" });
                    toast.info("Shortlisted");
                  } catch (e: any) {
                    toast.error("Error", e?.message);
                  }
                }}
              >
                Shortlist
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={async () => {
                  try {
                    await updateStatus({ id: p._id, status: "rejected" });
                    toast.info("Proposal rejected");
                  } catch (e: any) {
                    toast.error("Error", e?.message);
                  }
                }}
              >
                Reject
              </Button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function ClientContractsView() {
  const toast = useToast();
  const contracts = useSafeQuery<any[]>(api.contracts.listMine, { role: "client" });
  const approve = useSafeMutation(api.contracts.approveMilestone);
  const revision = useSafeMutation(api.contracts.requestRevision);

  if (!contracts?.length) {
    return (
      <EmptyState
        icon={Briefcase}
        title="No active contracts"
        description="Accept a proposal to automatically create a contract and escrow milestones."
      />
    );
  }

  return (
    <div className="space-y-6">
      {contracts.map((c) => (
        <div
          key={c._id}
          className="rounded-[2rem] border border-white/10 bg-panel p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <StatusBadge status={c.status} />
              <h3 className="mt-2 font-display text-xl font-bold text-white">
                {c.title}
              </h3>
              <p className="text-xs text-neutral-400">
                Freelancer: {c.freelancerName}
              </p>
            </div>
            <div className="font-display text-2xl font-bold text-white">
              {formatCurrency(c.amount)}
            </div>
          </div>
          {c.milestones?.length > 0 && (
            <div className="mt-5 space-y-3 border-t border-white/10 pt-5">
              {c.milestones.map((m: any) => (
                <div
                  key={m._id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-surface p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-white">
                        {m.title}
                      </span>
                      <StatusBadge status={m.status} />
                    </div>
                    <p className="mt-1 text-xs text-neutral-400">
                      {formatCurrency(m.amount)}
                    </p>
                    {m.submissionNote && (
                      <p className="mt-1.5 text-xs text-accent-soft">
                        Note: {m.submissionNote}
                      </p>
                    )}
                  </div>
                  {m.status === "submitted" && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={async () => {
                          try {
                            await approve({ milestoneId: m._id });
                            toast.success("Milestone approved & released!");
                          } catch (e: any) {
                            toast.error("Error", e?.message);
                          }
                        }}
                      >
                        Approve &amp; Release
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={async () => {
                          try {
                            await revision({
                              milestoneId: m._id,
                              note: "Please review feedback in chat.",
                            });
                            toast.info("Revision requested");
                          } catch (e: any) {
                            toast.error("Error", e?.message);
                          }
                        }}
                      >
                        Revision
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function ClientOrdersView() {
  const toast = useToast();
  const orders = useSafeQuery<any[]>(api.orders.listMine, { role: "client" });
  const accept = useSafeMutation(api.orders.acceptDelivery);
  const revision = useSafeMutation(api.orders.requestRevision);

  if (!orders?.length) {
    return (
      <EmptyState
        icon={FileText}
        title="No service orders yet"
        description="Order a productized service from the marketplace to get started."
      />
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((o) => (
        <div
          key={o._id}
          className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-panel p-6 sm:flex-row sm:items-center"
        >
          <div>
            <div className="mb-2 flex items-center gap-2">
              <StatusBadge status={o.status} />
              <span className="text-xs text-neutral-400">{o.packageName}</span>
            </div>
            <h3 className="font-display text-lg font-bold text-white">
              {o.title}
            </h3>
            <p className="text-xs text-neutral-400">
              Freelancer: {o.freelancerName}
            </p>
            {o.deliveryNote && (
              <p className="mt-2 text-xs text-accent-soft">
                Delivery: {o.deliveryNote}
              </p>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="mr-2 font-display text-xl font-bold text-white">
              {formatCurrency(o.amount)}
            </span>
            {o.status === "delivered" && (
              <>
                <Button
                  size="sm"
                  onClick={async () => {
                    try {
                      await accept({ id: o._id });
                      toast.success("Order accepted & completed!");
                    } catch (e: any) {
                      toast.error("Error", e?.message);
                    }
                  }}
                >
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    try {
                      await revision({ id: o._id, note: "See chat for edits." });
                      toast.info("Revision requested");
                    } catch (e: any) {
                      toast.error("Error", e?.message);
                    }
                  }}
                >
                  Revision
                </Button>
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function SavedFreelancersView() {
  const saved = useSafeQuery<any[]>(api.users.listSavedFreelancers, {});
  if (!saved?.length) {
    return (
      <EmptyState
        icon={Bookmark}
        title="No saved freelancers"
        description="Click Save on any freelancer profile to build your shortlist."
      />
    );
  }
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
      {saved.map((f) => (
        <Link
          key={f._id}
          href={`/freelancers/${f._id}`}
          className="rounded-2xl border border-white/10 bg-panel p-5 hover:border-accent-soft/40"
        >
          <div className="font-display text-lg font-bold text-white">{f.name}</div>
          <p className="text-xs text-neutral-400">{f.headline}</p>
          <div className="mt-4 flex items-center justify-between text-xs">
            <RatingStars rating={f.rating || 5} />
            <span className="font-bold text-white">
              {f.hourlyRate ? `₹${f.hourlyRate}/hr` : "Custom"}
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}

function PaymentsView() {
  const txns = useSafeQuery<any[]>(api.transactions.listMine, {}) ?? [];
  if (!txns.length) {
    return (
      <EmptyState
        icon={CreditCard}
        title="No payments yet"
        description="Funded escrow milestones and service orders appear here."
      />
    );
  }
  return (
    <div className="overflow-x-auto rounded-[2rem] border border-white/10 bg-panel">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-white/10 bg-surface font-mono text-[10px] uppercase tracking-wider text-neutral-400">
          <tr>
            <th className="px-6 py-3">Date</th>
            <th className="px-6 py-3">Description</th>
            <th className="px-6 py-3">Amount</th>
            <th className="px-6 py-3">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {txns.map((t) => (
            <tr key={t._id}>
              <td className="px-6 py-3 text-neutral-400">{formatDate(t.createdAt)}</td>
              <td className="px-6 py-3 text-neutral-200">{t.description}</td>
              <td className="px-6 py-3 font-bold text-white">{formatCurrency(t.amount)}</td>
              <td className="px-6 py-3"><StatusBadge status={t.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ClientReviewsView() {
  const data = useSafeQuery<any>(api.reviews.listMine, {});
  const list = [...(data?.written ?? []), ...(data?.received ?? [])];
  if (!list.length) {
    return (
      <EmptyState
        icon={Star}
        title="No reviews yet"
        description="Reviews submitted after completing contracts appear here."
      />
    );
  }
  return (
    <div className="space-y-4">
      {list.map((r: any) => (
        <div key={r._id} className="rounded-2xl border border-white/10 bg-panel p-6">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-white">
              {r.authorName} → {r.targetName}
            </span>
            <RatingStars rating={r.rating} />
          </div>
          <p className="mt-2 text-sm text-neutral-300">{r.comment}</p>
        </div>
      ))}
    </div>
  );
}

const inputCls =
  "w-full rounded-xl border border-white/10 bg-surface px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:border-accent-soft focus:outline-none";
const lblCls =
  "mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400";
