"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Check,
  Copy,
  ExternalLink,
  MapPin,
  Moon,
  RefreshCw,
  Sun,
} from "lucide-react";
import { useAutomator } from "@/context/automator-context";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { JobPulseLogo } from "@/components/ui/JobPulseLogo";
import { PlatformSource } from "@/types/automator";

export function PublicDigestClient({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = React.use(params);
  const {
    session,
    jobs,
    theme,
    toggleTheme,
    isSyncing,
    runManualSync,
    addToast,
  } = useAutomator();
  const [platformFilter, setPlatformFilter] = React.useState<
    "All" | PlatformSource
  >("All");
  const [copied, setCopied] = React.useState(false);

  const featuredJobs = React.useMemo(() => {
    const selected = jobs.filter((j) => j.selectedForPost);
    return selected.length > 0 ? selected : jobs;
  }, [jobs]);

  const upcomingDates = React.useMemo(
    () => featuredJobs.filter((j) => Boolean(j.interviewLabel)),
    [featuredJobs]
  );

  const visibleJobs = React.useMemo(() => {
    if (platformFilter === "All") return featuredJobs;
    return featuredJobs.filter((j) => j.platform === platformFilter);
  }, [featuredJobs, platformFilter]);

  const platforms = Array.from(new Set(featuredJobs.map((j) => j.platform)));

  const handleCopyUrl = async () => {
    const shareUrl = `${window.location.origin}/u/${username}/today`;
    await navigator.clipboard?.writeText(shareUrl).catch(() => null);
    setCopied(true);
    addToast({
      title: "Apply link page copied",
      description: shareUrl,
      variant: "success",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen text-[var(--text-primary)]">
      {/* Clean Frosted Sticky Topbar */}
      <header className="sticky top-0 z-20 h-16 border-b border-zinc-200/75 dark:border-white/[0.14] apple-glass">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/dashboard"
              className="apple-press inline-flex items-center gap-1.5 text-xs font-medium text-[#52525B] dark:text-[#a8bbe0] hover:text-[#09090B] dark:hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
            <span className="text-zinc-300 dark:text-white/20">/</span>
            <JobPulseLogo size="sm" showWordmark />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
              }
              className="apple-press h-8 w-8 rounded-full border border-zinc-200/80 dark:border-white/[0.14] bg-white/80 dark:bg-white/[0.06] text-[#52525B] dark:text-[#a8bbe0] hover:text-[#09090B] dark:hover:text-white flex items-center justify-center cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="h-3.5 w-3.5" />
              ) : (
                <Moon className="h-3.5 w-3.5" />
              )}
            </button>

            <Button
              variant="secondary"
              size="sm"
              loading={isSyncing}
              onClick={runManualSync}
            >
              {!isSyncing && <RefreshCw className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">Refresh Links</span>
            </Button>

            <Button variant="primary" size="sm" onClick={handleCopyUrl}>
              {copied ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copied ? "Copied" : "Copy Link"}</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        {/* Clean Curator Header Card */}
        <section
          style={{ "--stagger": 0 } as React.CSSProperties}
          className="stagger-in liquid-glass bg-white dark:bg-transparent border border-zinc-200/80 dark:border-white/[0.16] rounded-[26px] p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start sm:items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-[#0A66C2] text-white flex items-center justify-center text-sm font-semibold shrink-0">
              {session.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div>
              <p className="text-xs font-medium text-[#0A66C2] dark:text-[#8ed5ff]">
                Curated by {session.name} • Updated Daily at 8:00 AM IST
              </p>
              <h1 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#09090B] dark:text-[#eef4ff] mt-0.5">
                Today&apos;s Direct Job Apply Links
              </h1>
              <p className="text-xs text-[#52525B] dark:text-[#a8bbe0] mt-1 tabular-nums">
                {featuredJobs.length} verified openings across{" "}
                {platforms.join(", ")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Badge variant="linkedin" className="tabular-nums">
              {featuredJobs.length} Active Links
            </Badge>
          </div>
        </section>

        {/* Confirmed Interview & OA Dates */}
        {upcomingDates.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center gap-2 px-1">
              <Calendar className="h-4 w-4 text-[#0A66C2] dark:text-[#8ed5ff]" />
              <h2 className="text-xs font-semibold text-[#52525B] dark:text-[#a8bbe0] uppercase tracking-[0.1em]">
                Confirmed Interview &amp; Test Dates
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {upcomingDates.map((job, idx) => (
                <div
                  key={job.id}
                  style={{ "--stagger": idx + 1 } as React.CSSProperties}
                  className="stagger-in liquid-glass bg-white dark:bg-transparent border border-zinc-200/80 dark:border-white/[0.14] rounded-[22px] p-4 shadow-xs flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <Badge variant="indigo" className="tabular-nums">
                      {job.interviewLabel}
                    </Badge>
                    <h3 className="text-sm font-semibold text-[#09090B] dark:text-[#eef4ff] truncate mt-2">
                      {job.title}
                    </h3>
                    <p className="text-xs text-[#52525B] dark:text-[#a8bbe0] truncate mt-0.5">
                      {job.company} • {job.compensation}
                    </p>
                  </div>
                  <a
                    href={job.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="apple-press inline-flex items-center gap-1 h-8 px-3 rounded-full bg-zinc-100 dark:bg-white/[0.08] border border-zinc-200 dark:border-white/[0.16] text-xs font-medium text-[#09090B] dark:text-[#eef4ff] hover:bg-zinc-200/70 dark:hover:bg-white/[0.14] shrink-0"
                  >
                    <span>Apply</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* All Direct Apply Links */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 px-1">
            <h2 className="text-base font-semibold text-[#09090B] dark:text-[#eef4ff] tracking-tight">
              All Openings ({visibleJobs.length})
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {(["All", ...platforms] as const).map((plat) => (
                <button
                  key={plat}
                  type="button"
                  onClick={() => setPlatformFilter(plat)}
                  className={`apple-press px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    platformFilter === plat
                      ? "bg-[#09090B] dark:bg-white text-white dark:text-[#080d1a] border-[#09090B] dark:border-white"
                      : "bg-white dark:bg-white/[0.05] text-[#52525B] dark:text-[#a8bbe0] border-zinc-200 dark:border-white/[0.14] hover:bg-zinc-50 dark:hover:bg-white/[0.1]"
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
                style={{ "--stagger": Math.min(idx + 2, 10) } as React.CSSProperties}
                className="stagger-in liquid-glass bg-white dark:bg-transparent border border-zinc-200/80 dark:border-white/[0.16] rounded-[24px] p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-[#09090B] dark:text-[#eef4ff]">
                      {job.title}
                    </h3>
                    <Badge variant="neutral">{job.platform}</Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#52525B] dark:text-[#a8bbe0]">
                    <span className="font-medium text-[#09090B] dark:text-[#eef4ff]">
                      {job.company}
                    </span>
                    <span className="text-zinc-300 dark:text-white/20">•</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-[#71717A] dark:text-[#6e85b0]" />
                      {job.location} ({job.workMode})
                    </span>
                    <span className="text-zinc-300 dark:text-white/20">•</span>
                    <span className="font-medium text-[#09090B] dark:text-[#eef4ff] tabular-nums">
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
                  className="apple-press pill-white inline-flex items-center justify-center gap-1.5 h-10 px-5 rounded-full bg-[#0A66C2] hover:bg-[#004182] text-white text-xs font-semibold transition-all shrink-0 shadow-xs"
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
