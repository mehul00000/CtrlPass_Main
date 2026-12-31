import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-2xl bg-accent-deep/30",
        className,
      )}
      aria-hidden="true"
    />
  );
}

export function CardSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="overflow-hidden rounded-2xl border border-white/10 bg-surface p-5"
        >
          <Skeleton className="aspect-[16/10] w-full rounded-xl" />
          <Skeleton className="mt-4 h-5 w-3/4 rounded-md" />
          <Skeleton className="mt-2 h-4 w-full rounded-md" />
          <Skeleton className="mt-5 h-8 w-1/3 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function StatSkeletonRow() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="rounded-2xl border border-white/10 bg-panel p-6"
        >
          <Skeleton className="h-3 w-24 rounded-md" />
          <Skeleton className="mt-4 h-9 w-32 rounded-md" />
          <Skeleton className="mt-3 h-3 w-20 rounded-md" />
        </div>
      ))}
    </div>
  );
}
