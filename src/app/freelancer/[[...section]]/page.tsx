"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  BarChart3,
  Briefcase,
  DollarSign,
  FileText,
  LayoutDashboard,
  MessageSquare,
  Package,
  PlusCircle,
  Send,
  Settings,
  Star,
  Trash2,
  User,
  Wallet,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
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
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { useSafeMutation, useSafeQuery } from "@/lib/backend";
import { formatCurrency, formatDate } from "@/lib/config";

const NAV: SidebarNavItem[] = [
  { label: "Overview", href: "/freelancer", icon: LayoutDashboard },
  { label: "Profile & Portfolio", href: "/freelancer/profile", icon: User },
  { label: "My Services", href: "/freelancer/services", icon: Package },
  { label: "Create Service", href: "/freelancer/services/new", icon: PlusCircle },
  { label: "My Proposals", href: "/freelancer/proposals", icon: Send },
  { label: "Active Projects", href: "/freelancer/projects", icon: Briefcase },
  { label: "Orders", href: "/freelancer/orders", icon: FileText },
  { label: "Messages", href: "/freelancer/messages", icon: MessageSquare },
  { label: "Earnings", href: "/freelancer/earnings", icon: DollarSign },
  { label: "Withdrawals", href: "/freelancer/withdrawals", icon: Wallet },
  { label: "Reviews", href: "/freelancer/reviews", icon: Star },
  { label: "Analytics", href: "/freelancer/analytics", icon: BarChart3 },
  { label: "Settings", href: "/freelancer/settings", icon: Settings },
];

export default function FreelancerDashboardPage() {
  const params = useParams<{ section?: string[] }>();
  const section = (params?.section ?? []).join("/") || "overview";

  const titles: Record<string, [string, string]> = {
    overview: ["Freelancer Overview", "Track active work, proposals, and earnings."],
    profile: ["Profile & Portfolio", "Showcase your expertise and past work."],
    services: ["My Services", "Manage your fixed-price productized offerings."],
    "services/new": ["Create Service", "Publish a new tiered service package."],
    proposals: ["My Proposals", "Monitor submitted bids and statuses."],
    projects: ["Active Projects", "Submit milestones and track contracts."],
    orders: ["Service Orders", "Deliver active client orders cleanly."],
    messages: ["Messages", "Real-time client conversations with file sharing."],
    earnings: ["Earnings Ledger", "Gross, fees, net income, and escrow balance."],
    withdrawals: ["Withdrawals", "Request payouts to Bank, UPI, PayPal, or Wise."],
    reviews: ["Reviews & Ratings", "See client feedback and reputation score."],
    analytics: ["Analytics", "Revenue trend and conversion insights."],
    settings: ["Account Settings", "Manage profile, rates, and availability."],
  };

  const [title, subtitle] = titles[section] ?? titles.overview;

  return (
    <DashboardShell
      workspace="freelancer"
      title={title}
      subtitle={subtitle}
      navItems={NAV}
    >
      {section === "overview" && <FreelancerOverview />}
      {section === "profile" && <SettingsPanel showPortfolio />}
      {section === "services" && <MyServicesView />}
      {section === "services/new" && <CreateServiceView />}
      {section === "proposals" && <MyProposalsView />}
      {section === "projects" && <ActiveContractsView />}
      {section === "orders" && <FreelancerOrdersView />}
      {section === "messages" && <MessagesWorkspace />}
      {section === "earnings" && <EarningsView />}
      {section === "withdrawals" && <WithdrawalsView />}
      {section === "reviews" && <ReviewsView />}
      {section === "analytics" && <AnalyticsView />}
      {section === "settings" && <SettingsPanel />}
    </DashboardShell>
  );
}

function FreelancerOverview() {
  const earnings = useSafeQuery<any>(api.transactions.earningsSummary, {});
  const services = useSafeQuery<any[]>(api.services.listMine, {}) ?? [];
  const proposals = useSafeQuery<any[]>(api.proposals.listMine, {}) ?? [];
  const orders = useSafeQuery<any[]>(api.orders.listMine, { role: "freelancer" }) ?? [];
  const contracts = useSafeQuery<any[]>(api.contracts.listMine, { role: "freelancer" }) ?? [];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Available Balance"
          value={formatCurrency(earnings?.availableBalance ?? 0)}
          hint={`${formatCurrency(earnings?.escrowPending ?? 0)} in active escrow`}
          icon={Wallet}
          accent
        />
        <StatCard
          label="Total Earnings"
          value={formatCurrency(earnings?.totalEarnings ?? 0)}
          hint={`${formatCurrency(earnings?.totalWithdrawn ?? 0)} withdrawn`}
          icon={DollarSign}
        />
        <StatCard
          label="Active Contracts"
          value={contracts.filter((c) => c.status === "active").length}
          hint={`${orders.filter((o) => o.status === "in_progress").length} active orders`}
          icon={Briefcase}
        />
        <StatCard
          label="Published Services"
          value={services.length}
          hint={`${proposals.filter((p) => p.status === "pending").length} open proposals`}
          icon={Package}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-[2rem] border border-white/10 bg-panel p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-white">
              Quick Actions
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Link
              href="/freelancer/services/new"
              className="rounded-2xl border border-accent/40 bg-accent/15 p-4 text-sm font-semibold text-white transition-colors hover:bg-accent"
            >
              + Create New Service
            </Link>
            <Link
              href="/explore/projects"
              className="rounded-2xl border border-white/10 bg-surface p-4 text-sm font-semibold text-white transition-colors hover:border-accent-soft"
            >
              Browse Open Projects →
            </Link>
            <Link
              href="/freelancer/withdrawals"
              className="rounded-2xl border border-white/10 bg-surface p-4 text-sm font-semibold text-white transition-colors hover:border-accent-soft"
            >
              Request Withdrawal
            </Link>
            <Link
              href="/freelancer/messages"
              className="rounded-2xl border border-white/10 bg-surface p-4 text-sm font-semibold text-white transition-colors hover:border-accent-soft"
            >
              Open Live Inbox
            </Link>
          </div>
        </div>

        <div className="rounded-[2rem] border border-white/10 bg-panel p-6">
          <h2 className="mb-4 font-display text-xl font-bold text-white">
            Recent Orders
          </h2>
          {orders.length === 0 ? (
            <p className="text-sm text-neutral-400">
              No active service orders yet.
            </p>
          ) : (
            <div className="space-y-3">
              {orders.slice(0, 4).map((o) => (
                <div
                  key={o._id}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-surface px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">{o.title}</p>
                    <p className="text-xs text-neutral-400">{o.clientName}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-white">
                      {formatCurrency(o.netAmount)}
                    </div>
                    <StatusBadge status={o.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MyServicesView() {
  const toast = useToast();
  const services = useSafeQuery<any[]>(api.services.listMine, {});
  const setStatus = useSafeMutation(api.services.setStatus);
  const removeSvc = useSafeMutation(api.services.remove);

  if (!services || services.length === 0) {
    return (
      <EmptyState
        icon={Package}
        title="No services published yet"
        description="Launch your first fixed-price service with Starter, Pro, and Enterprise tiers."
        action={
          <Link
            href="/freelancer/services/new"
            className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white"
          >
            Create Service
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
      {services.map((svc) => (
        <div
          key={svc._id}
          className="overflow-hidden rounded-2xl border border-white/10 bg-panel"
        >
          <img
            src={svc.coverImage}
            alt={svc.title}
            className="aspect-[16/9] w-full object-cover"
          />
          <div className="p-5">
            <div className="flex items-center justify-between">
              <StatusBadge status={svc.status} />
              <span className="font-display text-lg font-bold text-accent-soft">
                {formatCurrency(svc.price)}
              </span>
            </div>
            <h3 className="mt-3 font-display text-lg font-bold text-white">
              {svc.title}
            </h3>
            <p className="mt-1 text-xs text-neutral-400">
              {svc.orderCount} orders · {svc.deliveryDays}d delivery
            </p>
            <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await setStatus({
                      id: svc._id,
                      status: svc.status === "active" ? "paused" : "active",
                    });
                    toast.success("Service updated");
                  } catch (e: any) {
                    toast.error("Error", e?.message);
                  }
                }}
                className="flex-1 rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:border-accent-soft"
              >
                {svc.status === "active" ? "Pause" : "Activate"}
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await removeSvc({ id: svc._id });
                    toast.success("Service deleted");
                  } catch (e: any) {
                    toast.error("Error", e?.message);
                  }
                }}
                className="rounded-full border border-red-500/30 p-2 text-red-400 hover:bg-red-500/15"
                aria-label="Delete service"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function CreateServiceView() {
  const router = useRouter();
  const toast = useToast();
  const categories = useSafeQuery<any[]>(api.categories.list, {}) ?? [];
  const createSvc = useSafeMutation(api.services.create);

  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("1200");
  const [deliveryDays, setDeliveryDays] = useState("7");
  const [revisions, setRevisions] = useState("3");
  const [coverImage, setCoverImage] = useState(
    "https://images.unsplash.com/photo-1600607686527-6fb886090705?q=80&w=1200&auto=format&fit=crop",
  );
  const [tags, setTags] = useState("Next.js, TypeScript, Design");
  const [features, setFeatures] = useState(
    "Custom UI design\nProduction TypeScript build\nResponsive mobile layouts\nSource files included",
  );
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cat = categoryId || categories[0]?._id;
    if (!cat) {
      toast.error("No category available", "Connect & seed Convex categories first.");
      return;
    }
    setLoading(true);
    try {
      await createSvc({
        categoryId: cat,
        title,
        shortDescription,
        description,
        price: Number(price) || 100,
        deliveryDays: Number(deliveryDays) || 7,
        revisions: Number(revisions) || 2,
        coverImage,
        tags: tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        features: features
          .split("\n")
          .map((f) => f.trim())
          .filter(Boolean),
      });
      toast.success("Service published!", "It is now live in the CtrlPass marketplace.");
      router.push("/freelancer/services");
    } catch (err: any) {
      toast.error("Could not publish service", err?.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-3xl space-y-5 rounded-[2rem] border border-white/10 bg-panel p-6 sm:p-8"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className={lblCls}>Service Title</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Custom Next.js SaaS Application with Auth & Billing"
            className={inputCls}
          />
        </div>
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
          <label className={lblCls}>Cover Image URL</label>
          <input
            required
            value={coverImage}
            onChange={(e) => setCoverImage(e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label className={lblCls}>Starting Price (₹)</label>
          <input
            type="number"
            min={5}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className={inputCls}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={lblCls}>Delivery (Days)</label>
            <input
              type="number"
              min={1}
              value={deliveryDays}
              onChange={(e) => setDeliveryDays(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={lblCls}>Revisions</label>
            <input
              type="number"
              min={0}
              value={revisions}
              onChange={(e) => setRevisions(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>
      </div>
      <div>
        <label className={lblCls}>Short Summary</label>
        <input
          required
          value={shortDescription}
          onChange={(e) => setShortDescription(e.target.value)}
          placeholder="Concise 1-line pitch for marketplace cards"
          className={inputCls}
        />
      </div>
      <div>
        <label className={lblCls}>Full Description</label>
        <textarea
          required
          rows={5}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Detail your process, deliverables, and what clients receive…"
          className={inputCls}
        />
      </div>
      <div>
        <label className={lblCls}>Included Features (one per line)</label>
        <textarea
          rows={4}
          value={features}
          onChange={(e) => setFeatures(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        <label className={lblCls}>Tags (comma separated)</label>
        <input value={tags} onChange={(e) => setTags(e.target.value)} className={inputCls} />
      </div>
      <Button type="submit" size="lg" loading={loading}>
        Publish Service (Starter / Pro / Enterprise Tiers)
      </Button>
    </form>
  );
}

function MyProposalsView() {
  const toast = useToast();
  const proposals = useSafeQuery<any[]>(api.proposals.listMine, {});
  const updateStatus = useSafeMutation(api.proposals.updateStatus);

  if (!proposals?.length) {
    return (
      <EmptyState
        icon={Send}
        title="No proposals submitted yet"
        description="Browse open client projects and pitch tailored milestone plans."
        action={
          <Link
            href="/explore/projects"
            className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white"
          >
            Find Projects
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {proposals.map((p) => (
        <div
          key={p._id}
          className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-panel p-6 sm:flex-row sm:items-center"
        >
          <div>
            <div className="mb-2 flex items-center gap-2">
              <StatusBadge status={p.status} />
              <span className="text-xs text-neutral-400">
                {formatDate(p.createdAt)}
              </span>
            </div>
            <h3 className="font-display text-lg font-bold text-white">
              {p.projectTitle}
            </h3>
            <p className="mt-1 line-clamp-2 text-sm text-neutral-400">
              {p.coverLetter}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-4">
            <div className="text-right">
              <div className="font-display text-xl font-bold text-white">
                {formatCurrency(p.bidAmount)}
              </div>
              <div className="text-xs text-neutral-400">
                {p.deliveryDays}d delivery
              </div>
            </div>
            {p.status === "pending" && (
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  try {
                    await updateStatus({ id: p._id, status: "withdrawn" });
                    toast.info("Proposal withdrawn");
                  } catch (e: any) {
                    toast.error("Error", e?.message);
                  }
                }}
              >
                Withdraw
              </Button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function ActiveContractsView() {
  const toast = useToast();
  const contracts = useSafeQuery<any[]>(api.contracts.listMine, { role: "freelancer" });
  const submitMilestone = useSafeMutation(api.contracts.submitMilestone);
  const [modalMs, setModalMs] = useState<string | null>(null);
  const [note, setNote] = useState("");

  if (!contracts?.length) {
    return (
      <EmptyState
        icon={Briefcase}
        title="No active contracts"
        description="Accepted proposals and active project contracts will appear here."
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
              <p className="text-xs text-neutral-400">Client: {c.clientName}</p>
            </div>
            <div className="text-right">
              <div className="font-display text-2xl font-bold text-white">
                {formatCurrency(c.netAmount)}
              </div>
              <div className="text-xs text-neutral-400">
                Net after {formatCurrency(c.platformFee)} fee
              </div>
            </div>
          </div>

          {c.milestones?.length > 0 && (
            <div className="mt-6 space-y-3 border-t border-white/10 pt-5">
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
                  </div>
                  {(m.status === "funded" || m.status === "revision_requested") && (
                    <Button size="sm" onClick={() => setModalMs(m._id)}>
                      Submit Work
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}

      <Modal
        open={Boolean(modalMs)}
        onClose={() => setModalMs(null)}
        title="Submit Milestone Work"
        description="Include links or summary notes for client approval."
      >
        <textarea
          rows={4}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Staging URL, Figma link, Loom walkthrough, or deliverable notes…"
          className={inputCls}
        />
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setModalMs(null)}>
            Cancel
          </Button>
          <Button
            onClick={async () => {
              if (!modalMs) return;
              try {
                await submitMilestone({ milestoneId: modalMs, submissionNote: note });
                toast.success("Milestone submitted for review");
                setModalMs(null);
                setNote("");
              } catch (e: any) {
                toast.error("Error", e?.message);
              }
            }}
          >
            Submit Deliverable
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function FreelancerOrdersView() {
  const toast = useToast();
  const orders = useSafeQuery<any[]>(api.orders.listMine, { role: "freelancer" });
  const deliver = useSafeMutation(api.orders.deliver);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [note, setNote] = useState("");

  if (!orders?.length) {
    return (
      <EmptyState
        icon={FileText}
        title="No service orders yet"
        description="Orders placed on your published services appear here in real time."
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
            <p className="mt-1 text-xs text-neutral-400">
              Client: {o.clientName} · Due {formatDate(o.dueDate)}
            </p>
            <p className="mt-2 text-xs text-neutral-300">{o.requirements}</p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <span className="font-display text-xl font-bold text-white">
              {formatCurrency(o.netAmount)}
            </span>
            {(o.status === "in_progress" || o.status === "revision_requested") && (
              <Button size="sm" onClick={() => setSelectedId(o._id)}>
                Deliver Order
              </Button>
            )}
          </div>
        </div>
      ))}

      <Modal
        open={Boolean(selectedId)}
        onClose={() => setSelectedId(null)}
        title="Deliver Order"
      >
        <textarea
          rows={4}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Add delivery links, repo invite details, or handover instructions…"
          className={inputCls}
        />
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setSelectedId(null)}>
            Cancel
          </Button>
          <Button
            onClick={async () => {
              if (!selectedId) return;
              try {
                await deliver({ id: selectedId, deliveryNote: note });
                toast.success("Order delivered!");
                setSelectedId(null);
                setNote("");
              } catch (e: any) {
                toast.error("Error", e?.message);
              }
            }}
          >
            Send Delivery
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function EarningsView() {
  const summary = useSafeQuery<any>(api.transactions.earningsSummary, {});
  const txns = useSafeQuery<any[]>(api.transactions.listMine, {}) ?? [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Earnings"
          value={formatCurrency(summary?.totalEarnings ?? 0)}
          icon={DollarSign}
          accent
        />
        <StatCard
          label="Available to Withdraw"
          value={formatCurrency(summary?.availableBalance ?? 0)}
          icon={Wallet}
        />
        <StatCard
          label="In Escrow"
          value={formatCurrency(summary?.escrowPending ?? 0)}
          icon={Briefcase}
        />
        <StatCard
          label="Withdrawn"
          value={formatCurrency(summary?.totalWithdrawn ?? 0)}
          icon={BarChart3}
        />
      </div>

      <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-panel">
        <div className="border-b border-white/10 px-6 py-4 font-display text-lg font-bold text-white">
          Transaction History
        </div>
        {txns.length === 0 ? (
          <p className="p-8 text-center text-sm text-neutral-400">
            No transactions recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 bg-surface font-mono text-[10px] uppercase tracking-wider text-neutral-400">
                <tr>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Type</th>
                  <th className="px-6 py-3">Description</th>
                  <th className="px-6 py-3">Net</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {txns.map((t) => (
                  <tr key={t._id}>
                    <td className="px-6 py-3 text-neutral-400">
                      {formatDate(t.createdAt)}
                    </td>
                    <td className="px-6 py-3 capitalize text-white">{t.type}</td>
                    <td className="px-6 py-3 text-neutral-300">{t.description}</td>
                    <td className="px-6 py-3 font-semibold text-white">
                      {formatCurrency(t.netAmount)}
                    </td>
                    <td className="px-6 py-3">
                      <StatusBadge status={t.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function WithdrawalsView() {
  const toast = useToast();
  const summary = useSafeQuery<any>(api.transactions.earningsSummary, {});
  const list = useSafeQuery<any[]>(api.withdrawals.listMine, {}) ?? [];
  const requestWithdrawal = useSafeMutation(api.withdrawals.request);

  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<"bank_transfer" | "upi" | "paypal" | "wise">("bank_transfer");
  const [destination, setDestination] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await requestWithdrawal({
        amount: Number(amount),
        method,
        destination,
      });
      toast.success("Withdrawal requested", "Admin will review and process your payout.");
      setAmount("");
      setDestination("");
    } catch (err: any) {
      toast.error("Request failed", err?.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.4fr]">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-[2rem] border border-white/10 bg-panel p-6"
      >
        <div className="rounded-2xl border border-accent/40 bg-accent/15 p-4">
          <div className="font-mono text-[10px] uppercase tracking-wider text-accent-soft">
            Available Balance
          </div>
          <div className="mt-1 font-display text-3xl font-bold text-white">
            {formatCurrency(summary?.availableBalance ?? 0)}
          </div>
        </div>
        <div>
          <label className={lblCls}>Amount (₹)</label>
          <input
            type="number"
            min={20}
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Minimum ₹500"
            className={inputCls}
          />
        </div>
        <div>
          <label className={lblCls}>Payout Method</label>
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value as any)}
            className={inputCls}
          >
            <option value="bank_transfer">Bank Transfer</option>
            <option value="upi">UPI</option>
            <option value="paypal">PayPal</option>
            <option value="wise">Wise</option>
          </select>
        </div>
        <div>
          <label className={lblCls}>Destination (Account / UPI ID / Email)</label>
          <input
            required
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="e.g. name@upi or paypal email"
            className={inputCls}
          />
        </div>
        <Button type="submit" loading={loading} className="w-full">
          Request Payout
        </Button>
      </form>

      <div className="rounded-[2rem] border border-white/10 bg-panel p-6">
        <h2 className="mb-4 font-display text-xl font-bold text-white">
          Payout Requests
        </h2>
        {list.length === 0 ? (
          <p className="text-sm text-neutral-400">No withdrawal requests yet.</p>
        ) : (
          <div className="space-y-3">
            {list.map((w) => (
              <div
                key={w._id}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-surface px-4 py-3"
              >
                <div>
                  <div className="text-sm font-bold text-white">
                    {formatCurrency(w.amount)} · {w.method.replace("_", " ")}
                  </div>
                  <div className="text-xs text-neutral-400">
                    {w.destination} · {formatDate(w.createdAt)}
                  </div>
                </div>
                <StatusBadge status={w.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ReviewsView() {
  const data = useSafeQuery<any>(api.reviews.listMine, {});
  const received = data?.received ?? [];
  if (!received.length) {
    return (
      <EmptyState
        icon={Star}
        title="No reviews yet"
        description="Complete client orders and milestones to earn 5-star reviews."
      />
    );
  }
  return (
    <div className="space-y-4">
      {received.map((r: any) => (
        <div key={r._id} className="rounded-2xl border border-white/10 bg-panel p-6">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-white">{r.authorName}</span>
            <RatingStars rating={r.rating} />
          </div>
          <p className="mt-2 text-sm text-neutral-300">{r.comment}</p>
        </div>
      ))}
    </div>
  );
}

function AnalyticsView() {
  const txns = useSafeQuery<any[]>(api.transactions.listMine, {}) ?? [];
  const earningRows = txns
    .filter((t) => t.type === "earning")
    .slice(0, 12)
    .reverse()
    .map((t, i) => ({
      name: formatDate(t.createdAt) || `#${i + 1}`,
      amount: t.netAmount,
    }));

  const chartData = earningRows.length
    ? earningRows
    : [
        { name: "W1", amount: 0 },
        { name: "W2", amount: 0 },
        { name: "W3", amount: 0 },
        { name: "W4", amount: 0 },
      ];

  return (
    <div className="rounded-[2rem] border border-white/10 bg-panel p-6 sm:p-8">
      <h2 className="font-display text-xl font-bold text-white">
        Earnings Trend
      </h2>
      <p className="mt-1 text-xs text-neutral-400">
        Live net revenue from completed Convex milestones and orders.
      </p>
      <div className="mt-6 h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="earnGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#cd1c18" stopOpacity={0.65} />
                <stop offset="95%" stopColor="#cd1c18" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
            <XAxis dataKey="name" stroke="#a3a3a3" fontSize={12} />
            <YAxis stroke="#a3a3a3" fontSize={12} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#2b0008",
                borderColor: "rgba(255,168,150,0.3)",
                borderRadius: "12px",
                color: "#fff",
              }}
            />
            <Area
              type="monotone"
              dataKey="amount"
              stroke="#ffa896"
              strokeWidth={2.5}
              fill="url(#earnGrad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

const inputCls =
  "w-full rounded-xl border border-white/10 bg-surface px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:border-accent-soft focus:outline-none";
const lblCls =
  "mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400";
