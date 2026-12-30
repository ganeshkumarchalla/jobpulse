"use client";

import * as React from "react";
import Link from "next/link";
import {
  Briefcase,
  CalendarCheck2,
  CheckSquare,
  Send,
  ArrowUpRight,
} from "lucide-react";
import { useAutomator } from "@/context/automator-context";
import { SessionHealthBanner } from "@/components/dashboard/SessionHealthBanner";
import { AutopilotCard } from "@/components/dashboard/AutopilotCard";
import { PostComposer } from "@/components/dashboard/PostComposer";
import { LinkedInPostPreview } from "@/components/dashboard/LinkedInPostPreview";
import { Card, CardContent } from "@/components/ui/Card";

export default function DashboardPage() {
  const { session, jobs, config, logs, draftText } = useAutomator();

  const selectedJobs = jobs.filter((j) => j.selectedForPost);
  const interviewCount = jobs.filter((j) => Boolean(j.interviewLabel)).length;
  const publishedCount = logs.filter((l) => l.status === "Published").length;
  const totalScanned = config.sources
    .filter((s) => s.enabled)
    .reduce((sum, s) => sum + s.jobsFoundToday, 0);

  const metrics = [
    {
      label: "Jobs Scanned Today",
      value: totalScanned.toString(),
      sub: `Across ${config.sources.filter((s) => s.enabled).length} platforms`,
      icon: Briefcase,
    },
    {
      label: "Interview & Drive Dates",
      value: interviewCount.toString(),
      sub: "Extracted OA & walk-ins",
      icon: CalendarCheck2,
    },
    {
      label: "Selected for Next Post",
      value: selectedJobs.length.toString(),
      sub: `Max ${config.maxRolesPerPost} roles per digest`,
      icon: CheckSquare,
    },
    {
      label: "Posts Published",
      value: (20 + publishedCount).toString(),
      sub: "100% scheduled delivery",
      icon: Send,
    },
  ];

  return (
    <div className="space-y-6">
      {/* 1. Full-width Session Health Banner */}
      <SessionHealthBanner />

      {/* 2. Autopilot Control & Next Run Card */}
      <AutopilotCard />

      {/* 3. 4 Compact Metric Cards (2x2 on mobile, 4-col on desktop) */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        {metrics.map((m, idx) => {
          const Icon = m.icon;
          return (
            <Card key={m.label} staggerIndex={idx + 2}>
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#71717A] dark:text-zinc-400">
                    {m.label}
                  </span>
                  <Icon className="h-4 w-4 text-[#71717A] dark:text-zinc-400" />
                </div>
                <p className="text-2xl font-semibold text-[#09090B] dark:text-white tracking-tight tabular-nums mt-2">
                  {m.value}
                </p>
                <p className="text-[11px] text-[#52525B] dark:text-zinc-400 mt-1">{m.sub}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* 4. Today's Post Studio (2-Column Split) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[#09090B] dark:text-white tracking-tight">
              Today&apos;s Post Studio
            </h2>
            <p className="text-xs text-[#71717A] dark:text-zinc-400">
              Compiled from {selectedJobs.length} selected roles in your Job &amp; Date Radar.
            </p>
          </div>
          <Link
            href="/radar"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#0A66C2] hover:underline"
          >
            <span>Edit included jobs in Radar</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-6">
            <PostComposer />
          </div>
          <div className="lg:col-span-6 space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-medium text-[#71717A] uppercase tracking-wider">
                Authentic LinkedIn Feed Preview
              </span>
              <span className="text-[11px] text-[#71717A]">
                Desktop &amp; mobile feed render
              </span>
            </div>
            <LinkedInPostPreview
              authorName={session.name}
              authorHeadline={session.headline}
              avatarUrl={session.avatarUrl}
              timestampLabel="Just now"
              content={draftText}
              includeShareableLink={config.includeShareableLink}
              digestUrl={`jobpulse.app/u/${session.username}/today`}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
