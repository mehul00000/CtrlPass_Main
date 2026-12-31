import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getCurrentUser, logAudit, notify, requireUser } from "./lib/auth";

export const listMine = query({
  args: { role: v.optional(v.union(v.literal("client"), v.literal("freelancer"))) },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) return [];
    const mode = args.role ?? (user.role === "freelancer" ? "freelancer" : "client");
    const rows =
      mode === "freelancer"
        ? await ctx.db
            .query("contracts")
            .withIndex("by_freelancer", (q) => q.eq("freelancerId", user._id))
            .collect()
        : await ctx.db
            .query("contracts")
            .withIndex("by_client", (q) => q.eq("clientId", user._id))
            .collect();

    return await Promise.all(
      rows
        .sort((a, b) => b.createdAt - a.createdAt)
        .map(async (c) => {
          const client = await ctx.db.get(c.clientId);
          const freelancer = await ctx.db.get(c.freelancerId);
          const milestones = await ctx.db
            .query("milestones")
            .withIndex("by_contract", (q) => q.eq("contractId", c._id))
            .collect();
          return {
            ...c,
            clientName: client?.name ?? "Client",
            clientAvatar: client?.avatarUrl,
            freelancerName: freelancer?.name ?? "Freelancer",
            freelancerAvatar: freelancer?.avatarUrl,
            milestones: milestones.sort((a, b) => a.order - b.order),
          };
        }),
    );
  },
});

export const submitMilestone = mutation({
  args: {
    milestoneId: v.id("milestones"),
    submissionNote: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const ms = await ctx.db.get(args.milestoneId);
    if (!ms) throw new Error("Milestone not found");
    const contract = await ctx.db.get(ms.contractId);
    if (!contract) throw new Error("Contract not found");
    if (contract.freelancerId !== user._id && user.role !== "admin") {
      throw new Error("Forbidden");
    }

    await ctx.db.patch(ms._id, {
      status: "submitted",
      submissionNote: args.submissionNote,
    });
    await notify(ctx, {
      userId: contract.clientId,
      type: "milestone_submitted",
      title: "Milestone submitted for review",
      message: `${user.name} submitted "${ms.title}" on "${contract.title}".`,
      link: `/client/contracts`,
    });
  },
});

export const approveMilestone = mutation({
  args: { milestoneId: v.id("milestones") },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const ms = await ctx.db.get(args.milestoneId);
    if (!ms) throw new Error("Milestone not found");
    const contract = await ctx.db.get(ms.contractId);
    if (!contract) throw new Error("Contract not found");
    if (contract.clientId !== user._id && user.role !== "admin") {
      throw new Error("Forbidden");
    }

    await ctx.db.patch(ms._id, { status: "approved" });

    // Credit freelancer earnings proportionally
    const ratio = contract.amount > 0 ? ms.amount / contract.amount : 1;
    const fee = Math.round(contract.platformFee * ratio * 100) / 100;
    const net = Math.round((ms.amount - fee) * 100) / 100;

    const freelancer = await ctx.db.get(contract.freelancerId);
    if (freelancer) {
      await ctx.db.patch(freelancer._id, {
        totalEarnings: freelancer.totalEarnings + net,
      });
    }

    await ctx.db.insert("transactions", {
      userId: contract.freelancerId,
      contractId: contract._id,
      type: "earning",
      amount: ms.amount,
      fee,
      netAmount: net,
      status: "completed",
      description: `Milestone released: "${ms.title}"`,
      createdAt: Date.now(),
    });

    await ctx.db.insert("transactions", {
      userId: contract.clientId,
      contractId: contract._id,
      type: "commission",
      amount: fee,
      fee: 0,
      netAmount: fee,
      status: "completed",
      description: `Platform fee for "${ms.title}"`,
      createdAt: Date.now(),
    });

    // Check if all milestones are approved
    const allMs = await ctx.db
      .query("milestones")
      .withIndex("by_contract", (q) => q.eq("contractId", contract._id))
      .collect();
    if (allMs.every((m) => m._id === ms._id || m.status === "approved")) {
      await ctx.db.patch(contract._id, {
        status: "completed",
        completedAt: Date.now(),
      });
      if (contract.projectId) {
        await ctx.db.patch(contract.projectId, { status: "completed" });
      }
      if (freelancer) {
        await ctx.db.patch(freelancer._id, {
          completedProjects: freelancer.completedProjects + 1,
        });
      }
    }

    await notify(ctx, {
      userId: contract.freelancerId,
      type: "milestone_approved",
      title: "Milestone approved & released!",
      message: `₹${net} net was released to your balance for "${ms.title}".`,
      link: `/freelancer/earnings`,
    });

    await logAudit(ctx, {
      actor: user,
      action: "milestone.approved",
      targetType: "milestone",
      targetId: ms._id,
      details: `Approved "${ms.title}" (₹${net} net)`,
    });
  },
});

export const requestRevision = mutation({
  args: { milestoneId: v.id("milestones"), note: v.string() },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const ms = await ctx.db.get(args.milestoneId);
    if (!ms) throw new Error("Milestone not found");
    const contract = await ctx.db.get(ms.contractId);
    if (!contract) throw new Error("Contract not found");
    if (contract.clientId !== user._id && user.role !== "admin") {
      throw new Error("Forbidden");
    }

    await ctx.db.patch(ms._id, {
      status: "revision_requested",
      submissionNote: args.note,
    });
    await notify(ctx, {
      userId: contract.freelancerId,
      type: "revision_requested",
      title: "Revision requested",
      message: `${user.name} requested revisions on "${ms.title}".`,
      link: `/freelancer/projects`,
    });
  },
});
