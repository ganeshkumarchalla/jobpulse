"use client";

import * as React from "react";
import { Calendar, ExternalLink, MapPin, Check } from "lucide-react";
import { JobOpening, PlatformSource } from "@/types/automator";
import { Badge } from "@/components/ui/Badge";

const PLATFORM_STYLES: Record<PlatformSource, string> = {
  LinkedIn: "bg-[#0A66C2]/10 text-[#0A66C2] border-[#0A66C2]/20",
  Internshala: "bg-sky-50 text-sky-700 border-sky-200",
  Naukri: "bg-indigo-50 text-indigo-700 border-indigo-200",
  "Direct ATS": "bg-emerald-50 text-emerald-700 border-emerald-200",
};

interface JobRadarRowProps {
  job: JobOpening;
  onToggleSelect: (jobId: string) => void;
}

export function JobRadarRow({ job, onToggleSelect }: JobRadarRowProps) {
  return (
    <div
      className={`bg-white border rounded-2xl p-4 transition-all shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
        job.selectedForPost
          ? "border-[#0A66C2]/40 ring-1 ring-[#0A66C2]/10"
          : "border-zinc-200/80 hover:border-zinc-300"
      }`}
    >
      {/* Left: Checkbox + Role Details */}
      <div className="flex items-start gap-3.5 min-w-0 flex-1">
        <button
          type="button"
          role="checkbox"
          aria-checked={job.selectedForPost}
          aria-label={`Include ${job.title} at ${job.company} in today's post`}
          onClick={() => onToggleSelect(job.id)}
          className={`mt-0.5 h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
            job.selectedForPost
              ? "bg-[#0A66C2] border-[#0A66C2] text-white"
              : "bg-white border-zinc-300 hover:border-[#0A66C2]"
          }`}
        >
          {job.selectedForPost && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-[#09090B]">
              {job.title}
            </h3>
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${PLATFORM_STYLES[job.platform]}`}
            >
              {job.platform}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-1 text-xs text-[#52525B]">
            <span className="font-medium text-[#09090B]">{job.company}</span>
            <span className="text-zinc-300">•</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3 text-[#71717A]" />
              {job.location} ({job.workMode})
            </span>
            <span className="text-zinc-300">•</span>
            <span className="px-2 py-0.5 rounded-md bg-zinc-100 text-[#09090B] font-medium tabular-nums text-[11px]">
              {job.compensation}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            {job.skills.map((skill) => (
              <span
                key={skill}
                className="px-2 py-0.5 rounded-md bg-zinc-50 border border-zinc-200/70 text-[11px] text-[#52525B]"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Date Badges + Include Label + External Link */}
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
          className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
            job.selectedForPost
              ? "bg-[#0A66C2]/10 text-[#0A66C2] border-[#0A66C2]/25"
              : "bg-white text-[#52525B] border-zinc-200 hover:bg-zinc-50"
          }`}
        >
          {job.selectedForPost ? "Included in Post" : "Include in Post"}
        </button>

        <a
          href={job.applyUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${job.title} on ${job.platform}`}
          className="p-2 rounded-lg border border-zinc-200 bg-white text-[#52525B] hover:text-[#09090B] hover:bg-zinc-50 transition-colors"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}
