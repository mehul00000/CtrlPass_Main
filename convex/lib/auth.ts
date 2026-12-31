import type { MutationCtx, QueryCtx } from "../_generated/server";
import type { Doc, Id } from "../_generated/dataModel";

export const ADMIN_EMAILS = new Set(["mehulsharma31253@gmail.com"]);

export function isAdminEmail(email?: string | null): boolean {
  return Boolean(email && ADMIN_EMAILS.has(email.trim().toLowerCase()));
}

export async function getCurrentUser(
  ctx: QueryCtx | MutationCtx,
): Promise<Doc<"users"> | null> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) return null;
  const user = await ctx.db
    .query("users")
    .withIndex("by_clerkId", (q: any) => q.eq("clerkId", identity.subject))
    .unique();
  return user ?? null;
}

export async function requireUser(
  ctx: QueryCtx | MutationCtx,
): Promise<Doc<"users">> {
  const user = await getCurrentUser(ctx);
  if (!user) {
    throw new Error("Authentication required. Please sign in.");
  }
  if (user.suspended) {
    throw new Error("Your account is currently suspended.");
  }
  return user;
}

export async function requireRole(
  ctx: QueryCtx | MutationCtx,
  allowed: Array<Doc<"users">["role"]>,
): Promise<Doc<"users">> {
  const user = await requireUser(ctx);
  if (!allowed.includes(user.role)) {
    throw new Error(
      `Forbidden: requires role ${allowed.join(" or ")}.`,
    );
  }
  return user;
}

export async function getCommissionRate(
  ctx: QueryCtx | MutationCtx,
): Promise<number> {
  const setting = await ctx.db
    .query("platformSettings")
    .withIndex("by_key", (q: any) => q.eq("key", "commissionRate"))
    .unique();
  const parsed = setting ? Number(setting.value) : 10;
  return Number.isFinite(parsed) && parsed >= 0 && parsed <= 50 ? parsed : 10;
}

export async function notify(
  ctx: MutationCtx,
  args: {
    userId: Id<"users">;
    type: string;
    title: string;
    message: string;
    link?: string;
  },
) {
  await ctx.db.insert("notifications", {
    ...args,
    read: false,
    createdAt: Date.now(),
  });
}

export async function logAudit(
  ctx: MutationCtx,
  args: {
    actor?: Doc<"users"> | null;
    action: string;
    targetType: string;
    targetId?: string;
    details: string;
  },
) {
  await ctx.db.insert("auditLogs", {
    actorId: args.actor?._id,
    actorName: args.actor?.name ?? "System",
    action: args.action,
    targetType: args.targetType,
    targetId: args.targetId,
    details: args.details,
    createdAt: Date.now(),
  });
}

export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) +
    "-" +
    Math.random().toString(36).slice(2, 6)
  );
}
