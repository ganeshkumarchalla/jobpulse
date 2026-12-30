"use client";

import * as React from "react";
import { Calendar, ExternalLink, MapPin, Check } from "lucide-react";
import { JobOpening } from "@/types/automator";
import { Badge } from "@/components/ui/Badge";

interface JobRadarRowProps {
  job: JobOpening;
  index?: number;
  onToggleSelect: (jobId: string) => void;
}

export function JobRadarRow({
  job,
  index = 0,
  onToggleSelect,
}: JobRadarRowProps) {
  return (
    <div
      style={{ "--stagger": Math.min(index + 2, 10) } as React.CSSProperties}
      className={`stagger-in liquid-glass bg-white dark:bg-transparent border rounded-[22px] p-4 transition-all shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
        job.selectedForPost
          ? "border-[#0A66C2]/55 dark:border-[#8ed5ff]/45"
          : "border-zinc-200/80 dark:border-white/[0.14] hover:border-zinc-300 dark:hover:border-white/25"
      }`}
    >
      <div className="flex items-center gap-3.5 min-w-0 flex-1">
        <button
          type="button"
          role="checkbox"
          aria-checked={job.selectedForPost}
          aria-label={`Include ${job.title} at ${job.company} in today's post`}
          onClick={() => onToggleSelect(job.id)}
          className={`apple-press h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
            job.selectedForPost
              ? "bg-[#0A66C2] border-[#0A66C2] text-white"
              : "bg-white dark:bg-white/[0.06] border-zinc-300 dark:border-white/20 hover:border-[#0A66C2]"
          }`}
        >
          {job.selectedForPost && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
        </button>

        <div className="h-10 w-10 rounded-xl bg-zinc-100 dark:bg-white/[0.07] border border-zinc-200/80 dark:border-white/[0.12] flex items-center justify-center text-xs font-bold text-[#09090B] dark:text-[#eef4ff] shrink-0">
          {job.companyLogoText}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-[#09090B] dark:text-[#eef4ff] truncate">
              {job.title}
            </h3>
            <Badge variant="neutral">{job.platform}</Badge>
          </div>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-1 text-xs text-[#52525B] dark:text-[#a8bbe0]">
            <span className="font-medium text-[#09090B] dark:text-[#eef4ff]">
              {job.company}
            </span>
            <span className="text-zinc-300 dark:text-white/20">•</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3 text-[#71717A] dark:text-[#6e85b0]" />
              {job.location} ({job.workMode})
            </span>
            <span className="text-zinc-300 dark:text-white/20">•</span>
            <span className="tabular-nums">{job.applyByLabel}</span>
            <span className="text-zinc-300 dark:text-white/20">•</span>
            <span className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-white/[0.06] text-[#09090B] dark:text-[#eef4ff] font-medium tabular-nums text-[11px]">
              {job.compensation}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 lg:justify-end shrink-0 pl-8 lg:pl-0">
        {job.interviewLabel && (
          <Badge variant="indigo" className="tabular-nums">
            <Calendar className="h-3 w-3" />
            {job.interviewLabel}
          </Badge>
        )}

        <button
          type="button"
          onClick={() => onToggleSelect(job.id)}
          className={`apple-press h-8 px-3 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
            job.selectedForPost
              ? "bg-[#0A66C2]/10 dark:bg-[#8ed5ff]/15 text-[#0A66C2] dark:text-[#8ed5ff] border-[#0A66C2]/25 dark:border-[#8ed5ff]/35"
              : "bg-white dark:bg-white/[0.06] text-[#52525B] dark:text-[#a8bbe0] border-zinc-200 dark:border-white/[0.14] hover:bg-zinc-50 dark:hover:bg-white/[0.1]"
          }`}
        >
          {job.selectedForPost ? "Included" : "Include"}
        </button>

        <a
          href={job.applyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="apple-press pill-white inline-flex items-center gap-1 h-8 px-3.5 rounded-full bg-[#0A66C2] text-white text-xs font-semibold transition-all"
        >
          <span>Official Apply</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </div>
  );
}
