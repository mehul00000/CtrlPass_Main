"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import {
  Activity,
  AlertOctagon,
  Briefcase,
  CreditCard,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Package,
  Percent,
  Quote,
  Settings,
  Shield,
  Star,
  Trash2,
  Users,
  Wallet,
} from "lucide-react";
import {
  Bar,
  BarChart,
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
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { RatingStars } from "@/components/ui/RatingStars";
import { useToast } from "@/components/ui/Toast";
import { useSafeMutation, useSafeQuery } from "@/lib/backend";
import { formatCurrency, formatDate } from "@/lib/config";

const NAV: SidebarNavItem[] = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Projects", href: "/admin/projects", icon: Briefcase },
  { label: "Services", href: "/admin/services", icon: Package },
  { label: "Orders", href: "/admin/orders", icon: FileText },
  { label: "Payments", href: "/admin/payments", icon: CreditCard },
  { label: "Withdrawals", href: "/admin/withdrawals", icon: Wallet },
  { label: "Disputes", href: "/admin/disputes", icon: AlertOctagon },
  { label: "Reviews", href: "/admin/reviews", icon: Star },
  { label: "Testimonials", href: "/admin/testimonials", icon: Quote },
  { label: "Categories", href: "/admin/categories", icon: FolderKanban },
  { label: "Commission", href: "/admin/commission", icon: Percent },
  { label: "Settings", href: "/admin/settings", icon: Settings },
  { label: "Audit Logs", href: "/admin/audit-logs", icon: Activity },
];

export default function AdminDashboardPage() {
  const params = useParams<{ section?: string[] }>();
  const me = useSafeQuery<any>(api.users.me, {});
  const section = (params?.section ?? []).join("/") || "overview";

  // Wait silently while resolving auth state
  if (me === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  // Strictly block non-admin users with a generic 404 (no mention of admin)
  if (!me || me.role !== "admin") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-ink px-6 text-center text-white">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-accent-soft">
          404
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
          Page not found
        </h1>
        <p className="mt-3 max-w-md text-sm text-neutral-400">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          href="/"
          className="mt-8 rounded-full bg-accent px-7 py-3 text-sm font-semibold text-white transition-all hover:bg-accent-hover hover:shadow-ctrl-glow"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <DashboardShell
      workspace="admin"
      title={`Admin — ${section.replace("-", " ").replace(/^\w/, (c) => c.toUpperCase())}`}
      subtitle="Platform moderation, escrow oversight, commissions, and audit logs."
      navItems={NAV}
    >
      {section === "overview" && <AdminOverview />}
      {section === "users" && <AdminUsers />}
      {section === "projects" && <AdminProjects />}
      {section === "services" && <AdminServices />}
      {section === "orders" && <AdminOrders />}
      {section === "payments" && <AdminPayments />}
      {section === "withdrawals" && <AdminWithdrawals />}
      {section === "disputes" && <AdminDisputes />}
      {section === "reviews" && <AdminReviews />}
      {section === "testimonials" && <AdminTestimonials />}
      {section === "categories" && <AdminCategories />}
      {(section === "commission" || section === "settings") && <AdminSettings />}
      {section === "audit-logs" && <AdminAuditLogs />}
    </DashboardShell>
  );
}

function AdminOverview() {
  const stats = useSafeQuery<any>(api.admin.overview, {});
  const chartData = [
    { name: "Users", count: stats?.totalUsers ?? 0 },
    { name: "Freelancers", count: stats?.freelancers ?? 0 },
    { name: "Clients", count: stats?.clients ?? 0 },
    { name: "Projects", count: stats?.totalProjects ?? 0 },
    { name: "Services", count: stats?.totalServices ?? 0 },
    { name: "Orders", count: stats?.totalOrders ?? 0 },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Gross Volume (GMV)"
          value={formatCurrency(stats?.gmv ?? 0)}
          hint={`${formatCurrency(stats?.commissionRevenue ?? 0)} commission earned`}
          icon={CreditCard}
          accent
        />
        <StatCard
          label="Total Users"
          value={stats?.totalUsers ?? 0}
          hint={`${stats?.freelancers ?? 0} pros · ${stats?.clients ?? 0} clients`}
          icon={Users}
        />
        <StatCard
          label="Pending Withdrawals"
          value={stats?.pendingWithdrawals ?? 0}
          icon={Wallet}
        />
        <StatCard
          label="Open Disputes"
          value={stats?.openDisputes ?? 0}
          hint={`Commission: ${stats?.commissionRate ?? 10}%`}
          icon={Shield}
        />
      </div>

      <div className="rounded-[2rem] border border-white/10 bg-panel p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold text-white">
          Platform Snapshot
        </h2>
        <div className="mt-6 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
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
              <Bar dataKey="count" fill="#cd1c18" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function AdminUsers() {
  const toast = useToast();
  const users = useSafeQuery<any[]>(api.admin.listUsers, {});
  const updateUser = useSafeMutation(api.admin.updateUser);

  if (!users?.length) {
    return (
      <EmptyState
        icon={Users}
        title="No users loaded"
        description="Sign in with an Admin role on a connected CTRLPASS Convex deployment to manage users."
      />
    );
  }

  return (
    <div className="overflow-x-auto rounded-[2rem] border border-white/10 bg-panel">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-white/10 bg-surface font-mono text-[10px] uppercase tracking-wider text-neutral-400">
          <tr>
            <th className="px-6 py-3">User</th>
            <th className="px-6 py-3">Role</th>
            <th className="px-6 py-3">Status</th>
            <th className="px-6 py-3">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {users.map((u) => (
            <tr key={u._id}>
              <td className="px-6 py-4">
                <div className="font-semibold text-white">{u.name}</div>
                <div className="text-xs text-neutral-400">{u.email}</div>
              </td>
              <td className="px-6 py-4">
                <select
                  value={u.role}
                  onChange={async (e) => {
                    try {
                      await updateUser({ id: u._id, role: e.target.value as any });
                      toast.success("Role updated");
                    } catch (err: any) {
                      toast.error("Error", err?.message);
                    }
                  }}
                  className="rounded-lg border border-white/15 bg-surface px-2.5 py-1 text-xs text-white"
                >
                  <option value="client">Client</option>
                  <option value="freelancer">Freelancer</option>
                  <option value="admin">Admin</option>
                </select>
              </td>
              <td className="px-6 py-4">
                <div className="flex gap-1.5">
                  {u.verified && <Badge variant="peach">Verified</Badge>}
                  {u.suspended ? (
                    <Badge variant="danger">Suspended</Badge>
                  ) : (
                    <Badge variant="success">Active</Badge>
                  )}
                </div>
              </td>
              <td className="px-6 py-4">
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateUser({ id: u._id, verified: !u.verified })}
                  >
                    {u.verified ? "Unverify" : "Verify"}
                  </Button>
                  <Button
                    size="sm"
                    variant={u.suspended ? "secondary" : "danger"}
                    onClick={() => updateUser({ id: u._id, suspended: !u.suspended })}
                  >
                    {u.suspended ? "Restore" : "Suspend"}
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AdminProjects() {
  const projects = useSafeQuery<any[]>(api.projects.list, { status: "all" }) ?? [];
  const updateStatus = useSafeMutation(api.projects.updateStatus);
  if (!projects.length) return <EmptyState title="No projects yet" description="Posted briefs will appear here." />;
  return (
    <div className="space-y-3">
      {projects.map((p) => (
        <div key={p._id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-panel p-5">
          <div>
            <StatusBadge status={p.status} />
            <h3 className="mt-1 font-bold text-white">{p.title}</h3>
            <p className="text-xs text-neutral-400">
              {formatCurrency(p.budgetMin)} – {formatCurrency(p.budgetMax)} · {p.proposalCount} proposals
            </p>
          </div>
          <select
            value={p.status}
            onChange={(e) => updateStatus({ id: p._id, status: e.target.value as any })}
            className="rounded-xl border border-white/15 bg-surface px-3 py-2 text-xs text-white"
          >
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="disputed">Disputed</option>
          </select>
        </div>
      ))}
    </div>
  );
}

function AdminServices() {
  const services = useSafeQuery<any[]>(api.admin.listAllServices, {}) ?? [];
  const setStatus = useSafeMutation(api.services.setStatus);
  if (!services.length) return <EmptyState title="No services yet" description="Published services appear here." />;
  return (
    <div className="space-y-3">
      {services.map((s) => (
        <div key={s._id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-panel p-5">
          <div>
            <StatusBadge status={s.status} />
            <h3 className="mt-1 font-bold text-white">{s.title}</h3>
            <p className="text-xs text-neutral-400">{s.freelancerName} · {formatCurrency(s.price)}</p>
          </div>
          <select
            value={s.status}
            onChange={(e) => setStatus({ id: s._id, status: e.target.value as any })}
            className="rounded-xl border border-white/15 bg-surface px-3 py-2 text-xs text-white"
          >
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="draft">Draft</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      ))}
    </div>
  );
}

function AdminOrders() {
  const orders = useSafeQuery<any[]>(api.admin.listAllOrders, {}) ?? [];
  if (!orders.length) return <EmptyState title="No orders yet" description="Service orders appear here." />;
  return (
    <div className="space-y-3">
      {orders.map((o) => (
        <div key={o._id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-panel p-5">
          <div>
            <h3 className="font-bold text-white">{o.title}</h3>
            <p className="text-xs text-neutral-400">{o.clientName} → {o.freelancerName}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-bold text-white">{formatCurrency(o.amount)}</span>
            <StatusBadge status={o.status} />
          </div>
        </div>
      ))}
    </div>
  );
}

function AdminPayments() {
  const txns = useSafeQuery<any[]>(api.admin.listAllTransactions, {}) ?? [];
  if (!txns.length) return <EmptyState title="No transactions yet" description="Escrow & commission logs appear here." />;
  return (
    <div className="overflow-x-auto rounded-[2rem] border border-white/10 bg-panel">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-white/10 bg-surface font-mono text-[10px] uppercase tracking-wider text-neutral-400">
          <tr>
            <th className="px-6 py-3">Date</th>
            <th className="px-6 py-3">User</th>
            <th className="px-6 py-3">Type</th>
            <th className="px-6 py-3">Amount</th>
            <th className="px-6 py-3">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {txns.map((t) => (
            <tr key={t._id}>
              <td className="px-6 py-3 text-neutral-400">{formatDate(t.createdAt)}</td>
              <td className="px-6 py-3 text-white">{t.userName}</td>
              <td className="px-6 py-3 capitalize text-neutral-300">{t.type}</td>
              <td className="px-6 py-3 font-bold text-white">{formatCurrency(t.amount)}</td>
              <td className="px-6 py-3"><StatusBadge status={t.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AdminWithdrawals() {
  const toast = useToast();
  const list = useSafeQuery<any[]>(api.admin.listAllWithdrawals, {}) ?? [];
  const process = useSafeMutation(api.withdrawals.process);
  if (!list.length) return <EmptyState title="No withdrawal requests" description="Pending payouts appear here." />;
  return (
    <div className="space-y-3">
      {list.map((w) => (
        <div key={w._id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-panel p-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-white">{w.freelancerName}</span>
              <StatusBadge status={w.status} />
            </div>
            <p className="text-xs text-neutral-400">
              {formatCurrency(w.amount)} via {w.method.replace("_", " ")} → {w.destination}
            </p>
          </div>
          {w.status === "pending" && (
            <div className="flex gap-2">
              <Button size="sm" onClick={() => { process({ id: w._id, status: "paid" }); toast.success("Marked paid"); }}>
                Mark Paid
              </Button>
              <Button size="sm" variant="danger" onClick={() => { process({ id: w._id, status: "rejected" }); toast.info("Rejected"); }}>
                Reject
              </Button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function AdminDisputes() {
  const toast = useToast();
  const list = useSafeQuery<any[]>(api.admin.listAllDisputes, {}) ?? [];
  const resolve = useSafeMutation(api.disputes.resolve);
  if (!list.length) return <EmptyState title="No active disputes" description="All escrow contracts are running smoothly." />;
  return (
    <div className="space-y-4">
      {list.map((d) => (
        <div key={d._id} className="rounded-2xl border border-white/10 bg-panel p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white">{d.reason}</h3>
            <StatusBadge status={d.status} />
          </div>
          <p className="mt-1 text-xs text-neutral-400">
            Opened by {d.openedByName} against {d.againstName}
          </p>
          <p className="mt-2 text-sm text-neutral-300">{d.description}</p>
          {(d.status === "open" || d.status === "under_review") && (
            <div className="mt-4 flex flex-wrap gap-2">
              <Button size="sm" onClick={() => { resolve({ id: d._id, status: "resolved_client", resolutionNote: "Resolved in client favor." }); toast.success("Resolved"); }}>
                Favor Client
              </Button>
              <Button size="sm" variant="secondary" onClick={() => { resolve({ id: d._id, status: "resolved_freelancer", resolutionNote: "Resolved in freelancer favor." }); toast.success("Resolved"); }}>
                Favor Freelancer
              </Button>
              <Button size="sm" variant="outline" onClick={() => { resolve({ id: d._id, status: "dismissed", resolutionNote: "Dispute dismissed." }); toast.info("Dismissed"); }}>
                Dismiss
              </Button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function AdminReviews() {
  const toast = useToast();
  const list = useSafeQuery<any[]>(api.admin.listAllReviews, {}) ?? [];
  const remove = useSafeMutation(api.reviews.remove);
  if (!list.length) return <EmptyState title="No reviews to moderate" description="User reviews appear here." />;
  return (
    <div className="space-y-3">
      {list.map((r) => (
        <div key={r._id} className="flex items-start justify-between gap-4 rounded-2xl border border-white/10 bg-panel p-5">
          <div>
            <div className="flex items-center gap-3">
              <span className="font-semibold text-white">{r.authorName} → {r.targetName}</span>
              <RatingStars rating={r.rating} />
            </div>
            <p className="mt-1.5 text-sm text-neutral-300">{r.comment}</p>
          </div>
          <Button size="sm" variant="danger" onClick={() => { remove({ id: r._id }); toast.info("Review deleted"); }}>
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ))}
    </div>
  );
}

function AdminTestimonials() {
  const toast = useToast();
  const list = useSafeQuery<any[]>(api.testimonials.listPublic, {}) ?? [];
  const create = useSafeMutation(api.testimonials.create);
  const remove = useSafeMutation(api.testimonials.remove);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");
  const [quote, setQuote] = useState("");
  const [saving, setSaving] = useState(false);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!quote.trim() || !name.trim()) return;
    setSaving(true);
    try {
      await create({ quote, name, role: role || "Client", company: company || "CtrlPass" });
      setName("");
      setRole("");
      setCompany("");
      setQuote("");
      toast.success("Testimonial published!", "It is now live on the homepage.");
    } catch (err: any) {
      toast.error("Error", err?.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAdd}
        className="space-y-4 rounded-[2rem] border border-white/10 bg-panel p-6"
      >
        <h2 className="font-display text-xl font-bold text-white">
          Add Homepage Testimonial
        </h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full Name"
            className={inputCls}
          />
          <input
            required
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Role (e.g. Founder)"
            className={inputCls}
          />
          <input
            required
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Company / Brand"
            className={inputCls}
          />
        </div>
        <textarea
          required
          rows={3}
          value={quote}
          onChange={(e) => setQuote(e.target.value)}
          placeholder="Write the testimonial quote…"
          className={inputCls}
        />
        <Button type="submit" loading={saving}>
          Publish Testimonial
        </Button>
      </form>

      {list.length === 0 ? (
        <EmptyState
          icon={Quote}
          title="No testimonials added yet"
          description="Add your first real client testimonial above — the homepage Testimonials section automatically appears once published."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {list.map((t) => (
            <div
              key={t._id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-panel p-5"
            >
              <p className="text-sm leading-relaxed text-neutral-200">
                &ldquo;{t.quote}&rdquo;
              </p>
              <div className="flex items-center justify-between border-t border-white/10 pt-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-accent-soft/40 bg-accent/20 font-mono text-xs font-bold text-accent-soft">
                    {t.initials}
                  </span>
                  <div>
                    <div className="text-sm font-bold text-white">{t.name}</div>
                    <div className="font-mono text-[10px] uppercase tracking-wider text-neutral-400">
                      {t.role} — {t.company}
                    </div>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={async () => {
                    try {
                      await remove({ id: t._id });
                      toast.info("Testimonial removed");
                    } catch (err: any) {
                      toast.error("Error", err?.message);
                    }
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AdminCategories() {
  const toast = useToast();
  const list = useSafeQuery<any[]>(api.categories.list, { includeInactive: true }) ?? [];
  const create = useSafeMutation(api.categories.create);
  const remove = useSafeMutation(api.categories.remove);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await create({ name, slug: slug || name.toLowerCase().replace(/\s+/g, "-"), description, icon: "Code2" });
      setName("");
      setSlug("");
      setDescription("");
      toast.success("Category created");
    } catch (err: any) {
      toast.error("Error", err?.message);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleAdd} className="grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-panel p-5 md:grid-cols-4">
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" className={inputCls} />
        <input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="Slug (auto)" className={inputCls} />
        <input required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" className={inputCls} />
        <Button type="submit">Add Category</Button>
      </form>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {list.map((c) => (
          <div key={c._id} className="flex items-start justify-between rounded-2xl border border-white/10 bg-panel p-5">
            <div>
              <h3 className="font-bold text-white">{c.name}</h3>
              <p className="text-xs text-neutral-400">{c.description}</p>
            </div>
            <button type="button" onClick={() => remove({ id: c._id })} className="text-red-400 hover:text-red-300" aria-label="Delete category">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdminSettings() {
  const toast = useToast();
  const settings = useSafeQuery<any>(api.admin.getSettings, {});
  const updateSetting = useSafeMutation(api.admin.updateSetting);
  const [commission, setCommission] = useState("");
  const [minWithdrawal, setMinWithdrawal] = useState("");
  const [supportEmail, setSupportEmail] = useState("");

  return (
    <div className="max-w-xl space-y-5 rounded-[2rem] border border-white/10 bg-panel p-6 sm:p-8">
      <h2 className="font-display text-2xl font-bold text-white">
        Commission &amp; Platform Settings
      </h2>
      <div>
        <label className={lblCls}>Platform Commission Rate (%)</label>
        <div className="flex gap-2">
          <input
            type="number"
            min={0}
            max={50}
            value={commission || settings?.commissionRate || "10"}
            onChange={(e) => setCommission(e.target.value)}
            className={inputCls}
          />
          <Button onClick={() => { updateSetting({ key: "commissionRate", value: commission || settings?.commissionRate || "10" }); toast.success("Commission saved"); }}>
            Save
          </Button>
        </div>
      </div>
      <div>
        <label className={lblCls}>Minimum Withdrawal (₹)</label>
        <div className="flex gap-2">
          <input
            type="number"
            min={1}
            value={minWithdrawal || settings?.minWithdrawal || "20"}
            onChange={(e) => setMinWithdrawal(e.target.value)}
            className={inputCls}
          />
          <Button onClick={() => { updateSetting({ key: "minWithdrawal", value: minWithdrawal || settings?.minWithdrawal || "20" }); toast.success("Saved"); }}>
            Save
          </Button>
        </div>
      </div>
      <div>
        <label className={lblCls}>Support Email</label>
        <div className="flex gap-2">
          <input
            type="email"
            value={supportEmail || settings?.supportEmail || "talent@ctrlpass.in"}
            onChange={(e) => setSupportEmail(e.target.value)}
            className={inputCls}
          />
          <Button onClick={() => { updateSetting({ key: "supportEmail", value: supportEmail || "talent@ctrlpass.in" }); toast.success("Saved"); }}>
            Save
          </Button>
        </div>
      </div>
    </div>
  );
}

function AdminAuditLogs() {
  const logs = useSafeQuery<any[]>(api.admin.listAuditLogs, {}) ?? [];
  if (!logs.length) return <EmptyState icon={Activity} title="No audit logs yet" description="Sensitive actions across CtrlPass are logged automatically." />;
  return (
    <div className="overflow-x-auto rounded-[2rem] border border-white/10 bg-panel">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-white/10 bg-surface font-mono text-[10px] uppercase tracking-wider text-neutral-400">
          <tr>
            <th className="px-6 py-3">Time</th>
            <th className="px-6 py-3">Actor</th>
            <th className="px-6 py-3">Action</th>
            <th className="px-6 py-3">Details</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {logs.map((l) => (
            <tr key={l._id}>
              <td className="px-6 py-3 text-xs text-neutral-400">{formatDate(l.createdAt)}</td>
              <td className="px-6 py-3 font-medium text-white">{l.actorName}</td>
              <td className="px-6 py-3 font-mono text-xs text-accent-soft">{l.action}</td>
              <td className="px-6 py-3 text-neutral-300">{l.details}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const inputCls =
  "w-full rounded-xl border border-white/10 bg-surface px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:border-accent-soft focus:outline-none";
const lblCls =
  "mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-neutral-400";
