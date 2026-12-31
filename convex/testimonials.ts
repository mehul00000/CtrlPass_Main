import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { logAudit, requireRole } from "./lib/auth";

export const listPublic = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db
      .query("testimonials")
      .withIndex("by_createdAt")
      .order("desc")
      .collect();
    return rows;
  },
});

export const create = mutation({
  args: {
    quote: v.string(),
    name: v.string(),
    role: v.string(),
    company: v.string(),
  },
  handler: async (ctx, args) => {
    const admin = await requireRole(ctx, ["admin"]);
    const cleanName = args.name.trim();
    const parts = cleanName.split(/\s+/).filter(Boolean);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
        : cleanName.slice(0, 2).toUpperCase();

    const id = await ctx.db.insert("testimonials", {
      quote: args.quote.trim(),
      name: cleanName,
      role: args.role.trim(),
      company: args.company.trim(),
      initials,
      createdAt: Date.now(),
    });

    await logAudit(ctx, {
      actor: admin,
      action: "testimonial.created",
      targetType: "testimonial",
      targetId: id,
      details: `Added testimonial from ${cleanName}`,
    });
    return id;
  },
});

export const remove = mutation({
  args: { id: v.id("testimonials") },
  handler: async (ctx, args) => {
    const admin = await requireRole(ctx, ["admin"]);
    await ctx.db.delete(args.id);
    await logAudit(ctx, {
      actor: admin,
      action: "testimonial.deleted",
      targetType: "testimonial",
      targetId: args.id,
      details: "Removed testimonial",
    });
  },
});
