import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  compact?: boolean;
  showTagline?: boolean;
}

/**
 * Official CtrlPass Freelance Marketplace brand logos.
 * - Full horizontal logo: /brand/ctrlpass-logo.jpg
 * - Compact emblem icon: /brand/ctrlpass-icon.jpg
 */
export default function Logo({
  className,
  compact = false,
  showTagline = false,
}: LogoProps) {
  if (compact) {
    return (
      <span className={cn("inline-flex items-center select-none", className)}>
        <img
          src="/brand/ctrlpass-icon.jpg"
          alt="CtrlPass"
          className="h-9 w-9 rounded-xl border border-white/10 object-cover shadow-ctrl-card"
        />
      </span>
    );
  }

  return (
    <span className={cn("inline-flex flex-col select-none", className)}>
      <img
        src="/brand/ctrlpass-logo.jpg"
        alt="CtrlPass"
        className="h-9 w-auto rounded-lg object-cover shadow-ctrl-card sm:h-10"
      />
      {showTagline && (
        <span className="mt-1.5 flex items-center gap-1.5 border-t border-accent/60 pt-1 font-mono text-[8px] font-semibold uppercase tracking-[0.26em] text-neutral-300">
          <span>Hire</span>
          <span className="h-1 w-1 rounded-full bg-accent" />
          <span>Build</span>
          <span className="h-1 w-1 rounded-full bg-accent" />
          <span>Ship</span>
        </span>
      )}
    </span>
  );
}
