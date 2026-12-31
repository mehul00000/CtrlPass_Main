"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg" | "icon";
  loading?: boolean;
}

const variantStyles = {
  primary:
    "bg-accent text-white hover:bg-accent-hover hover:shadow-ctrl-glow border border-transparent",
  secondary:
    "bg-white/10 text-white hover:bg-accent-soft hover:text-ink backdrop-blur-sm border border-white/10",
  outline:
    "bg-transparent text-white border border-white/20 hover:border-accent-soft/70 hover:text-accent-soft",
  ghost:
    "bg-transparent text-neutral-300 hover:bg-white/5 hover:text-white border border-transparent",
  danger:
    "bg-red-600/20 text-red-300 border border-red-500/40 hover:bg-red-600 hover:text-white",
} as const;

const sizeStyles = {
  sm: "h-9 px-4 text-xs rounded-full gap-1.5",
  md: "h-11 px-6 text-sm rounded-full gap-2",
  lg: "h-13 px-8 text-sm rounded-full gap-2.5",
  icon: "h-10 w-10 rounded-full p-0",
} as const;

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      disabled,
      children,
      ...props
    },
    ref,
  ) => (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center font-semibold tracking-tight transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50",
        variantStyles[variant],
        sizeStyles[size],
        className,
      )}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  ),
);
Button.displayName = "Button";
