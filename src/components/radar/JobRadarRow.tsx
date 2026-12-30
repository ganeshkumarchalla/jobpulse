"use client";

import * as React from "react";
import { Calendar, ExternalLink, MapPin, Check } from "lucide-react";
import { JobOpening, PlatformSource } from "@/types/automator";
import { Badge } from "@/components/ui/Badge";

const PLATFORM_STYLES: Record<PlatformSource, string> = {
  LinkedIn:
    "bg-[#0A66C2]/10 dark:bg-[#0A66C2]/20 text-[#0A66C2] dark:text-[#60A5FA] border-[#0A66C2]/20 dark:border-[#0A66C2]/35",
  Internshala:
    "bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-500/25",
  Naukri:
    "bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/25",
  "Direct ATS":
    "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/25",
};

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
      className={`stagger-in bg-white dark:bg-[#111114] border rounded-2xl p-4 transition-all shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
        job.selectedForPost
          ? "border-[#0A66C2]/50 dark:border-[#0A66C2]/60 ring-1 ring-[#0A66C2]/15"
          : "border-zinc-200/80 dark:border-white/[0.08] hover:border-zinc-300 dark:hover:border-white/20"
      }`}
    >
      <div className="flex items-start gap-3.5 min-w-0 flex-1">
        <button
          type="button"
          role="checkbox"
          aria-checked={job.selectedForPost}
          aria-label={`Include ${job.title} at ${job.company} in today's post`}
          onClick={() => onToggleSelect(job.id)}
          className={`apple-press mt-0.5 h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
            job.selectedForPost
              ? "bg-[#0A66C2] border-[#0A66C2] text-white"
              : "bg-white dark:bg-[#18181B] border-zinc-300 dark:border-white/20 hover:border-[#0A66C2]"
          }`}
        >
          {job.selectedForPost && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-[#09090B] dark:text-white">
              {job.title}
            </h3>
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${PLATFORM_STYLES[job.platform]}`}
            >
              {job.platform}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-1 text-xs text-[#52525B] dark:text-zinc-400">
            <span className="font-medium text-[#09090B] dark:text-zinc-100">
              {job.company}
            </span>
            <span className="text-zinc-300 dark:text-zinc-700">•</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3 text-[#71717A]" />
              {job.location} ({job.workMode})
            </span>
            <span className="text-zinc-300 dark:text-zinc-700">•</span>
            <span className="px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-white/[0.06] text-[#09090B] dark:text-zinc-100 font-medium tabular-nums text-[11px]">
              {job.compensation}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            {job.skills.map((skill) => (
              <span
                key={skill}
                className="px-2 py-0.5 rounded-md bg-zinc-50 dark:bg-white/[0.04] border border-zinc-200/70 dark:border-white/[0.08] text-[11px] text-[#52525B] dark:text-zinc-300"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 lg:justify-end shrink-0 pl-8 lg:pl-0">
        {job.interviewLabel && (
          <Badge variant="indigo" className="tabular-nums">
            <Calendar className="h-3 w-3" />
            {job.interviewLabel}
          </Badge>
        )}

        <Badge
          variant={job.closingWithin48h ? "amber" : "neutral"}
          className="tabular-nums"
        >
          Apply by {job.applyByLabel}
        </Badge>

        <button
          type="button"
          onClick={() => onToggleSelect(job.id)}
          className={`apple-press px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
            job.selectedForPost
              ? "bg-[#0A66C2]/10 dark:bg-[#0A66C2]/20 text-[#0A66C2] dark:text-[#60A5FA] border-[#0A66C2]/25 dark:border-[#0A66C2]/40"
              : "bg-white dark:bg-[#18181B] text-[#52525B] dark:text-zinc-300 border-zinc-200 dark:border-white/10 hover:bg-zinc-50 dark:hover:bg-white/[0.08]"
          }`}
        >
          {job.selectedForPost ? "Included in Post" : "Include in Post"}
        </button>

        <a
          href={job.applyUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${job.title} on ${job.platform}`}
          className="apple-press p-2 rounded-lg border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#18181B] text-[#52525B] dark:text-zinc-300 hover:text-[#09090B] dark:hover:text-white hover:bg-zinc-50 dark:hover:bg-white/[0.08] transition-colors"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}
