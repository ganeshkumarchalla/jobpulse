"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Radar,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { LinkedInIcon } from "@/components/ui/LinkedInIcon";
import { LinkedInPostPreview } from "@/components/dashboard/LinkedInPostPreview";
import { useAutomator } from "@/context/automator-context";

export default function LandingPage() {
  const { session, draftText } = useAutomator();

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#09090B]">
      {/* Minimalist sticky header */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 backdrop-blur-md bg-white/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-lg bg-[#0A66C2] text-white flex items-center justify-center font-bold text-xs tracking-tight shadow-xs">
              JP
            </div>
            <span className="font-semibold text-sm tracking-tight">
              JobPulse
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/u/demo/today"
              className="hidden sm:inline-flex text-xs font-medium text-[#52525B] hover:text-[#09090B] transition-colors"
            >
              Sample Daily Digest
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-[#0A66C2] hover:bg-[#004182] text-white text-xs font-medium transition-colors shadow-xs"
            >
              <LinkedInIcon className="h-3.5 w-3.5" />
              <span>Open Dashboard</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        {/* Hero Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Hero Copy */}
          <div className="lg:col-span-6 space-y-6 pt-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-zinc-200/90 shadow-xs text-xs font-medium text-[#52525B]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span>60-Day Persistent LinkedIn Session • Zero Manual Posting</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-[-0.03em] leading-[1.12] text-[#09090B]">
              Turn Daily Job Openings &amp; Interview Dates Into Automated LinkedIn Posts.
            </h1>

            <p className="text-base text-[#52525B] leading-relaxed max-w-xl">
              Connect your LinkedIn once. Every morning, JobPulse scans{" "}
              <span className="font-medium text-[#09090B]">
                LinkedIn, Internshala, Naukri, and Direct Company ATS boards
              </span>
              , extracts application deadlines and upcoming OA/walk-in dates, and publishes a crisp daily digest to your feed on schedule.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center gap-2.5 h-11 px-5 rounded-xl bg-[#0A66C2] hover:bg-[#004182] text-white text-sm font-medium transition-colors shadow-xs"
              >
                <LinkedInIcon className="h-4 w-4" />
                <span>Connect LinkedIn to Start</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/radar"
                className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-xl bg-white border border-zinc-200 hover:bg-zinc-50 text-sm font-medium text-[#09090B] transition-colors shadow-xs"
              >
                <Radar className="h-4 w-4 text-[#0A66C2]" />
                <span>Explore Live Radar</span>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs text-[#71717A]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                Official OAuth 2.0 scopes
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                Review-first or Full Autopilot
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                Clean shareable digest link
              </span>
            </div>
          </div>

          {/* Right Mock LinkedIn Post Card */}
          <div className="lg:col-span-6">
            <div className="mb-2.5 flex items-center justify-between px-1">
              <span className="text-xs font-medium text-[#71717A] uppercase tracking-wider">
                Live Auto-Generated Post Example
              </span>
              <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                Auto-scheduled 8:00 AM IST
              </span>
            </div>
            <LinkedInPostPreview
              authorName={session.name}
              authorHeadline={session.headline}
              timestampLabel="Today • 8:00 AM"
              content={draftText}
              includeShareableLink={true}
            />
          </div>
        </div>

        {/* 3-Step Horizontal Flow Cards */}
        <section className="mt-16 pt-12 border-t border-zinc-200/80">
          <div className="mb-6">
            <h2 className="text-lg font-semibold tracking-tight text-[#09090B]">
              Set up once. Run every morning.
            </h2>
            <p className="text-sm text-[#52525B] mt-1">
              Built for tech creators, campus leads, and career curators who want zero manual copy-pasting.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-xs space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#0A66C2] bg-[#0A66C2]/10 px-2.5 py-0.5 rounded-full tabular-nums">
                  Step 1
                </span>
                <ShieldCheck className="h-4 w-4 text-[#71717A]" />
              </div>
              <h3 className="text-sm font-semibold text-[#09090B]">
                Connect Session
              </h3>
              <p className="text-xs text-[#52525B] leading-relaxed">
                Sign in with LinkedIn OAuth once to establish a persistent 60-day session with expiry alerts 5 days in advance.
              </p>
            </div>

            <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-xs space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#0A66C2] bg-[#0A66C2]/10 px-2.5 py-0.5 rounded-full tabular-nums">
                  Step 2
                </span>
                <Sparkles className="h-4 w-4 text-[#71717A]" />
              </div>
              <h3 className="text-sm font-semibold text-[#09090B]">
                Set Niche &amp; Platforms
              </h3>
              <p className="text-xs text-[#52525B] leading-relaxed">
                Pick target roles, experience levels, and job boards across LinkedIn, Internshala, Naukri, and Greenhouse/Lever ATS.
              </p>
            </div>

            <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-xs space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#0A66C2] bg-[#0A66C2]/10 px-2.5 py-0.5 rounded-full tabular-nums">
                  Step 3
                </span>
                <CalendarClock className="h-4 w-4 text-[#71717A]" />
              </div>
              <h3 className="text-sm font-semibold text-[#09090B]">
                Auto-Post Daily
              </h3>
              <p className="text-xs text-[#52525B] leading-relaxed">
                At 8:00 AM IST, JobPulse compiles roles, stipends, and confirmed interview/OA dates and publishes straight to your feed.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
