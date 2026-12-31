import { query } from "./_generated/server";

/**
 * Public real-time marketplace stats displayed in the hero section.
 * Computed directly from live database tables.
 */
export const stats = query({
  args: {},
  handler: async (ctx) => {
    const [users, orders, contracts, projects, transactions] = await Promise.all([
      ctx.db.query("users").collect(),
      ctx.db.query("orders").collect(),
      ctx.db.query("contracts").collect(),
      ctx.db.query("projects").collect(),
      ctx.db.query("transactions").collect(),
    ]);

    const freelancersCount = users.filter(
      (u) => u.role === "freelancer" && !u.suspended,
    ).length;

    const completedOrders = orders.filter((o) => o.status === "completed").length;
    const activeOrDoneOrders = orders.filter((o) => o.status !== "cancelled").length;
    const completedContracts = contracts.filter(
      (c) => c.status === "completed",
    ).length;
    const activeOrDoneContracts = contracts.filter(
      (c) => c.status !== "cancelled",
    ).length;
    const completedProjects = projects.filter((p) => p.status === "completed").length;
    const activeOrDoneProjects = projects.filter((p) => p.status !== "cancelled").length;

    const totalWork = activeOrDoneOrders + activeOrDoneContracts + activeOrDoneProjects;
    const completedWork = completedOrders + completedContracts + completedProjects;
    const onTimeDeliveryPct =
      totalWork > 0 ? Math.round((completedWork / totalWork) * 1000) / 10 : 100;

    const totalPaidEscrow = transactions
      .filter((t) => t.type === "payment" && t.status === "completed")
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      freelancersCount,
      completedCount: completedWork,
      onTimeDeliveryPct,
      totalPaidEscrow,
    };
  },
});
