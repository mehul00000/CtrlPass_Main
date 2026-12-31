import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { logAudit, requireRole } from "./lib/auth";

export const list = query({
  args: { includeInactive: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("categories")
      .withIndex("by_order")
      .collect();
    const filtered = args.includeInactive ? rows : rows.filter((c) => c.active);

    const services = await ctx.db.query("services").collect();
    const projects = await ctx.db.query("projects").collect();

    return filtered.map((cat) => ({
      ...cat,
      serviceCount: services.filter(
        (s) => s.categoryId === cat._id && s.status === "active",
      ).length,
      projectCount: projects.filter(
        (p) => p.categoryId === cat._id && p.status !== "cancelled",
      ).length,
      openProjectCount: projects.filter(
        (p) => p.categoryId === cat._id && p.status === "open",
      ).length,
    }));
  },
});

export const getBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("categories")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    slug: v.string(),
    description: v.string(),
    icon: v.string(),
    order: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const admin = await requireRole(ctx, ["admin"]);
    const id = await ctx.db.insert("categories", {
      ...args,
      order: args.order ?? 99,
      active: true,
    });
    await logAudit(ctx, {
      actor: admin,
      action: "category.created",
      targetType: "category",
      targetId: id,
      details: `Created category ${args.name}`,
    });
    return id;
  },
});

export const update = mutation({
  args: {
    id: v.id("categories"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    icon: v.optional(v.string()),
    order: v.optional(v.number()),
    active: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const admin = await requireRole(ctx, ["admin"]);
    const { id, ...rest } = args;
    const patch: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(rest)) {
      if (val !== undefined) patch[k] = val;
    }
    await ctx.db.patch(id, patch);
    await logAudit(ctx, {
      actor: admin,
      action: "category.updated",
      targetType: "category",
      targetId: id,
      details: `Updated category ${args.name ?? id}`,
    });
  },
});

export const remove = mutation({
  args: { id: v.id("categories") },
  handler: async (ctx, args) => {
    const admin = await requireRole(ctx, ["admin"]);
    await ctx.db.delete(args.id);
    await logAudit(ctx, {
      actor: admin,
      action: "category.deleted",
      targetType: "category",
      targetId: args.id,
      details: `Deleted category ${args.id}`,
    });
  },
});
