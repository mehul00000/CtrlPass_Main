import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "brand" | "peach" | "success" | "warning" | "danger" | "neutral" | "glass";
}

const styles = {
  brand: "bg-accent text-white border border-accent/60",
  peach: "bg-accent-soft/15 text-accent-soft border border-accent-soft/35",
  success: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/35",
  warning: "bg-amber-500/15 text-amber-300 border border-amber-500/35",
  danger: "bg-red-500/15 text-red-300 border border-red-500/35",
  neutral: "bg-white/5 text-neutral-300 border border-white/15",
  glass: "bg-ink/85 text-accent-soft border border-white/10 backdrop-blur-sm",
} as const;

export function Badge({
  className,
  variant = "neutral",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em]",
        styles[variant],
        className,
      )}
      {...props}
    />
  );
}

export function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  const map: Record<string, BadgeProps["variant"]> = {
    active: "success",
    open: "success",
    completed: "success",
    approved: "success",
    paid: "success",
    delivered: "peach",
    in_progress: "peach",
    in_review: "peach",
    shortlisted: "peach",
    funded: "peach",
    submitted: "warning",
    pending: "warning",
    processing: "warning",
    revision_requested: "warning",
    under_review: "warning",
    paused: "neutral",
    draft: "neutral",
    withdrawn: "neutral",
    dismissed: "neutral",
    cancelled: "danger",
    rejected: "danger",
    disputed: "danger",
    failed: "danger",
    resolved_client: "success",
    resolved_freelancer: "success",
  };
  return (
    <Badge variant={map[normalized] ?? "neutral"}>
      {status.replaceAll("_", " ")}
    </Badge>
  );
}
