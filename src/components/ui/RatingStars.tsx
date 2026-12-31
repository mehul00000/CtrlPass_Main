import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function RatingStars({
  rating,
  count,
  className,
}: {
  rating: number;
  count?: number;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <Star className="h-3.5 w-3.5 fill-accent-soft text-accent-soft" />
      <span className="text-xs font-semibold text-accent-soft">
        {rating.toFixed(1)}
      </span>
      {typeof count === "number" && (
        <span className="text-xs text-neutral-400">({count})</span>
      )}
    </span>
  );
}
