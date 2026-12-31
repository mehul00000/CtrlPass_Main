import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getCurrentUser, logAudit, notify, requireRole, requireUser } from "./lib/auth";

export const listMine = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user) return { received: [], written: [] };
    const received = await ctx.db
      .query("reviews")
      .withIndex("by_target", (q) => q.eq("targetId", user._id))
      .collect();
    const written = await ctx.db
      .query("reviews")
      .withIndex("by_author", (q) => q.eq("authorId", user._id))
      .collect();

    const enrich = async (list: typeof received) =>
      Promise.all(
        list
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

    return {
      received: await enrich(received),
      written: await enrich(written),
    };
  },
});

export const create = mutation({
  args: {
    targetId: v.id("users"),
    serviceId: v.optional(v.id("services")),
    contractId: v.optional(v.id("contracts")),
    orderId: v.optional(v.id("orders")),
    rating: v.number(),
    comment: v.string(),
    role: v.union(
      v.literal("client_to_freelancer"),
      v.literal("freelancer_to_client"),
    ),
  },
  handler: async (ctx, args) => {
    const author = await requireUser(ctx);
    if (author._id === args.targetId) {
      throw new Error("You cannot review yourself.");
    }
    const clamped = Math.min(5, Math.max(1, Math.round(args.rating)));
    const id = await ctx.db.insert("reviews", {
      ...args,
      rating: clamped,
      authorId: author._id,
      comment: args.comment.trim(),
      flagged: false,
      createdAt: Date.now(),
    });

    // Recompute target rating
    const targetReviews = await ctx.db
      .query("reviews")
      .withIndex("by_target", (q) => q.eq("targetId", args.targetId))
      .collect();
    const avg =
      targetReviews.reduce((s, r) => s + r.rating, 0) / targetReviews.length;
    await ctx.db.patch(args.targetId, {
      rating: Math.round(avg * 10) / 10,
      reviewCount: targetReviews.length,
    });

    // Recompute service rating if provided
    if (args.serviceId) {
      const svcReviews = await ctx.db
        .query("reviews")
        .withIndex("by_service", (q) => q.eq("serviceId", args.serviceId))
        .collect();
      const svcAvg =
        svcReviews.reduce((s, r) => s + r.rating, 0) / svcReviews.length;
      await ctx.db.patch(args.serviceId, {
        rating: Math.round(svcAvg * 10) / 10,
        reviewCount: svcReviews.length,
      });
    }

    await notify(ctx, {
      userId: args.targetId,
      type: "review_received",
      title: `New ${clamped}-star review`,
      message: `${author.name} left a review: "${args.comment.slice(0, 80)}"`,
    });

    return id;
  },
});

export const remove = mutation({
  args: { id: v.id("reviews") },
  handler: async (ctx, args) => {
    const admin = await requireRole(ctx, ["admin"]);
    await ctx.db.delete(args.id);
    await logAudit(ctx, {
      actor: admin,
      action: "review.deleted",
      targetType: "review",
      targetId: args.id,
      details: "Removed review during moderation",
    });
  },
});
