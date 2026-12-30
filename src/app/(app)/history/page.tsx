"use client";

import * as React from "react";
import { ExternalLink, Eye } from "lucide-react";
import { useAutomator } from "@/context/automator-context";
import { PublishedPostLog, PublishStatus } from "@/types/automator";
import { Badge, BadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SlideOverDrawer } from "@/components/ui/SlideOverDrawer";
import { LinkedInPostPreview } from "@/components/dashboard/LinkedInPostPreview";

type StatusFilter = "All" | PublishStatus;

const STATUS_BADGE: Record<PublishStatus, BadgeVariant> = {
  Published: "emerald",
  "Pending Approval": "amber",
  Skipped: "neutral",
  "Failed — 401 Token Expired": "rose",
};

const FILTER_OPTIONS: StatusFilter[] = [
  "All",
  "Published",
  "Skipped",
  "Failed — 401 Token Expired",
];

export default function HistoryPage() {
  const { logs, jobs, session } = useAutomator();
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("All");
  const [selectedLog, setSelectedLog] = React.useState<PublishedPostLog | null>(
    null
  );

  const filteredLogs = React.useMemo(() => {
    if (statusFilter === "All") return logs;
    return logs.filter((l) => l.status === statusFilter);
  }, [logs, statusFilter]);

  const includedJobsForDrawer = React.useMemo(() => {
    if (!selectedLog) return [];
    return jobs.filter((j) => selectedLog.includedJobIds.includes(j.id));
  }, [selectedLog, jobs]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-[#09090B] tracking-tight">
            Publish Logs
          </h2>
          <p className="text-xs text-[#71717A] mt-0.5">
            Chronological history of daily automated LinkedIn runs and status outcomes.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setStatusFilter(opt)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                statusFilter === opt
                  ? "bg-[#09090B] text-white border-[#09090B]"
                  : "bg-white text-[#52525B] border-zinc-200 hover:bg-zinc-50"
              }`}
            >
              {opt === "Failed — 401 Token Expired" ? "Failed" : opt}
            </button>
          ))}
        </div>
      </div>

      {/* Logs list */}
      <div className="bg-white border border-zinc-200/80 rounded-2xl shadow-xs divide-y divide-zinc-100 overflow-hidden">
        {filteredLogs.map((log) => (
          <div
            key={log.id}
            className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-zinc-50/50 transition-colors"
          >
            <div className="space-y-1.5 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-[#09090B] tabular-nums">
                  {log.displayDateTime}
                </span>
                <Badge
                  variant={STATUS_BADGE[log.status]}
                  pulseDot={log.status === "Published"}
                >
                  {log.status}
                </Badge>
                <span className="text-xs text-[#52525B] tabular-nums">
                  {log.jobsCount} jobs • {log.interviewDatesCount} interview dates
                </span>
              </div>

              <p className="text-xs text-[#52525B] line-clamp-2 leading-relaxed">
                {log.commentary}
              </p>

              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {log.platforms.map((platform) => (
                  <span
                    key={platform}
                    className="px-2 py-0.5 rounded-md bg-zinc-100 border border-zinc-200/70 text-[11px] font-medium text-[#52525B]"
                  >
                    {platform}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSelectedLog(log)}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Preview Post</span>
              </Button>

              {log.linkedInUrl && (
                <a
                  href={log.linkedInUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-zinc-200 bg-white text-xs font-medium text-[#0A66C2] hover:bg-zinc-50 transition-colors"
                >
                  <span>View on LinkedIn</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Preview Post Slide-over Drawer */}
      <SlideOverDrawer
        open={Boolean(selectedLog)}
        onClose={() => setSelectedLog(null)}
        title="Published Post Snapshot"
        subtitle={selectedLog?.displayDateTime}
      >
        {selectedLog && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <Badge variant={STATUS_BADGE[selectedLog.status]}>
                {selectedLog.status}
              </Badge>
              {selectedLog.linkedInUrl && (
                <a
                  href={selectedLog.linkedInUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#0A66C2] hover:underline"
                >
                  <span>Open on LinkedIn</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>

            <LinkedInPostPreview
              authorName={session.name}
              authorHeadline={session.headline}
              timestampLabel={selectedLog.displayDateTime}
              content={selectedLog.commentary}
              includeShareableLink={selectedLog.status === "Published"}
              digestUrl={`jobpulse.app/u/${session.username}/today`}
            />

            {includedJobsForDrawer.length > 0 && (
              <div className="space-y-2.5">
                <h4 className="text-xs font-semibold text-[#09090B] uppercase tracking-wider">
                  Included Openings ({includedJobsForDrawer.length})
                </h4>
                <div className="space-y-2">
                  {includedJobsForDrawer.map((job) => (
                    <div
                      key={job.id}
                      className="rounded-xl border border-zinc-200/80 p-3 flex items-center justify-between gap-3 bg-zinc-50/50"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#09090B] truncate">
                          {job.title}
                        </p>
                        <p className="text-[11px] text-[#52525B] truncate">
                          {job.company} • {job.compensation} • {job.platform}
                        </p>
                      </div>
                      <a
                        href={job.applyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-medium text-[#0A66C2] hover:underline shrink-0"
                      >
                        Apply ↗
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </SlideOverDrawer>
    </div>
  );
}
