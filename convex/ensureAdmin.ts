import { v } from "convex/values";
import { mutation } from "./_generated/server";

/**
 * Ensures mehulsharma31253@gmail.com exists in Convex users table with role: "admin"
 * and sets platformSettings.supportEmail.
 */
export const ensureAdminEmail = mutation({
  args: {
    clerkId: v.optional(v.string()),
    name: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const adminEmail = "mehulsharma31253@gmail.com";

    // Update supportEmail setting
    const existingSetting = await ctx.db
      .query("platformSettings")
      .withIndex("by_key", (q) => q.eq("key", "supportEmail"))
      .unique();
    if (existingSetting) {
      await ctx.db.patch(existingSetting._id, {
        value: adminEmail,
        updatedAt: Date.now(),
      });
    } else {
      await ctx.db.insert("platformSettings", {
        key: "supportEmail",
        value: adminEmail,
        updatedAt: Date.now(),
      });
    }

    // Find existing user by email or clerkId
    let user = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", adminEmail))
      .unique();

    if (!user && args.clerkId) {
      user = await ctx.db
        .query("users")
        .withIndex("by_clerkId", (q) => q.eq("clerkId", args.clerkId!))
        .unique();
    }

    if (user) {
      await ctx.db.patch(user._id, {
        clerkId: args.clerkId ?? user.clerkId,
        email: adminEmail,
        name: args.name ?? user.name,
        avatarUrl: args.avatarUrl ?? user.avatarUrl,
        role: "admin",
        onboarded: true,
        verified: true,
        suspended: false,
      });
      return { status: "promoted_existing_user", email: adminEmail, userId: user._id, role: "admin" };
    }

    if (args.clerkId) {
      const userId = await ctx.db.insert("users", {
        clerkId: args.clerkId,
        email: adminEmail,
        name: args.name ?? "Mehul Sharma",
        avatarUrl: args.avatarUrl,
        role: "admin",
        onboarded: true,
        suspended: false,
        verified: true,
        skills: [],
        languages: ["English", "Hindi"],
        availability: "available",
        responseTime: "< 1 hour",
        rating: 0,
        reviewCount: 0,
        completedProjects: 0,
        totalEarnings: 0,
        totalSpent: 0,
        portfolio: [],
        createdAt: Date.now(),
      });
      return { status: "created_admin_user", email: adminEmail, userId, role: "admin" };
    }

    return {
      status: "support_email_updated_and_auto_admin_ready",
      email: adminEmail,
    };
  },
});
