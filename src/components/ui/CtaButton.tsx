"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Magnetic from "@/components/motion/Magnetic";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

interface CtaButtonProps {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  className?: string;
  event?: "CTA_CLICK" | "START_PROJECT_CLICK";
  magnetic?: boolean;
}

const styles = {
  primary:
    "bg-accent text-black hover:bg-accent-soft border border-accent-soft/0 hover:border-accent-soft",
  secondary:
    "border border-white/25 text-white hover:border-accent-soft/70 hover:text-accent-soft backdrop-blur-sm",
  ghost:
    "text-white/70 hover:text-accent-soft border border-transparent",
} as const;

export default function CtaButton({
  href,
  children,
  variant = "primary",
  className,
  event,
  magnetic = true,
}: CtaButtonProps) {
  const handleClick = () => {
    if (event) track(event, { href });
  };

  const button = (
    <Link
      href={href}
      onClick={handleClick}
      className={cn(
        "group inline-flex items-center gap-3 rounded-full px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.2em] transition-colors duration-500",
        styles[variant],
        className,
      )}
    >
      {children}
      <ArrowRight
        size={16}
        className="transition-transform duration-300 group-hover:translate-x-1.5"
      />
    </Link>
  );

  return magnetic ? <Magnetic>{button}</Magnetic> : button;
}
