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
    <div className="min-h-screen bg-[#FAFAFA] text-[#09090B]">
      <header className="sticky top-0 z-20 border-b border-zinc-200/80 backdrop-blur-md bg-white/80">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-13 flex items-center justify-between">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52525B] hover:text-[#09090B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Dashboard</span>
          </Link>
          <span className="text-[11px] font-medium text-[#71717A]">
            jobpulse.app/u/{username}/today
          </span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        <section className="bg-white border border-zinc-200/80 rounded-2xl p-5 sm:p-6 shadow-xs">
          <div className="flex items-start gap-3.5">
            <div className="h-12 w-12 rounded-full bg-[#0A66C2] text-white flex items-center justify-center text-sm font-semibold shrink-0">
              AM
            </div>
            <div>
              <p className="text-xs font-medium text-[#0A66C2]">
                Daily Curated Digest by {session.name}
              </p>
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#09090B] mt-0.5">
                Today&apos;s Curated Openings — Dec 30, 2026
              </h1>
              <p className="text-xs text-[#52525B] mt-1.5">
                {featuredJobs.length} verified roles aggregated across{" "}
                {platforms.join(", ")}. Direct apply links below.
              </p>
            </div>
          </div>
        </section>

        {upcomingDates.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-indigo-600" />
              <h2 className="text-sm font-semibold text-[#09090B] uppercase tracking-wider">
                Upcoming Interview &amp; Walk-in Dates
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {upcomingDates.map((job) => (
                <div
                  key={job.id}
                  className="bg-white border border-indigo-200/70 rounded-2xl p-4 shadow-xs flex flex-col justify-between gap-2.5"
                >
                  <div>
                    <Badge variant="indigo" className="tabular-nums">
                      {job.interviewLabel}
                    </Badge>
                    <h3 className="text-sm font-semibold text-[#09090B] mt-2">
                      {job.title}
                    </h3>
                    <p className="text-xs text-[#52525B] mt-0.5">
                      {job.company} • {job.location} ({job.workMode})
                    </p>
                  </div>
                  <a
                    href={job.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#0A66C2] hover:underline"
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
            <h2 className="text-base font-semibold text-[#09090B]">
              All Featured Openings ({visibleJobs.length})
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {(["All", ...platforms] as const).map((plat) => (
                <button
                  key={plat}
                  type="button"
                  onClick={() => setPlatformFilter(plat)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    platformFilter === plat
                      ? "bg-[#09090B] text-white border-[#09090B]"
                      : "bg-white text-[#52525B] border-zinc-200 hover:bg-zinc-50"
                  }`}
                >
                  {plat}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {visibleJobs.map((job) => (
              <div
                key={job.id}
                className="bg-white border border-zinc-200/80 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-[#09090B]">
                      {job.title}
                    </h3>
                    <Badge variant="neutral">{job.platform}</Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#52525B]">
                    <span className="font-medium text-[#09090B]">
                      {job.company}
                    </span>
                    <span className="text-zinc-300">•</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-[#71717A]" />
                      {job.location} ({job.workMode})
                    </span>
                    <span className="text-zinc-300">•</span>
                    <span className="font-medium text-[#09090B] tabular-nums">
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
                  className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-xl bg-[#0A66C2] hover:bg-[#004182] text-white text-xs font-medium transition-colors shrink-0 shadow-xs"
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
