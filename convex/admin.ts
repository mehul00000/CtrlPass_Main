import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getCommissionRate, logAudit, requireRole } from "./lib/auth";

export const overview = query({
  args: {},
  handler: async (ctx) => {
    await requireRole(ctx, ["admin"]);
    const [
      users,
      projects,
      services,
      orders,
      transactions,
      withdrawals,
      disputes,
      reviews,
    ] = await Promise.all([
      ctx.db.query("users").collect(),
      ctx.db.query("projects").collect(),
      ctx.db.query("services").collect(),
      ctx.db.query("orders").collect(),
      ctx.db.query("transactions").collect(),
      ctx.db.query("withdrawals").collect(),
      ctx.db.query("disputes").collect(),
      ctx.db.query("reviews").collect(),
    ]);

    const gmv = transactions
      .filter((t) => t.type === "payment" && t.status === "completed")
      .reduce((s, t) => s + t.amount, 0);
    const commissionRevenue = transactions
      .filter((t) => t.type === "commission" && t.status === "completed")
      .reduce((s, t) => s + t.amount, 0);

    return {
      totalUsers: users.length,
      freelancers: users.filter((u) => u.role === "freelancer").length,
      clients: users.filter((u) => u.role === "client").length,
      totalProjects: projects.length,
      openProjects: projects.filter((p) => p.status === "open").length,
      totalServices: services.length,
      activeServices: services.filter((s) => s.status === "active").length,
      totalOrders: orders.length,
      activeOrders: orders.filter((o) => o.status === "in_progress").length,
      gmv,
      commissionRevenue,
      pendingWithdrawals: withdrawals.filter((w) => w.status === "pending").length,
      openDisputes: disputes.filter(
        (d) => d.status === "open" || d.status === "under_review",
      ).length,
      flaggedReviews: reviews.filter((r) => r.flagged).length,
      commissionRate: await getCommissionRate(ctx),
    };
  },
});

export const listUsers = query({
  args: { role: v.optional(v.string()) },
  handler: async (ctx, args) => {
    await requireRole(ctx, ["admin"]);
    const all = await ctx.db.query("users").collect();
    const filtered =
      args.role && args.role !== "all"
        ? all.filter((u) => u.role === args.role)
        : all;
    return filtered.sort((a, b) => b.createdAt - a.createdAt);
  },
});

export const updateUser = mutation({
  args: {
    id: v.id("users"),
    role: v.optional(
      v.union(v.literal("client"), v.literal("freelancer"), v.literal("admin")),
    ),
    suspended: v.optional(v.boolean()),
    verified: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const admin = await requireRole(ctx, ["admin"]);
    const { id, ...patch } = args;
    const clean: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(patch)) {
      if (val !== undefined) clean[k] = val;
    }
    await ctx.db.patch(id, clean);
    await logAudit(ctx, {
      actor: admin,
      action: "user.admin_updated",
      targetType: "user",
      targetId: id,
      details: `Updated user fields: ${Object.keys(clean).join(", ")}`,
    });
  },
});

export const listAllServices = query({
  args: {},
  handler: async (ctx) => {
    await requireRole(ctx, ["admin"]);
    const rows = await ctx.db.query("services").collect();
    return await Promise.all(
      rows
        .sort((a, b) => b.createdAt - a.createdAt)
        .map(async (s) => {
          const f = await ctx.db.get(s.freelancerId);
          return { ...s, freelancerName: f?.name ?? "Unknown" };
        }),
    );
  },
});

export const listAllOrders = query({
  args: {},
  handler: async (ctx) => {
    await requireRole(ctx, ["admin"]);
    const rows = await ctx.db.query("orders").collect();
    return await Promise.all(
      rows
        .sort((a, b) => b.createdAt - a.createdAt)
        .map(async (o) => {
          const c = await ctx.db.get(o.clientId);
          const f = await ctx.db.get(o.freelancerId);
          return {
            ...o,
            clientName: c?.name ?? "Client",
            freelancerName: f?.name ?? "Freelancer",
          };
        }),
    );
  },
});

export const listAllTransactions = query({
  args: {},
  handler: async (ctx) => {
    await requireRole(ctx, ["admin"]);
    const rows = await ctx.db.query("transactions").collect();
    return await Promise.all(
      rows
        .sort((a, b) => b.createdAt - a.createdAt)
        .map(async (t) => {
          const u = await ctx.db.get(t.userId);
          return { ...t, userName: u?.name ?? "User" };
        }),
    );
  },
});

export const listAllWithdrawals = query({
  args: {},
  handler: async (ctx) => {
    await requireRole(ctx, ["admin"]);
    const rows = await ctx.db.query("withdrawals").collect();
    return await Promise.all(
      rows
        .sort((a, b) => b.createdAt - a.createdAt)
        .map(async (w) => {
          const f = await ctx.db.get(w.freelancerId);
          return { ...w, freelancerName: f?.name ?? "Freelancer" };
        }),
    );
  },
});

export const listAllDisputes = query({
  args: {},
  handler: async (ctx) => {
    await requireRole(ctx, ["admin"]);
    const rows = await ctx.db.query("disputes").collect();
    return await Promise.all(
      rows
        .sort((a, b) => b.createdAt - a.createdAt)
        .map(async (d) => {
          const opener = await ctx.db.get(d.openedBy);
          const against = await ctx.db.get(d.againstId);
          return {
            ...d,
            openedByName: opener?.name ?? "User",
            againstName: against?.name ?? "User",
          };
        }),
    );
  },
});

export const listAllReviews = query({
  args: {},
  handler: async (ctx) => {
    await requireRole(ctx, ["admin"]);
    const rows = await ctx.db.query("reviews").collect();
    return await Promise.all(
      rows
        .sort((a, b) => b.createdAt - a.createdAt)
        .map(async (r) => {
          const author = await ctx.db.get(r.authorId);
          const target = await ctx.db.get(r.targetId);
          return {
            ...r,
            authorName: author?.name ?? "User",
            targetName: target?.name ?? "User",
          };
        }),
    );
  },
});

export const getSettings = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query("platformSettings").collect();
    const map: Record<string, string> = {};
    for (const r of rows) map[r.key] = r.value;
    return {
      commissionRate: map.commissionRate ?? "10",
      minWithdrawal: map.minWithdrawal ?? "20",
      platformName: map.platformName ?? "CtrlPass",
      supportEmail: map.supportEmail ?? "mehulsharma31253@gmail.com",
      maintenanceMode: map.maintenanceMode ?? "false",
    };
  },
});

export const updateSetting = mutation({
  args: { key: v.string(), value: v.string() },
  handler: async (ctx, args) => {
    const admin = await requireRole(ctx, ["admin"]);
    const existing = await ctx.db
      .query("platformSettings")
      .withIndex("by_key", (q) => q.eq("key", args.key))
      .unique();
    if (existing) {
      await ctx.db.patch(existing._id, {
        value: args.value,
        updatedAt: Date.now(),
      });
    } else {
      await ctx.db.insert("platformSettings", {
        key: args.key,
        value: args.value,
        updatedAt: Date.now(),
      });
    }
    await logAudit(ctx, {
      actor: admin,
      action: "setting.updated",
      targetType: "setting",
      targetId: args.key,
      details: `Set ${args.key} = ${args.value}`,
    });
  },
});

export const listAuditLogs = query({
  args: {},
  handler: async (ctx) => {
    await requireRole(ctx, ["admin"]);
    const rows = await ctx.db
      .query("auditLogs")
      .withIndex("by_createdAt")
      .order("desc")
      .take(100);
    return rows;
  },
});

export const submitContact = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    subject: v.string(),
    message: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("contactSubmissions", {
      ...args,
      createdAt: Date.now(),
    });
  },
});
