"use client";

import * as React from "react";
import Link from "next/link";
import { Calendar, ExternalLink, MapPin, ArrowLeft } from "lucide-react";
import { useAutomator } from "@/context/automator-context";
import { Badge } from "@/components/ui/Badge";
import { PlatformSource } from "@/types/automator";

export function PublicDigestClient({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = React.use(params);
  const { session, jobs } = useAutomator();
  const [platformFilter, setPlatformFilter] = React.useState<
    "All" | PlatformSource
  >("All");

  const featuredJobs = React.useMemo(
    () => jobs.filter((j) => j.selectedForPost),
    [jobs]
  );

  const upcomingDates = React.useMemo(
    () => featuredJobs.filter((j) => Boolean(j.interviewLabel)),
    [featuredJobs]
  );

  const visibleJobs = React.useMemo(() => {
    if (platformFilter === "All") return featuredJobs;
    return featuredJobs.filter((j) => j.platform === platformFilter);
  }, [featuredJobs, platformFilter]);

  const platforms = Array.from(new Set(featuredJobs.map((j) => j.platform)));

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text-primary)]">
      <header className="sticky top-0 z-20 border-b border-zinc-200/80 dark:border-white/[0.08] apple-glass">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-13 flex items-center justify-between">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52525B] dark:text-zinc-400 hover:text-[#09090B] dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Dashboard</span>
          </Link>
          <span className="text-[11px] font-medium text-[#71717A] dark:text-zinc-400">
            jobpulse.app/u/{username}/today
          </span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        <section
          style={{ "--stagger": 0 } as React.CSSProperties}
          className="stagger-in bg-white dark:bg-[#111114] border border-zinc-200/80 dark:border-white/[0.09] rounded-2xl p-5 sm:p-6 shadow-xs"
        >
          <div className="flex items-start gap-3.5">
            <div className="h-12 w-12 rounded-full bg-[#0A66C2] text-white flex items-center justify-center text-sm font-semibold shrink-0">
              AM
            </div>
            <div>
              <p className="text-xs font-medium text-[#0A66C2] dark:text-[#60A5FA]">
                Daily Curated Digest by {session.name}
              </p>
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#09090B] dark:text-white mt-0.5">
                Today&apos;s Curated Openings — Dec 30, 2026
              </h1>
              <p className="text-xs text-[#52525B] dark:text-zinc-400 mt-1.5">
                {featuredJobs.length} verified roles aggregated across{" "}
                {platforms.join(", ")}. Direct apply links below.
              </p>
            </div>
          </div>
        </section>

        {upcomingDates.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-sm font-semibold text-[#09090B] dark:text-white uppercase tracking-wider">
                Upcoming Interview &amp; Walk-in Dates
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {upcomingDates.map((job, idx) => (
                <div
                  key={job.id}
                  style={{ "--stagger": idx + 1 } as React.CSSProperties}
                  className="stagger-in bg-white dark:bg-[#111114] border border-indigo-200/70 dark:border-indigo-500/25 rounded-2xl p-4 shadow-xs flex flex-col justify-between gap-2.5"
                >
                  <div>
                    <Badge variant="indigo" className="tabular-nums">
                      {job.interviewLabel}
                    </Badge>
                    <h3 className="text-sm font-semibold text-[#09090B] dark:text-white mt-2">
                      {job.title}
                    </h3>
                    <p className="text-xs text-[#52525B] dark:text-zinc-400 mt-0.5">
                      {job.company} • {job.location} ({job.workMode})
                    </p>
                  </div>
                  <a
                    href={job.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#0A66C2] dark:text-[#60A5FA] hover:underline"
                  >
                    <span>Apply on {job.platform}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-[#09090B] dark:text-white">
              All Featured Openings ({visibleJobs.length})
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {(["All", ...platforms] as const).map((plat) => (
                <button
                  key={plat}
                  type="button"
                  onClick={() => setPlatformFilter(plat)}
                  className={`apple-press px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    platformFilter === plat
                      ? "bg-[#09090B] dark:bg-white text-white dark:text-[#09090B] border-[#09090B] dark:border-white"
                      : "bg-white dark:bg-[#18181B] text-[#52525B] dark:text-zinc-300 border-zinc-200 dark:border-white/10 hover:bg-zinc-50 dark:hover:bg-white/[0.08]"
                  }`}
                >
                  {plat}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {visibleJobs.map((job, idx) => (
              <div
                key={job.id}
                style={{ "--stagger": Math.min(idx + 3, 10) } as React.CSSProperties}
                className="stagger-in bg-white dark:bg-[#111114] border border-zinc-200/80 dark:border-white/[0.09] rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-[#09090B] dark:text-white">
                      {job.title}
                    </h3>
                    <Badge variant="neutral">{job.platform}</Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#52525B] dark:text-zinc-400">
                    <span className="font-medium text-[#09090B] dark:text-zinc-100">
                      {job.company}
                    </span>
                    <span className="text-zinc-300 dark:text-zinc-700">•</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-[#71717A]" />
                      {job.location} ({job.workMode})
                    </span>
                    <span className="text-zinc-300 dark:text-zinc-700">•</span>
                    <span className="font-medium text-[#09090B] dark:text-zinc-100 tabular-nums">
                      {job.compensation}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {job.interviewLabel && (
                      <Badge variant="indigo" className="tabular-nums">
                        {job.interviewLabel}
                      </Badge>
                    )}
                    <Badge
                      variant={job.closingWithin48h ? "amber" : "neutral"}
                      className="tabular-nums"
                    >
                      Apply by {job.applyByLabel}
                    </Badge>
                  </div>
                </div>

                <a
                  href={job.applyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="apple-press inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-xl bg-[#0A66C2] hover:bg-[#004182] text-white text-xs font-medium transition-colors shrink-0 shadow-xs"
                >
                  <span>Apply on {job.platform}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
