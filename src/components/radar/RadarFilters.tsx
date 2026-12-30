"use client";

import * as React from "react";
import { Search } from "lucide-react";
import { PlatformSource } from "@/types/automator";

export type PlatformFilter = "All" | PlatformSource;

export interface RadarFilterState {
  search: string;
  platform: PlatformFilter;
  onlyWithInterviewDate: boolean;
  onlyClosingSoon: boolean;
  onlyRemote: boolean;
}

const PLATFORM_CHIPS: {
  label: PlatformFilter;
  dotColor: string;
}[] = [
  { label: "All", dotColor: "bg-zinc-400" },
  { label: "LinkedIn", dotColor: "bg-[#0A66C2]" },
  { label: "Internshala", dotColor: "bg-sky-500" },
  { label: "Naukri", dotColor: "bg-indigo-500" },
  { label: "Direct ATS", dotColor: "bg-emerald-500" },
];

interface RadarFiltersProps {
  filters: RadarFilterState;
  onChange: (next: RadarFilterState) => void;
}

export function RadarFilters({ filters, onChange }: RadarFiltersProps) {
  return (
    <div
      style={{ "--stagger": 1 } as React.CSSProperties}
      className="stagger-in bg-white dark:bg-[#111114] border border-zinc-200/80 dark:border-white/[0.09] rounded-2xl p-4 shadow-xs space-y-3.5"
    >
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="Filter by role, company, or skill (e.g., Python, Razorpay, Next.js)..."
            aria-label="Search jobs"
            className="w-full h-9 pl-9 pr-3.5 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-[#09090B]/60 text-xs sm:text-sm text-[#09090B] dark:text-zinc-100 placeholder:text-[#71717A] focus:bg-white dark:focus:bg-[#09090B] focus:outline-none focus:ring-2 focus:ring-[#0A66C2]/25 focus:border-[#0A66C2] transition-colors"
          />
        </div>

        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Filter by platform"
        >
          {PLATFORM_CHIPS.map((chip) => {
            const active = filters.platform === chip.label;
            return (
              <button
                key={chip.label}
                type="button"
                onClick={() => onChange({ ...filters, platform: chip.label })}
                className={`apple-press inline-flex items-center gap-1.5 h-9 px-3 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#09090B] dark:bg-white text-white dark:text-[#09090B] border-[#09090B] dark:border-white"
                    : "bg-white dark:bg-[#18181B] text-[#52525B] dark:text-zinc-300 border-zinc-200 dark:border-white/10 hover:bg-zinc-50 dark:hover:bg-white/[0.08] hover:text-[#09090B] dark:hover:text-white"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    active && chip.label === "All"
                      ? "bg-white dark:bg-[#09090B]"
                      : chip.dotColor
                  }`}
                />
                <span>{chip.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-zinc-100 dark:border-white/[0.07]">
        <span className="text-[11px] font-medium text-[#71717A] dark:text-zinc-400 mr-1">
          Quick filters:
        </span>

        <button
          type="button"
          onClick={() =>
            onChange({
              ...filters,
              onlyWithInterviewDate: !filters.onlyWithInterviewDate,
            })
          }
          className={`apple-press px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
            filters.onlyWithInterviewDate
              ? "bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/30"
              : "bg-zinc-50 dark:bg-white/[0.04] text-[#52525B] dark:text-zinc-300 border-zinc-200/80 dark:border-white/10 hover:bg-zinc-100 dark:hover:bg-white/[0.08]"
          }`}
        >
          Has Interview / Drive Date
        </button>

        <button
          type="button"
          onClick={() =>
            onChange({
              ...filters,
              onlyClosingSoon: !filters.onlyClosingSoon,
            })
          }
          className={`apple-press px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
            filters.onlyClosingSoon
              ? "bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30"
              : "bg-zinc-50 dark:bg-white/[0.04] text-[#52525B] dark:text-zinc-300 border-zinc-200/80 dark:border-white/10 hover:bg-zinc-100 dark:hover:bg-white/[0.08]"
          }`}
        >
          Closing Within 48h
        </button>

        <button
          type="button"
          onClick={() =>
            onChange({
              ...filters,
              onlyRemote: !filters.onlyRemote,
            })
          }
          className={`apple-press px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
            filters.onlyRemote
              ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30"
              : "bg-zinc-50 dark:bg-white/[0.04] text-[#52525B] dark:text-zinc-300 border-zinc-200/80 dark:border-white/10 hover:bg-zinc-100 dark:hover:bg-white/[0.08]"
          }`}
        >
          Remote Only
        </button>
      </div>
    </div>
  );
}
