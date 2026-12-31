import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getCurrentUser, logAudit, requireRole, slugify } from "./lib/auth";

export const list = query({
  args: {
    categoryId: v.optional(v.id("categories")),
    search: v.optional(v.string()),
    budgetType: v.optional(v.string()),
    minBudget: v.optional(v.number()),
    maxBudget: v.optional(v.number()),
    experienceLevel: v.optional(v.string()),
    status: v.optional(v.string()),
    sort: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const statusFilter = args.status ?? "open";
    let items =
      statusFilter === "all"
        ? await ctx.db.query("projects").collect()
        : await ctx.db
            .query("projects")
            .withIndex("by_status", (q) =>
              q.eq(
                "status",
                statusFilter as
                  | "open"
                  | "in_progress"
                  | "completed"
                  | "cancelled"
                  | "disputed",
              ),
            )
            .collect();

    if (args.categoryId) {
      items = items.filter((p) => p.categoryId === args.categoryId);
    }
    if (args.budgetType && args.budgetType !== "all") {
      items = items.filter((p) => p.budgetType === args.budgetType);
    }
    if (args.experienceLevel && args.experienceLevel !== "all") {
      items = items.filter((p) => p.experienceLevel === args.experienceLevel);
    }
    if (args.minBudget !== undefined) {
      items = items.filter((p) => p.budgetMax >= args.minBudget!);
    }
    if (args.maxBudget !== undefined) {
      items = items.filter((p) => p.budgetMin <= args.maxBudget!);
    }
    if (args.search?.trim()) {
      const q = args.search.toLowerCase();
      items = items.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.skills.some((s: string) => s.toLowerCase().includes(q)),
      );
    }

    switch (args.sort) {
      case "budget_desc":
        items.sort((a, b) => b.budgetMax - a.budgetMax);
        break;
      case "budget_asc":
        items.sort((a, b) => a.budgetMin - b.budgetMin);
        break;
      case "fewest_proposals":
        items.sort((a, b) => a.proposalCount - b.proposalCount);
        break;
      default:
        items.sort((a, b) => b.createdAt - a.createdAt);
    }

    const sliced = args.limit ? items.slice(0, args.limit) : items;

    return await Promise.all(
      sliced.map(async (project) => {
        const client = await ctx.db.get(project.clientId);
        const category = await ctx.db.get(project.categoryId);
        return {
          ...project,
          client: client
            ? {
                _id: client._id,
                name: client.name,
                company: client.company,
                avatarUrl: client.avatarUrl,
                verified: client.verified,
                location: client.location,
                totalSpent: client.totalSpent,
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
    const project = await ctx.db
      .query("projects")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    if (!project) return null;
    const client = await ctx.db.get(project.clientId);
    const category = await ctx.db.get(project.categoryId);
    return { ...project, client, category };
  },
});

export const listMine = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user) return [];
    const rows = await ctx.db
      .query("projects")
      .withIndex("by_client", (q) => q.eq("clientId", user._id))
      .collect();
    return await Promise.all(
      rows
        .sort((a, b) => b.createdAt - a.createdAt)
        .map(async (p) => {
          const cat = await ctx.db.get(p.categoryId);
          return { ...p, categoryName: cat?.name ?? "General" };
        }),
    );
  },
});

export const create = mutation({
  args: {
    categoryId: v.id("categories"),
    title: v.string(),
    description: v.string(),
    skills: v.array(v.string()),
    budgetMin: v.number(),
    budgetMax: v.number(),
    budgetType: v.union(v.literal("fixed"), v.literal("hourly")),
    timeline: v.string(),
    experienceLevel: v.optional(
      v.union(v.literal("entry"), v.literal("intermediate"), v.literal("expert")),
    ),
    attachments: v.optional(
      v.array(
        v.object({
          name: v.string(),
          url: v.string(),
          storageId: v.optional(v.id("_storage")),
        }),
      ),
    ),
  },
  handler: async (ctx, args) => {
    const client = await requireRole(ctx, ["client", "admin"]);
    const slug = slugify(args.title);
    const id = await ctx.db.insert("projects", {
      clientId: client._id,
      categoryId: args.categoryId,
      title: args.title.trim(),
      slug,
      description: args.description.trim(),
      skills: args.skills,
      budgetMin: Math.max(0, args.budgetMin),
      budgetMax: Math.max(args.budgetMin, args.budgetMax),
      budgetType: args.budgetType,
      timeline: args.timeline,
      experienceLevel: args.experienceLevel ?? "intermediate",
      attachments: args.attachments ?? [],
      status: "open",
      featured: false,
      proposalCount: 0,
      createdAt: Date.now(),
    });
    await logAudit(ctx, {
      actor: client,
      action: "project.created",
      targetType: "project",
      targetId: id,
      details: `Posted project "${args.title}"`,
    });
    return { id, slug };
  },
});

export const updateStatus = mutation({
  args: {
    id: v.id("projects"),
    status: v.union(
      v.literal("open"),
      v.literal("in_progress"),
      v.literal("completed"),
      v.literal("cancelled"),
      v.literal("disputed"),
    ),
  },
  handler: async (ctx, args) => {
    const user = await requireRole(ctx, ["client", "admin"]);
    const project = await ctx.db.get(args.id);
    if (!project) throw new Error("Project not found");
    if (project.clientId !== user._id && user.role !== "admin") {
      throw new Error("Forbidden");
    }
    await ctx.db.patch(args.id, { status: args.status });
    await logAudit(ctx, {
      actor: user,
      action: "project.status_changed",
      targetType: "project",
      targetId: args.id,
      details: `Set project status to ${args.status}`,
    });
  },
});
