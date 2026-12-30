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
    "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/25",
  amber:
    "bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/25",
  rose:
    "bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-500/25",
  indigo:
    "bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/25",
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
  pulseDot = false,
  className = "",
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap ${BADGE_CLASSES[variant]} ${className}`}
      {...props}
    >
      {pulseDot && (
        <span className="relative flex h-1.5 w-1.5 shrink-0">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
        </span>
      )}
      {children}
    </span>
  );
}
