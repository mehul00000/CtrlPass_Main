export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-svh items-center justify-center bg-ink"
    >
      <div className="flex flex-col items-center gap-6">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-accent" />
        <span className="font-mono text-xs uppercase tracking-[0.3em] text-gray-500">
          Loading…
        </span>
      </div>
    </div>
  );
}
