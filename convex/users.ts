import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getCurrentUser, isAdminEmail, logAudit, requireUser } from "./lib/auth";

export const me = query({
  args: {},
  handler: async (ctx) => {
    return await getCurrentUser(ctx);
  },
});

export const syncFromClerk = mutation({
  args: {
    email: v.string(),
    name: v.string(),
    avatarUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    const adminMatch = isAdminEmail(args.email);

    if (existing) {
      await ctx.db.patch(existing._id, {
        email: args.email || existing.email,
        name: args.name || existing.name,
        avatarUrl: args.avatarUrl ?? existing.avatarUrl,
        ...(adminMatch && existing.role !== "admin" ? { role: "admin" as const, onboarded: true, verified: true } : {}),
      });
      return existing._id;
    }

    const userId = await ctx.db.insert("users", {
      clerkId: identity.subject,
      email: args.email,
      name: args.name || "CtrlPass Member",
      avatarUrl: args.avatarUrl,
      role: adminMatch ? "admin" : "client",
      onboarded: adminMatch,
      suspended: false,
      verified: adminMatch,
      skills: [],
      languages: ["English"],
      availability: "available",
      responseTime: "< 2 hours",
      rating: 0,
      reviewCount: 0,
      completedProjects: 0,
      totalEarnings: 0,
      totalSpent: 0,
      portfolio: [],
      createdAt: Date.now(),
    });

    await logAudit(ctx, {
      action: "user.registered",
      targetType: "user",
      targetId: userId,
      details: `Registered ${args.email}`,
    });

    return userId;
  },
});

export const completeOnboarding = mutation({
  args: {
    role: v.union(v.literal("client"), v.literal("freelancer")),
    name: v.string(),
    headline: v.optional(v.string()),
    bio: v.optional(v.string()),
    company: v.optional(v.string()),
    location: v.optional(v.string()),
    skills: v.array(v.string()),
    languages: v.optional(v.array(v.string())),
    hourlyRate: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const nextRole =
      user.role === "admin" || isAdminEmail(user.email) ? "admin" : args.role;
    await ctx.db.patch(user._id, {
      role: nextRole,
      onboarded: true,
      name: args.name.trim() || user.name,
      headline: args.headline?.trim(),
      bio: args.bio?.trim(),
      company: args.company?.trim(),
      location: args.location?.trim(),
      skills: args.skills,
      languages: args.languages?.length ? args.languages : user.languages,
      hourlyRate: args.hourlyRate,
    });

    await logAudit(ctx, {
      actor: user,
      action: "user.onboarded",
      targetType: "user",
      targetId: user._id,
      details: `Completed onboarding as ${nextRole}`,
    });
    return user._id;
  },
});

export const updateProfile = mutation({
  args: {
    name: v.optional(v.string()),
    headline: v.optional(v.string()),
    bio: v.optional(v.string()),
    company: v.optional(v.string()),
    location: v.optional(v.string()),
    skills: v.optional(v.array(v.string())),
    languages: v.optional(v.array(v.string())),
    hourlyRate: v.optional(v.number()),
    availability: v.optional(
      v.union(v.literal("available"), v.literal("busy"), v.literal("offline")),
    ),
    responseTime: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const patch: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(args)) {
      if (val !== undefined) patch[k] = val;
    }
    await ctx.db.patch(user._id, patch);
    return await ctx.db.get(user._id);
  },
});

export const addPortfolioItem = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    imageUrl: v.string(),
    projectUrl: v.optional(v.string()),
    tags: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const item = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ...args,
    };
    await ctx.db.patch(user._id, {
      portfolio: [item, ...user.portfolio],
    });
    return item;
  },
});

export const removePortfolioItem = mutation({
  args: { id: v.string() },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    await ctx.db.patch(user._id, {
      portfolio: user.portfolio.filter((p: any) => p.id !== args.id),
    });
  },
});

export const listFreelancers = query({
  args: {
    search: v.optional(v.string()),
    skill: v.optional(v.string()),
    availability: v.optional(v.string()),
    minRate: v.optional(v.number()),
    maxRate: v.optional(v.number()),
    sort: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let users = await ctx.db
      .query("users")
      .withIndex("by_role", (q) => q.eq("role", "freelancer"))
      .collect();

    users = users.filter((u) => !u.suspended);

    if (args.search?.trim()) {
      const s = args.search.toLowerCase();
      users = users.filter(
        (u) =>
          u.name.toLowerCase().includes(s) ||
          (u.headline ?? "").toLowerCase().includes(s) ||
          (u.bio ?? "").toLowerCase().includes(s) ||
          u.skills.some((sk: string) => sk.toLowerCase().includes(s)),
      );
    }
    if (args.skill?.trim()) {
      const sk = args.skill.toLowerCase();
      users = users.filter((u) =>
        u.skills.some((item: string) => item.toLowerCase().includes(sk)),
      );
    }
    if (args.availability && args.availability !== "all") {
      users = users.filter((u) => u.availability === args.availability);
    }
    if (args.minRate !== undefined) {
      users = users.filter((u) => (u.hourlyRate ?? 0) >= args.minRate!);
    }
    if (args.maxRate !== undefined) {
      users = users.filter((u) => (u.hourlyRate ?? 999999) <= args.maxRate!);
    }

    switch (args.sort) {
      case "rate_asc":
        users.sort((a, b) => (a.hourlyRate ?? 0) - (b.hourlyRate ?? 0));
        break;
      case "rate_desc":
        users.sort((a, b) => (b.hourlyRate ?? 0) - (a.hourlyRate ?? 0));
        break;
      case "completed":
        users.sort((a, b) => b.completedProjects - a.completedProjects);
        break;
      default:
        users.sort((a, b) => b.rating - a.rating || b.completedProjects - a.completedProjects);
    }

    return args.limit ? users.slice(0, args.limit) : users;
  },
});

export const getPublicProfile = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user || user.suspended) return null;
    const services = await ctx.db
      .query("services")
      .withIndex("by_freelancer", (q) => q.eq("freelancerId", user._id))
      .collect();
    const reviews = await ctx.db
      .query("reviews")
      .withIndex("by_target", (q) => q.eq("targetId", user._id))
      .collect();
    const enrichedReviews = await Promise.all(
      reviews.map(async (r) => {
        const author = await ctx.db.get(r.authorId);
        return {
          ...r,
          authorName: author?.name ?? "Verified User",
          authorAvatar: author?.avatarUrl,
        };
      }),
    );
    return {
      ...user,
      services: services.filter((s) => s.status === "active"),
      reviews: enrichedReviews.sort((a, b) => b.createdAt - a.createdAt),
    };
  },
});

export const toggleSavedFreelancer = mutation({
  args: { freelancerId: v.id("users") },
  handler: async (ctx, args) => {
    const client = await requireUser(ctx);
    const existing = await ctx.db
      .query("savedFreelancers")
      .withIndex("by_pair", (q: any) =>
        q.eq("clientId", client._id).eq("freelancerId", args.freelancerId),
      )
      .unique();
    if (existing) {
      await ctx.db.delete(existing._id);
      return { saved: false };
    }
    await ctx.db.insert("savedFreelancers", {
      clientId: client._id,
      freelancerId: args.freelancerId,
      createdAt: Date.now(),
    });
    return { saved: true };
  },
});

export const listSavedFreelancers = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user) return [];
    const saved = await ctx.db
      .query("savedFreelancers")
      .withIndex("by_client", (q) => q.eq("clientId", user._id))
      .collect();
    const profiles = await Promise.all(
      saved.map((s) => ctx.db.get(s.freelancerId)),
    );
    return profiles.filter((p): p is NonNullable<typeof p> => p !== null);
  },
});
