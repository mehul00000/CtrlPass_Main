import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getCurrentUser, logAudit, notify, requireRole, requireUser } from "./lib/auth";

export const create = mutation({
  args: {
    contractId: v.optional(v.id("contracts")),
    orderId: v.optional(v.id("orders")),
    againstId: v.id("users"),
    reason: v.string(),
    description: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const id = await ctx.db.insert("disputes", {
      ...args,
      openedBy: user._id,
      status: "open",
      createdAt: Date.now(),
    });
    if (args.contractId) {
      await ctx.db.patch(args.contractId, { status: "disputed" });
    }
    if (args.orderId) {
      await ctx.db.patch(args.orderId, { status: "disputed" });
    }
    await notify(ctx, {
      userId: args.againstId,
      type: "dispute_opened",
      title: "A dispute was opened",
      message: `${user.name} opened a dispute: ${args.reason}`,
    });
    await logAudit(ctx, {
      actor: user,
      action: "dispute.opened",
      targetType: "dispute",
      targetId: id,
      details: `Opened dispute: ${args.reason}`,
    });
    return id;
  },
});

export const listMine = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user) return [];
    const all = await ctx.db.query("disputes").collect();
    return all
      .filter((d) => d.openedBy === user._id || d.againstId === user._id)
      .sort((a, b) => b.createdAt - a.createdAt);
  },
});

export const resolve = mutation({
  args: {
    id: v.id("disputes"),
    status: v.union(
      v.literal("under_review"),
      v.literal("resolved_client"),
      v.literal("resolved_freelancer"),
      v.literal("dismissed"),
    ),
    resolutionNote: v.string(),
  },
  handler: async (ctx, args) => {
    const admin = await requireRole(ctx, ["admin"]);
    const dispute = await ctx.db.get(args.id);
    if (!dispute) throw new Error("Dispute not found");
    await ctx.db.patch(dispute._id, {
      status: args.status,
      resolutionNote: args.resolutionNote,
      resolvedAt: args.status === "under_review" ? undefined : Date.now(),
    });
    await notify(ctx, {
      userId: dispute.openedBy,
      type: "dispute_updated",
      title: `Dispute ${args.status.replaceAll("_", " ")}`,
      message: args.resolutionNote,
    });
    await notify(ctx, {
      userId: dispute.againstId,
      type: "dispute_updated",
      title: `Dispute ${args.status.replaceAll("_", " ")}`,
      message: args.resolutionNote,
    });
    await logAudit(ctx, {
      actor: admin,
      action: "dispute.resolved",
      targetType: "dispute",
      targetId: dispute._id,
      details: `Status set to ${args.status}: ${args.resolutionNote}`,
    });
  },
});
