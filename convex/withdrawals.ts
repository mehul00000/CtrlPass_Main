import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getCurrentUser, logAudit, notify, requireRole } from "./lib/auth";

export const listMine = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user) return [];
    const rows = await ctx.db
      .query("withdrawals")
      .withIndex("by_freelancer", (q) => q.eq("freelancerId", user._id))
      .collect();
    return rows.sort((a, b) => b.createdAt - a.createdAt);
  },
});

export const request = mutation({
  args: {
    amount: v.number(),
    method: v.union(
      v.literal("bank_transfer"),
      v.literal("upi"),
      v.literal("paypal"),
      v.literal("wise"),
    ),
    destination: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await requireRole(ctx, ["freelancer", "admin"]);
    const withdrawals = await ctx.db
      .query("withdrawals")
      .withIndex("by_freelancer", (q) => q.eq("freelancerId", user._id))
      .collect();
    const committed = withdrawals
      .filter((w) => w.status !== "rejected")
      .reduce((sum, w) => sum + w.amount, 0);
    const available = Math.max(0, user.totalEarnings - committed);

    if (args.amount < 20) {
      throw new Error("Minimum withdrawal amount is ₹20.");
    }
    if (args.amount > available) {
      throw new Error(
        `Insufficient balance. Available to withdraw: ₹${available.toFixed(2)}.`,
      );
    }

    const id = await ctx.db.insert("withdrawals", {
      freelancerId: user._id,
      amount: args.amount,
      method: args.method,
      destination: args.destination.trim(),
      status: "pending",
      createdAt: Date.now(),
    });

    await ctx.db.insert("transactions", {
      userId: user._id,
      type: "withdrawal",
      amount: args.amount,
      fee: 0,
      netAmount: args.amount,
      status: "pending",
      description: `Withdrawal request via ${args.method.replace("_", " ")}`,
      method: args.method,
      createdAt: Date.now(),
    });

    await logAudit(ctx, {
      actor: user,
      action: "withdrawal.requested",
      targetType: "withdrawal",
      targetId: id,
      details: `Requested ₹${args.amount} via ${args.method}`,
    });

    return id;
  },
});

export const process = mutation({
  args: {
    id: v.id("withdrawals"),
    status: v.union(
      v.literal("approved"),
      v.literal("processing"),
      v.literal("paid"),
      v.literal("rejected"),
    ),
    note: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const admin = await requireRole(ctx, ["admin"]);
    const w = await ctx.db.get(args.id);
    if (!w) throw new Error("Withdrawal not found");
    await ctx.db.patch(w._id, {
      status: args.status,
      note: args.note,
      processedAt: Date.now(),
    });
    await notify(ctx, {
      userId: w.freelancerId,
      type: "withdrawal_update",
      title: `Withdrawal ${args.status}`,
      message: `Your ₹${w.amount} withdrawal request is now ${args.status}.`,
      link: `/freelancer/withdrawals`,
    });
    await logAudit(ctx, {
      actor: admin,
      action: "withdrawal.processed",
      targetType: "withdrawal",
      targetId: w._id,
      details: `Marked ₹${w.amount} withdrawal as ${args.status}`,
    });
  },
});
