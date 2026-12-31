import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  accent?: boolean;
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = false,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-[1.5rem] border p-5 shadow-ctrl-card transition-all sm:p-6",
        accent
          ? "border-accent/50 bg-gradient-to-br from-accent/25 via-panel to-panel"
          : "border-white/10 bg-panel hover:border-white/20",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-400">
          {label}
        </span>
        <span
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
            accent
              ? "bg-accent text-white"
              : "bg-white/5 text-accent-soft",
          )}
        >
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <div className="mt-4 font-display text-3xl font-bold tracking-tight text-white">
        {value}
      </div>
      {hint && <p className="mt-1.5 text-xs text-neutral-400">{hint}</p>}
    </div>
  );
}
