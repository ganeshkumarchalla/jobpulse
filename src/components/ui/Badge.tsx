import * as React from "react";

export type BadgeVariant =
  | "emerald"
  | "amber"
  | "rose"
  | "indigo"
  | "linkedin"
  | "neutral";

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  emerald:
    "bg-zinc-100 dark:bg-white/[0.08] text-[#09090B] dark:text-zinc-100 border-zinc-200/80 dark:border-white/15",
  amber:
    "bg-amber-50/70 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-200/80 dark:border-amber-500/20",
  rose:
    "bg-rose-50/80 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-500/20",
  indigo:
    "bg-indigo-50/70 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-200/80 dark:border-indigo-500/20",
  linkedin:
    "bg-[#0A66C2]/10 dark:bg-[#0A66C2]/20 text-[#0A66C2] dark:text-[#60A5FA] border-[#0A66C2]/20 dark:border-[#0A66C2]/35",
  neutral:
    "bg-zinc-100 dark:bg-white/[0.06] text-[#52525B] dark:text-zinc-300 border-zinc-200/80 dark:border-white/10",
};

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  pulseDot?: boolean;
}

export function Badge({
  variant = "neutral",
  pulseDot: _pulseDot = false,
  className = "",
  children,
  ...props
}: BadgeProps) {
  void _pulseDot;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap ${BADGE_CLASSES[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
