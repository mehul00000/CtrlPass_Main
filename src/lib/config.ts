import { ConvexHttpClient } from "convex/browser";

export const isClerkConfigured = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
    !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY.includes("...") &&
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY.startsWith("pk_"),
);

export const isConvexConfigured = Boolean(
  process.env.NEXT_PUBLIC_CONVEX_URL &&
    !process.env.NEXT_PUBLIC_CONVEX_URL.includes("your-deployment") &&
    process.env.NEXT_PUBLIC_CONVEX_URL.startsWith("http"),
);

export function getServerConvexClient() {
  if (!isConvexConfigured) return null;
  return new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);
}

export function formatCurrency(amount: number, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export function formatDate(timestamp: number) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(timestamp));
}

export function timeAgo(timestamp: number) {
  const diff = Math.max(0, Date.now() - timestamp);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(timestamp);
}
