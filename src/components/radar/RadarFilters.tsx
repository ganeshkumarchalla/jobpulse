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
    <div className="bg-white border border-zinc-200/80 rounded-2xl p-4 shadow-xs space-y-3.5">
      <div className="flex flex-col md:flex-row gap-3">
        {/* Search input */}
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-[#71717A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="Filter by role, company, or skill (e.g., Python, Razorpay, Next.js)..."
            aria-label="Search jobs"
            className="w-full h-9 pl-9 pr-3.5 rounded-xl border border-zinc-200 bg-zinc-50/50 text-xs sm:text-sm text-[#09090B] placeholder:text-[#71717A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0A66C2]/25 focus:border-[#0A66C2] transition-colors"
          />
        </div>

        {/* Platform filter chips */}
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
                className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? "bg-[#09090B] text-white border-[#09090B]"
                    : "bg-white text-[#52525B] border-zinc-200 hover:bg-zinc-50 hover:text-[#09090B]"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    active && chip.label === "All" ? "bg-white" : chip.dotColor
                  }`}
                />
                <span>{chip.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick filter toggles */}
      <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-zinc-100">
        <span className="text-[11px] font-medium text-[#71717A] mr-1">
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
          className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
            filters.onlyWithInterviewDate
              ? "bg-indigo-50 text-indigo-700 border-indigo-200"
              : "bg-zinc-50 text-[#52525B] border-zinc-200/80 hover:bg-zinc-100"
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
          className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
            filters.onlyClosingSoon
              ? "bg-amber-50 text-amber-700 border-amber-200"
              : "bg-zinc-50 text-[#52525B] border-zinc-200/80 hover:bg-zinc-100"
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
          className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
            filters.onlyRemote
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-zinc-50 text-[#52525B] border-zinc-200/80 hover:bg-zinc-100"
          }`}
        >
          Remote Only
        </button>
      </div>
    </div>
  );
}
