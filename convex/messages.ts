import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getCurrentUser, notify, requireUser } from "./lib/auth";

export const listConversations = query({
  args: {},
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user) return [];
    const all = await ctx.db
      .query("conversations")
      .withIndex("by_lastMessageAt")
      .order("desc")
      .collect();
    const mine = all.filter((c) => c.participantIds.includes(user._id));

    return await Promise.all(
      mine.map(async (conv) => {
        const otherId = conv.participantIds.find((id: string) => id !== user._id);
        const other = otherId ? await ctx.db.get(otherId) : null;
        return {
          ...conv,
          otherUser: other
            ? {
                _id: other._id,
                name: other.name,
                avatarUrl: other.avatarUrl,
                headline: other.headline,
                role: other.role,
              }
            : null,
        };
      }),
    );
  },
});

export const getOrCreateConversation = mutation({
  args: {
    participantId: v.id("users"),
    title: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const all = await ctx.db.query("conversations").collect();
    const existing = all.find(
      (c) =>
        c.participantIds.includes(user._id) &&
        c.participantIds.includes(args.participantId),
    );
    if (existing) return existing._id;

    return await ctx.db.insert("conversations", {
      participantIds: [user._id, args.participantId],
      title: args.title,
      lastMessage: "Conversation started",
      lastMessageAt: Date.now(),
      createdAt: Date.now(),
    });
  },
});

export const listMessages = query({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) return [];
    const conv = await ctx.db.get(args.conversationId);
    if (!conv || (!conv.participantIds.includes(user._id) && user.role !== "admin")) {
      return [];
    }
    const msgs = await ctx.db
      .query("messages")
      .withIndex("by_conversation", (q) =>
        q.eq("conversationId", args.conversationId),
      )
      .collect();
    return await Promise.all(
      msgs.map(async (m) => {
        const sender = await ctx.db.get(m.senderId);
        return {
          ...m,
          senderName: sender?.name ?? "User",
          senderAvatar: sender?.avatarUrl,
        };
      }),
    );
  },
});

export const send = mutation({
  args: {
    conversationId: v.id("conversations"),
    body: v.string(),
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
    const user = await requireUser(ctx);
    const conv = await ctx.db.get(args.conversationId);
    if (!conv) throw new Error("Conversation not found");
    if (!conv.participantIds.includes(user._id) && user.role !== "admin") {
      throw new Error("Forbidden");
    }

    const body = args.body.trim();
    if (!body && !(args.attachments?.length)) {
      throw new Error("Message cannot be empty.");
    }

    const id = await ctx.db.insert("messages", {
      conversationId: args.conversationId,
      senderId: user._id,
      body,
      attachments: args.attachments ?? [],
      readBy: [user._id],
      createdAt: Date.now(),
    });

    await ctx.db.patch(conv._id, {
      lastMessage: body || "Sent an attachment",
      lastMessageAt: Date.now(),
    });

    for (const participantId of conv.participantIds) {
      if (participantId !== user._id) {
        const target = await ctx.db.get(participantId);
        await notify(ctx, {
          userId: participantId,
          type: "message",
          title: `New message from ${user.name}`,
          message: body.slice(0, 120) || "Sent a file attachment",
          link:
            target?.role === "freelancer"
              ? "/freelancer/messages"
              : "/client/messages",
        });
      }
    }

    return id;
  },
});
