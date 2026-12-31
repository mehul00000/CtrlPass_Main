import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import {
  getCommissionRate,
  getCurrentUser,
  logAudit,
  notify,
  requireUser,
} from "./lib/auth";

export const createFromService = mutation({
  args: {
    serviceId: v.id("services"),
    packageName: v.string(),
    requirements: v.string(),
  },
  handler: async (ctx, args) => {
    const client = await requireUser(ctx);
    const service = await ctx.db.get(args.serviceId);
    if (!service) throw new Error("Service not found");
    if (service.freelancerId === client._id) {
      throw new Error("You cannot order your own service.");
    }

    const pkg =
      service.packages.find((p: any) => p.name === args.packageName) ??
      service.packages[0] ?? {
        name: "Standard",
        price: service.price,
        deliveryDays: service.deliveryDays,
      };

    const rate = await getCommissionRate(ctx);
    const amount = pkg.price;
    const platformFee = Math.round(((amount * rate) / 100) * 100) / 100;
    const netAmount = Math.round((amount - platformFee) * 100) / 100;
    const dueDate = Date.now() + pkg.deliveryDays * 86400000;

    const contractId = await ctx.db.insert("contracts", {
      serviceId: service._id,
      clientId: client._id,
      freelancerId: service.freelancerId,
      title: `${service.title} (${pkg.name})`,
      description: args.requirements,
      type: "service",
      amount,
      platformFee,
      netAmount,
      status: "active",
      deliveryDueAt: dueDate,
      createdAt: Date.now(),
    });

    const orderId = await ctx.db.insert("orders", {
      contractId,
      serviceId: service._id,
      clientId: client._id,
      freelancerId: service.freelancerId,
      title: service.title,
      packageName: pkg.name,
      amount,
      platformFee,
      netAmount,
      requirements: args.requirements,
      attachments: [],
      status: "in_progress",
      dueDate,
      createdAt: Date.now(),
    });

    await ctx.db.patch(service._id, {
      orderCount: service.orderCount + 1,
    });

    await ctx.db.insert("transactions", {
      userId: client._id,
      contractId,
      orderId,
      type: "payment",
      amount,
      fee: platformFee,
      netAmount,
      status: "completed",
      description: `Order placed: "${service.title}" (${pkg.name})`,
      method: "Card / Escrow",
      createdAt: Date.now(),
    });

    await ctx.db.patch(client._id, {
      totalSpent: client.totalSpent + amount,
    });

    await ctx.db.insert("conversations", {
      participantIds: [client._id, service.freelancerId],
      title: service.title,
      contractId,
      lastMessage: `New order placed for "${service.title}"`,
      lastMessageAt: Date.now(),
      createdAt: Date.now(),
    });

    await notify(ctx, {
      userId: service.freelancerId,
      type: "order_received",
      title: "New service order!",
      message: `${client.name} ordered "${service.title}" (${pkg.name}) — ₹${amount}.`,
      link: `/freelancer/orders`,
    });

    await logAudit(ctx, {
      actor: client,
      action: "order.created",
      targetType: "order",
      targetId: orderId,
      details: `Ordered "${service.title}" (${pkg.name}) for ₹${amount}`,
    });

    return orderId;
  },
});

export const listMine = query({
  args: { role: v.optional(v.union(v.literal("client"), v.literal("freelancer"))) },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) return [];
    const mode = args.role ?? (user.role === "freelancer" ? "freelancer" : "client");
    const rows =
      mode === "freelancer"
        ? await ctx.db
            .query("orders")
            .withIndex("by_freelancer", (q) => q.eq("freelancerId", user._id))
            .collect()
        : await ctx.db
            .query("orders")
            .withIndex("by_client", (q) => q.eq("clientId", user._id))
            .collect();

    return await Promise.all(
      rows
        .sort((a, b) => b.createdAt - a.createdAt)
        .map(async (o) => {
          const client = await ctx.db.get(o.clientId);
          const freelancer = await ctx.db.get(o.freelancerId);
          return {
            ...o,
            clientName: client?.name ?? "Client",
            freelancerName: freelancer?.name ?? "Freelancer",
          };
        }),
    );
  },
});

export const deliver = mutation({
  args: { id: v.id("orders"), deliveryNote: v.string() },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const order = await ctx.db.get(args.id);
    if (!order) throw new Error("Order not found");
    if (order.freelancerId !== user._id && user.role !== "admin") {
      throw new Error("Forbidden");
    }
    await ctx.db.patch(order._id, {
      status: "delivered",
      deliveryNote: args.deliveryNote,
    });
    await notify(ctx, {
      userId: order.clientId,
      type: "order_delivered",
      title: "Order delivered!",
      message: `${user.name} delivered "${order.title}". Review and approve.`,
      link: `/client/orders`,
    });
  },
});

export const acceptDelivery = mutation({
  args: { id: v.id("orders") },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const order = await ctx.db.get(args.id);
    if (!order) throw new Error("Order not found");
    if (order.clientId !== user._id && user.role !== "admin") {
      throw new Error("Forbidden");
    }
    if (order.status === "completed") return;

    await ctx.db.patch(order._id, { status: "completed" });
    await ctx.db.patch(order.contractId, {
      status: "completed",
      completedAt: Date.now(),
    });

    const freelancer = await ctx.db.get(order.freelancerId);
    if (freelancer) {
      await ctx.db.patch(freelancer._id, {
        totalEarnings: freelancer.totalEarnings + order.netAmount,
        completedProjects: freelancer.completedProjects + 1,
      });
    }

    await ctx.db.insert("transactions", {
      userId: order.freelancerId,
      contractId: order.contractId,
      orderId: order._id,
      type: "earning",
      amount: order.amount,
      fee: order.platformFee,
      netAmount: order.netAmount,
      status: "completed",
      description: `Order completed: "${order.title}"`,
      createdAt: Date.now(),
    });

    await ctx.db.insert("transactions", {
      userId: order.clientId,
      contractId: order.contractId,
      orderId: order._id,
      type: "commission",
      amount: order.platformFee,
      fee: 0,
      netAmount: order.platformFee,
      status: "completed",
      description: `Platform commission on "${order.title}"`,
      createdAt: Date.now(),
    });

    await notify(ctx, {
      userId: order.freelancerId,
      type: "order_completed",
      title: "Order completed & paid!",
      message: `₹${order.netAmount} has been added to your available earnings.`,
      link: `/freelancer/earnings`,
    });
  },
});

export const requestRevision = mutation({
  args: { id: v.id("orders"), note: v.string() },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const order = await ctx.db.get(args.id);
    if (!order) throw new Error("Order not found");
    if (order.clientId !== user._id && user.role !== "admin") {
      throw new Error("Forbidden");
    }
    await ctx.db.patch(order._id, {
      status: "revision_requested",
      deliveryNote: args.note,
    });
    await notify(ctx, {
      userId: order.freelancerId,
      type: "revision_requested",
      title: "Revision requested on order",
      message: `${user.name} requested a revision on "${order.title}".`,
      link: `/freelancer/orders`,
    });
  },
});
