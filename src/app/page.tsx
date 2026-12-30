"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Moon, Sun, Users } from "lucide-react";
import { LinkedInIcon } from "@/components/ui/LinkedInIcon";
import { JobPulseLogo } from "@/components/ui/JobPulseLogo";
import { useAutomator } from "@/context/automator-context";

export default function LandingPage() {
  const { theme, toggleTheme, oauthConfigured, logs } = useAutomator();
  const activeCreators = 20 + logs.length;

  return (
    <div className="min-h-screen flex flex-col justify-between text-[var(--text-primary)]">
      {/* Sticky Frosted Topbar (automateyourmeals.in style) */}
      <header className="sticky top-0 z-30 h-16 border-b border-zinc-200/75 dark:border-white/[0.14] apple-glass">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-full flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <div className="h-[34px] w-[34px] rounded-[12px] liquid-glass flex items-center justify-center">
              <JobPulseLogo size="sm" showWordmark={false} />
            </div>
            <span className="font-semibold text-base tracking-[-0.02em] text-[#09090B] dark:text-[#eef4ff]">
              JobPulse
            </span>
          </Link>

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200/80 dark:border-white/[0.14] text-xs font-medium text-[#52525B] dark:text-[#a8bbe0] tabular-nums">
              <Users className="h-3.5 w-3.5 text-[#0A66C2] dark:text-[#8ed5ff]" />
              <span>{activeCreators}</span>
            </div>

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

            <Link
              href="/dashboard"
              className="apple-press inline-flex items-center h-8 px-4 rounded-full text-xs font-medium text-[#52525B] dark:text-[#eef4ff] hover:bg-zinc-100 dark:hover:bg-white/[0.08] transition-colors"
            >
              Open Dashboard
            </Link>
          </div>
        </div>
      </header>

      {/* Single-viewport 50/50 split hero */}
      <main className="flex-1 flex items-center">
        <div className="max-w-6xl w-full mx-auto px-5 sm:px-8 py-12 lg:py-0">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Column: Bold Tight-Tracked Headline + Concise Lead */}
            <div
              style={{ "--stagger": 0 } as React.CSSProperties}
              className="stagger-in lg:col-span-6 space-y-5"
            >
              <h1 className="text-4xl sm:text-5xl lg:text-[50px] font-bold tracking-[-0.03em] leading-[1.08] text-[#09090B] dark:text-[#eef4ff]">
                Automate every job post.
              </h1>

              <p className="text-[15px] sm:text-base text-[#52525B] dark:text-[#a8bbe0] leading-relaxed max-w-[50ch]">
                Connect your LinkedIn once. Every morning, JobPulse scans{" "}
                <span className="font-medium text-[#09090B] dark:text-[#eef4ff]">
                  LinkedIn, Internshala, Naukri, and Direct ATS boards
                </span>
                , extracts confirmed interview &amp; OA dates, and publishes an impression-optimized digest to your feed on schedule.
              </p>
            </div>

            {/* Right Column: Single Liquid Glass Action Card */}
            <div
              style={{ "--stagger": 1 } as React.CSSProperties}
              className="stagger-in lg:col-span-6 lg:max-w-[440px] lg:ml-auto w-full"
            >
              <div className="liquid-glass bg-white dark:bg-transparent border border-zinc-200/80 dark:border-white/[0.17] rounded-[28px] p-7 sm:p-8 shadow-xl space-y-6">
                <div className="space-y-1">
                  <h2 className="text-lg font-semibold tracking-tight text-[#09090B] dark:text-[#eef4ff]">
                    Get Started
                  </h2>
                  <p className="text-xs text-[#71717A] dark:text-[#a8bbe0]">
                    60-day persistent OAuth session • Zero manual posting
                  </p>
                </div>

                <div className="space-y-3">
                  {oauthConfigured ? (
                    <a
                      href="/api/auth/linkedin"
                      className="apple-press pill-white w-full h-11 px-5 rounded-full inline-flex items-center justify-center gap-2.5 text-sm font-semibold bg-[#0A66C2] text-white transition-all"
                    >
                      <LinkedInIcon className="h-4 w-4" />
                      <span>Connect LinkedIn to Start</span>
                      <ArrowRight className="h-4 w-4" />
                    </a>
                  ) : (
                    <Link
                      href="/dashboard"
                      className="apple-press pill-white w-full h-11 px-5 rounded-full inline-flex items-center justify-center gap-2.5 text-sm font-semibold bg-[#0A66C2] text-white transition-all"
                    >
                      <LinkedInIcon className="h-4 w-4" />
                      <span>Connect LinkedIn to Start</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}

                  <div className="relative flex items-center py-2">
                    <div className="flex-grow border-t border-zinc-200 dark:border-white/[0.14]" />
                    <span className="shrink mx-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#71717A] dark:text-[#6e85b0]">
                      Existing Session
                    </span>
                    <div className="flex-grow border-t border-zinc-200 dark:border-white/[0.14]" />
                  </div>

                  <Link
                    href="/dashboard"
                    className="apple-press w-full h-11 px-5 rounded-full inline-flex items-center justify-center gap-2 text-sm font-medium bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200 dark:border-white/[0.16] text-[#09090B] dark:text-[#eef4ff] hover:bg-zinc-200/70 dark:hover:bg-white/[0.11] transition-colors"
                  >
                    <span>Open Live Dashboard</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Clean 1-line Hub Footer */}
      <footer className="border-t border-zinc-200/75 dark:border-white/[0.12]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <p className="text-[#71717A] dark:text-[#a8bbe0]">
            Built with official LinkedIn OAuth 2.0 &amp; automated daily cron scheduling.
          </p>
          <div className="flex flex-wrap items-center gap-5 text-[#0A66C2] dark:text-[#8ed5ff] font-medium">
            <Link href="/radar" className="hover:underline">
              Live Radar
            </Link>
            <Link href="/u/demo/today" className="hover:underline">
              Daily Digest
            </Link>
            <Link href="/automation" className="hover:underline">
              Automation Rules
            </Link>
            <Link href="/settings" className="hover:underline">
              Session &amp; Settings
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
