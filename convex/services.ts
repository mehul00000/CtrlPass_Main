import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getCurrentUser, logAudit, requireRole, slugify } from "./lib/auth";

export const list = query({
  args: {
    categoryId: v.optional(v.id("categories")),
    search: v.optional(v.string()),
    minPrice: v.optional(v.number()),
    maxPrice: v.optional(v.number()),
    maxDelivery: v.optional(v.number()),
    sort: v.optional(v.string()),
    featuredOnly: v.optional(v.boolean()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let items = await ctx.db
      .query("services")
      .withIndex("by_status", (q) => q.eq("status", "active"))
      .collect();

    if (args.categoryId) {
      items = items.filter((s) => s.categoryId === args.categoryId);
    }
    if (args.featuredOnly) {
      items = items.filter((s) => s.featured);
    }
    if (args.search?.trim()) {
      const q = args.search.toLowerCase();
      items = items.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.shortDescription.toLowerCase().includes(q) ||
          s.tags.some((t: string) => t.toLowerCase().includes(q)),
      );
    }
    if (args.minPrice !== undefined) {
      items = items.filter((s) => s.price >= args.minPrice!);
    }
    if (args.maxPrice !== undefined) {
      items = items.filter((s) => s.price <= args.maxPrice!);
    }
    if (args.maxDelivery !== undefined) {
      items = items.filter((s) => s.deliveryDays <= args.maxDelivery!);
    }

    switch (args.sort) {
      case "price_asc":
        items.sort((a, b) => a.price - b.price);
        break;
      case "price_desc":
        items.sort((a, b) => b.price - a.price);
        break;
      case "newest":
        items.sort((a, b) => b.createdAt - a.createdAt);
        break;
      case "orders":
        items.sort((a, b) => b.orderCount - a.orderCount);
        break;
      default:
        items.sort((a, b) => b.rating - a.rating || b.orderCount - a.orderCount);
    }

    const sliced = args.limit ? items.slice(0, args.limit) : items;

    return await Promise.all(
      sliced.map(async (service) => {
        const freelancer = await ctx.db.get(service.freelancerId);
        const category = await ctx.db.get(service.categoryId);
        return {
          ...service,
          freelancer: freelancer
            ? {
                _id: freelancer._id,
                name: freelancer.name,
                avatarUrl: freelancer.avatarUrl,
                headline: freelancer.headline,
                rating: freelancer.rating,
                verified: freelancer.verified,
              }
            : null,
          categoryName: category?.name ?? "General",
          categorySlug: category?.slug ?? "general",
        };
      }),
    );
  },
});

export const getBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const service = await ctx.db
      .query("services")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    if (!service) return null;
    const freelancer = await ctx.db.get(service.freelancerId);
    const category = await ctx.db.get(service.categoryId);
    const reviews = await ctx.db
      .query("reviews")
      .withIndex("by_service", (q) => q.eq("serviceId", service._id))
      .collect();
    const enrichedReviews = await Promise.all(
      reviews.map(async (r) => {
        const author = await ctx.db.get(r.authorId);
        return {
          ...r,
          authorName: author?.name ?? "Verified Buyer",
          authorAvatar: author?.avatarUrl,
        };
      }),
    );
    return {
      ...service,
      freelancer,
      category,
      reviews: enrichedReviews.sort((a, b) => b.createdAt - a.createdAt),
    };
  },
});

export const listMine = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user) return [];
    const items = await ctx.db
      .query("services")
      .withIndex("by_freelancer", (q) => q.eq("freelancerId", user._id))
      .collect();
    return await Promise.all(
      items.map(async (s) => {
        const cat = await ctx.db.get(s.categoryId);
        return { ...s, categoryName: cat?.name ?? "General" };
      }),
    );
  },
});

export const create = mutation({
  args: {
    categoryId: v.id("categories"),
    title: v.string(),
    shortDescription: v.string(),
    description: v.string(),
    price: v.number(),
    deliveryDays: v.number(),
    revisions: v.number(),
    coverImage: v.string(),
    tags: v.array(v.string()),
    features: v.array(v.string()),
    packages: v.optional(
      v.array(
        v.object({
          name: v.string(),
          description: v.string(),
          price: v.number(),
          deliveryDays: v.number(),
          revisions: v.number(),
          features: v.array(v.string()),
        }),
      ),
    ),
    faq: v.optional(
      v.array(v.object({ question: v.string(), answer: v.string() })),
    ),
  },
  handler: async (ctx, args) => {
    const user = await requireRole(ctx, ["freelancer", "admin"]);
    const slug = slugify(args.title);
    const id = await ctx.db.insert("services", {
      freelancerId: user._id,
      categoryId: args.categoryId,
      title: args.title.trim(),
      slug,
      shortDescription: args.shortDescription.trim(),
      description: args.description.trim(),
      price: Math.max(5, args.price),
      deliveryDays: Math.max(1, args.deliveryDays),
      revisions: Math.max(0, args.revisions),
      coverImage: args.coverImage,
      gallery: [args.coverImage],
      tags: args.tags,
      features: args.features,
      packages: args.packages?.length
        ? args.packages
        : [
            {
              name: "Starter",
              description: args.shortDescription,
              price: args.price,
              deliveryDays: args.deliveryDays,
              revisions: args.revisions,
              features: args.features.slice(0, 4),
            },
            {
              name: "Pro",
              description: "Priority delivery with expanded deliverables and revisions.",
              price: Math.round(args.price * 1.75),
              deliveryDays: Math.max(1, args.deliveryDays - 1),
              revisions: args.revisions + 2,
              features: [...args.features, "Source files included", "Priority support"],
            },
            {
              name: "Enterprise",
              description: "Full end-to-end partnership with dedicated sprints.",
              price: Math.round(args.price * 3),
              deliveryDays: args.deliveryDays + 3,
              revisions: 99,
              features: [...args.features, "Dedicated Slack channel", "Post-launch care", "Full IP transfer"],
            },
          ],
      faq: args.faq ?? [],
      status: "active",
      featured: false,
      rating: 0,
      reviewCount: 0,
      orderCount: 0,
      views: 0,
      createdAt: Date.now(),
    });
    await logAudit(ctx, {
      actor: user,
      action: "service.created",
      targetType: "service",
      targetId: id,
      details: `Created service "${args.title}"`,
    });
    return { id, slug };
  },
});

export const setStatus = mutation({
  args: {
    id: v.id("services"),
    status: v.union(
      v.literal("active"),
      v.literal("paused"),
      v.literal("draft"),
      v.literal("rejected"),
    ),
  },
  handler: async (ctx, args) => {
    const user = await requireRole(ctx, ["freelancer", "admin"]);
    const service = await ctx.db.get(args.id);
    if (!service) throw new Error("Service not found");
    if (service.freelancerId !== user._id && user.role !== "admin") {
      throw new Error("Forbidden");
    }
    await ctx.db.patch(args.id, { status: args.status });
    await logAudit(ctx, {
      actor: user,
      action: "service.status_changed",
      targetType: "service",
      targetId: args.id,
      details: `Set status to ${args.status}`,
    });
  },
});

export const remove = mutation({
  args: { id: v.id("services") },
  handler: async (ctx, args) => {
    const user = await requireRole(ctx, ["freelancer", "admin"]);
    const service = await ctx.db.get(args.id);
    if (!service) throw new Error("Service not found");
    if (service.freelancerId !== user._id && user.role !== "admin") {
      throw new Error("Forbidden");
    }
    await ctx.db.delete(args.id);
    await logAudit(ctx, {
      actor: user,
      action: "service.deleted",
      targetType: "service",
      targetId: args.id,
      details: `Deleted service "${service.title}"`,
    });
  },
});
