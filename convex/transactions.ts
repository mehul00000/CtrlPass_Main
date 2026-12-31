import { query } from "./_generated/server";
import { getCurrentUser } from "./lib/auth";

export const listMine = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user) return [];
    const rows = await ctx.db
      .query("transactions")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();
    return rows.sort((a, b) => b.createdAt - a.createdAt);
  },
});

export const earningsSummary = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user) {
      return {
        totalEarnings: 0,
        totalWithdrawn: 0,
        pendingWithdrawals: 0,
        availableBalance: 0,
        escrowPending: 0,
      };
    }

    const withdrawals = await ctx.db
      .query("withdrawals")
      .withIndex("by_freelancer", (q) => q.eq("freelancerId", user._id))
      .collect();
    const totalWithdrawn = withdrawals
      .filter((w) => w.status === "paid")
      .reduce((sum, w) => sum + w.amount, 0);
    const pendingWithdrawals = withdrawals
      .filter(
        (w) =>
          w.status === "pending" ||
          w.status === "approved" ||
          w.status === "processing",
      )
      .reduce((sum, w) => sum + w.amount, 0);

    const activeContracts = await ctx.db
      .query("contracts")
      .withIndex("by_freelancer", (q) => q.eq("freelancerId", user._id))
      .collect();
    const escrowPending = activeContracts
      .filter((c) => c.status === "active" || c.status === "in_review")
      .reduce((sum, c) => sum + c.netAmount, 0);

    return {
      totalEarnings: user.totalEarnings,
      totalWithdrawn,
      pendingWithdrawals,
      availableBalance: Math.max(
        0,
        user.totalEarnings - totalWithdrawn - pendingWithdrawals,
      ),
      escrowPending,
    };
  },
});
