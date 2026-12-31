import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import {
  getCommissionRate,
  getCurrentUser,
  logAudit,
  notify,
  requireRole,
} from "./lib/auth";

export const listMine = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user) return [];
    const rows = await ctx.db
      .query("proposals")
      .withIndex("by_freelancer", (q) => q.eq("freelancerId", user._id))
      .collect();
    return await Promise.all(
      rows
        .sort((a, b) => b.createdAt - a.createdAt)
        .map(async (p) => {
          const project = await ctx.db.get(p.projectId);
          return {
            ...p,
            projectTitle: project?.title ?? "Deleted Project",
            projectSlug: project?.slug,
            projectStatus: project?.status,
          };
        }),
    );
  },
});

export const listForClient = query({
  args: { projectId: v.optional(v.id("projects")) },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) return [];
    const projects = args.projectId
      ? [await ctx.db.get(args.projectId)].filter(
          (p): p is NonNullable<typeof p> =>
            p !== null && (p.clientId === user._id || user.role === "admin"),
        )
      : await ctx.db
          .query("projects")
          .withIndex("by_client", (q) => q.eq("clientId", user._id))
          .collect();

    const all = [];
    for (const proj of projects) {
      const props = await ctx.db
        .query("proposals")
        .withIndex("by_project", (q) => q.eq("projectId", proj._id))
        .collect();
      for (const prop of props) {
        const freelancer = await ctx.db.get(prop.freelancerId);
        all.push({
          ...prop,
          projectTitle: proj.title,
          projectSlug: proj.slug,
          freelancer: freelancer
            ? {
                _id: freelancer._id,
                name: freelancer.name,
                avatarUrl: freelancer.avatarUrl,
                headline: freelancer.headline,
                rating: freelancer.rating,
                reviewCount: freelancer.reviewCount,
                completedProjects: freelancer.completedProjects,
                hourlyRate: freelancer.hourlyRate,
                skills: freelancer.skills,
              }
            : null,
        });
      }
    }
    return all.sort((a, b) => b.createdAt - a.createdAt);
  },
});

export const submit = mutation({
  args: {
    projectId: v.id("projects"),
    coverLetter: v.string(),
    bidAmount: v.number(),
    deliveryDays: v.number(),
    milestones: v.optional(
      v.array(
        v.object({
          title: v.string(),
          amount: v.number(),
          dueDays: v.number(),
        }),
      ),
    ),
  },
  handler: async (ctx, args) => {
    const freelancer = await requireRole(ctx, ["freelancer", "admin"]);
    const project = await ctx.db.get(args.projectId);
    if (!project) throw new Error("Project not found");
    if (project.status !== "open") {
      throw new Error("This project is no longer accepting proposals.");
    }
    if (project.clientId === freelancer._id) {
      throw new Error("You cannot submit a proposal to your own project.");
    }

    const existing = await ctx.db
      .query("proposals")
      .withIndex("by_project_freelancer", (q: any) =>
        q.eq("projectId", args.projectId).eq("freelancerId", freelancer._id),
      )
      .unique();
    if (existing) {
      throw new Error("You have already submitted a proposal for this project.");
    }

    const id = await ctx.db.insert("proposals", {
      projectId: args.projectId,
      freelancerId: freelancer._id,
      coverLetter: args.coverLetter.trim(),
      bidAmount: Math.max(10, args.bidAmount),
      deliveryDays: Math.max(1, args.deliveryDays),
      milestones: args.milestones?.length
        ? args.milestones
        : [
            {
              title: "Initial delivery & review",
              amount: args.bidAmount,
              dueDays: args.deliveryDays,
            },
          ],
      attachments: [],
      status: "pending",
      createdAt: Date.now(),
    });

    await ctx.db.patch(project._id, {
      proposalCount: project.proposalCount + 1,
    });

    await notify(ctx, {
      userId: project.clientId,
      type: "proposal_received",
      title: "New proposal received",
      message: `${freelancer.name} submitted a $${args.bidAmount} bid on "${project.title}".`,
      link: `/client/proposals`,
    });

    await logAudit(ctx, {
      actor: freelancer,
      action: "proposal.submitted",
      targetType: "proposal",
      targetId: id,
      details: `Bid $${args.bidAmount} on "${project.title}"`,
    });

    return id;
  },
});

export const updateStatus = mutation({
  args: {
    id: v.id("proposals"),
    status: v.union(
      v.literal("shortlisted"),
      v.literal("rejected"),
      v.literal("withdrawn"),
    ),
  },
  handler: async (ctx, args) => {
    const user = await requireRole(ctx, ["client", "freelancer", "admin"]);
    const proposal = await ctx.db.get(args.id);
    if (!proposal) throw new Error("Proposal not found");
    const project = await ctx.db.get(proposal.projectId);
    if (!project) throw new Error("Project not found");

    if (args.status === "withdrawn") {
      if (proposal.freelancerId !== user._id && user.role !== "admin") {
        throw new Error("Forbidden");
      }
    } else if (project.clientId !== user._id && user.role !== "admin") {
      throw new Error("Forbidden");
    }

    await ctx.db.patch(args.id, { status: args.status });
    await notify(ctx, {
      userId: proposal.freelancerId,
      type: "proposal_status",
      title: `Proposal ${args.status}`,
      message: `Your proposal on "${project.title}" is now ${args.status}.`,
      link: `/freelancer/proposals`,
    });
  },
});

export const acceptAndHire = mutation({
  args: { id: v.id("proposals") },
  handler: async (ctx, args) => {
    const client = await requireRole(ctx, ["client", "admin"]);
    const proposal = await ctx.db.get(args.id);
    if (!proposal) throw new Error("Proposal not found");
    const project = await ctx.db.get(proposal.projectId);
    if (!project) throw new Error("Project not found");
    if (project.clientId !== client._id && client.role !== "admin") {
      throw new Error("Forbidden");
    }

    const rate = await getCommissionRate(ctx);
    const amount = proposal.bidAmount;
    const platformFee = Math.round(((amount * rate) / 100) * 100) / 100;
    const netAmount = Math.round((amount - platformFee) * 100) / 100;

    await ctx.db.patch(proposal._id, { status: "accepted" });
    await ctx.db.patch(project._id, {
      status: "in_progress",
      hiredFreelancerId: proposal.freelancerId,
    });

    // Reject competing pending proposals
    const others = await ctx.db
      .query("proposals")
      .withIndex("by_project", (q) => q.eq("projectId", project._id))
      .collect();
    for (const o of others) {
      if (o._id !== proposal._id && (o.status === "pending" || o.status === "shortlisted")) {
        await ctx.db.patch(o._id, { status: "rejected" });
      }
    }

    const contractId = await ctx.db.insert("contracts", {
      projectId: project._id,
      proposalId: proposal._id,
      clientId: project.clientId,
      freelancerId: proposal.freelancerId,
      title: project.title,
      description: proposal.coverLetter,
      type: "project",
      amount,
      platformFee,
      netAmount,
      status: "active",
      deliveryDueAt: Date.now() + proposal.deliveryDays * 86400000,
      createdAt: Date.now(),
    });

    for (let i = 0; i < proposal.milestones.length; i++) {
      const ms = proposal.milestones[i];
      await ctx.db.insert("milestones", {
        contractId,
        title: ms.title,
        description: `Milestone ${i + 1} for ${project.title}`,
        amount: ms.amount,
        dueDate: Date.now() + ms.dueDays * 86400000,
        status: i === 0 ? "funded" : "pending",
        attachments: [],
        order: i + 1,
        createdAt: Date.now(),
      });
    }

    await ctx.db.insert("transactions", {
      userId: project.clientId,
      contractId,
      type: "payment",
      amount,
      fee: platformFee,
      netAmount,
      status: "completed",
      description: `Escrow funded for "${project.title}"`,
      method: "Card / Escrow",
      createdAt: Date.now(),
    });

    await ctx.db.patch(project.clientId, {
      totalSpent: client.totalSpent + amount,
    });

    // Open conversation thread
    await ctx.db.insert("conversations", {
      participantIds: [project.clientId, proposal.freelancerId],
      title: project.title,
      projectId: project._id,
      contractId,
      lastMessage: `Contract created for "${project.title}"`,
      lastMessageAt: Date.now(),
      createdAt: Date.now(),
    });

    await notify(ctx, {
      userId: proposal.freelancerId,
      type: "hired",
      title: "Congratulations — you were hired!",
      message: `${client.name} accepted your proposal for "${project.title}" (₹${amount}).`,
      link: `/freelancer/projects`,
    });

    await logAudit(ctx, {
      actor: client,
      action: "contract.created",
      targetType: "contract",
      targetId: contractId,
      details: `Hired freelancer on "${project.title}" for ₹${amount}`,
    });

    return contractId;
  },
});
