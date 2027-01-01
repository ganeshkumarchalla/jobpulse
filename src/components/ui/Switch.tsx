"use client";

import * as React from "react";

interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  ariaLabel?: string;
  size?: "sm" | "md" | "lg";
}

export function Switch({
  checked,
  onCheckedChange,
  disabled = false,
  ariaLabel,
  size = "md",
}: SwitchProps) {
  const trackSize =
    size === "lg"
      ? "h-7 w-12"
      : size === "sm"
        ? "h-5 w-9"
        : "h-6 w-11";
  const thumbSize =
    size === "lg"
      ? "h-5.5 w-5.5"
      : size === "sm"
        ? "h-3.5 w-3.5"
        : "h-4.5 w-4.5";
  const translate =
    size === "lg"
      ? checked
        ? "translate-x-5.5"
        : "translate-x-0.5"
      : size === "sm"
        ? checked
          ? "translate-x-4.5"
          : "translate-x-0.5"
        : checked
          ? "translate-x-5"
          : "translate-x-0.5";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={`apple-press relative inline-flex shrink-0 items-center rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A66C2]/40 focus-visible:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${trackSize} ${
        checked
          ? "bg-[#0A66C2] border-[#0A66C2]"
          : "bg-zinc-200/90 dark:bg-white/15 border-zinc-300/80 dark:border-white/20"
      }`}
    >
      <span
        className={`pointer-events-none inline-block rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.18)] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${thumbSize} ${translate}`}
      />
    </button>
  );
}
