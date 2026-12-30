"use client";

import * as React from "react";
import Link from "next/link";
import { RefreshCw, Radar, ArrowRight } from "lucide-react";
import { useAutomator } from "@/context/automator-context";
import { Button } from "@/components/ui/Button";
import {
  RadarFilters,
  RadarFilterState,
} from "@/components/radar/RadarFilters";
import { JobRadarRow } from "@/components/radar/JobRadarRow";

const DEFAULT_FILTERS: RadarFilterState = {
  search: "",
  platform: "All",
  onlyWithInterviewDate: false,
  onlyClosingSoon: false,
  onlyRemote: false,
};

export default function RadarPage() {
  const { jobs, lastSyncedLabel, isSyncing, runManualSync, toggleJobSelection } =
    useAutomator();
  const [filters, setFilters] = React.useState<RadarFilterState>(DEFAULT_FILTERS);

  const filteredJobs = React.useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    return jobs.filter((job) => {
      if (filters.platform !== "All" && job.platform !== filters.platform) {
        return false;
      }
      if (filters.onlyWithInterviewDate && !job.interviewLabel) {
        return false;
      }
      if (filters.onlyClosingSoon && !job.closingWithin48h) {
        return false;
      }
      if (filters.onlyRemote && job.workMode !== "Remote") {
        return false;
      }
      if (q) {
        const haystack = [
          job.title,
          job.company,
          job.location,
          ...job.skills,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [jobs, filters]);

  const selectedCount = jobs.filter((j) => j.selectedForPost).length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div
        style={{ "--stagger": 0 } as React.CSSProperties}
        className="stagger-in flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h2 className="text-lg font-semibold text-[#09090B] dark:text-white tracking-tight">
            Job &amp; Interview Date Radar
          </h2>
          <p className="text-xs text-[#71717A] dark:text-zinc-400 mt-0.5 tabular-nums">
            {lastSyncedLabel} •{" "}
            <span className="font-medium text-[#0A66C2] dark:text-[#60A5FA]">
              {selectedCount} selected for today&apos;s LinkedIn post
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link href="/dashboard">
            <Button variant="secondary" size="sm">
              <span>Preview Post</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
          <Button
            variant="primary"
            size="sm"
            loading={isSyncing}
            onClick={runManualSync}
          >
            {!isSyncing && <RefreshCw className="h-3.5 w-3.5" />}
            <span>{isSyncing ? "Scanning Boards..." : "Run Manual Sync"}</span>
          </Button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <RadarFilters filters={filters} onChange={setFilters} />

      {/* Job List or Empty State */}
      {filteredJobs.length === 0 ? (
        <div className="stagger-in bg-white dark:bg-[#111114] border border-zinc-200/80 dark:border-white/[0.09] rounded-2xl p-12 text-center shadow-xs">
          <div className="h-11 w-11 rounded-2xl bg-zinc-100 dark:bg-white/[0.06] text-[#71717A] dark:text-zinc-400 flex items-center justify-center mx-auto mb-3">
            <Radar className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-semibold text-[#09090B] dark:text-white">
            No matching openings found
          </h3>
          <p className="text-xs text-[#71717A] dark:text-zinc-400 mt-1 max-w-sm mx-auto">
            Try clearing your search query or toggling off one of the quick filters to see all scanned opportunities.
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setFilters(DEFAULT_FILTERS)}
            className="mt-4"
          >
            Reset All Filters
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredJobs.map((job, idx) => (
            <JobRadarRow
              key={job.id}
              job={job}
              index={idx}
              onToggleSelect={toggleJobSelection}
            />
          ))}
        </div>
      )}
    </div>
  );
}
