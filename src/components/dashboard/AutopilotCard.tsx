"use client";

import * as React from "react";
import { Clock, Sparkles } from "lucide-react";
import { useAutomator } from "@/context/automator-context";
import { Card, CardContent } from "@/components/ui/Card";
import { Switch } from "@/components/ui/Switch";
import { Badge } from "@/components/ui/Badge";

const BEST_LINKEDIN_WINDOWS = [
  {
    time: "08:00",
    label: "8:00 AM IST",
    tag: "Best • Morning Commute (+38% reach)",
  },
  {
    time: "10:30",
    label: "10:30 AM IST",
    tag: "Recruiter Active Peak",
  },
  {
    time: "13:15",
    label: "1:15 PM IST",
    tag: "Lunch Scroll Peak",
  },
  {
    time: "18:30",
    label: "6:30 PM IST",
    tag: "Evening Engagement",
  },
];

function getSecondsUntilIstTime(targetHHMM: string): number {
  const [hh, mm] = targetHHMM.split(":").map(Number);
  const now = new Date();
  // Convert current UTC time to IST (+5:30)
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  const istNow = new Date(utcMs + 5.5 * 3600 * 1000);

  const target = new Date(istNow);
  target.setHours(hh || 8, mm || 0, 0, 0);
  if (target.getTime() <= istNow.getTime()) {
    target.setDate(target.getDate() + 1);
  }
  return Math.max(0, Math.floor((target.getTime() - istNow.getTime()) / 1000));
}

function formatDuration(totalSeconds: number | null): string {
  if (totalSeconds === null) return "--h --m --s";
  const safe = Math.max(0, totalSeconds);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return `${String(hours).padStart(2, "0")}h ${String(minutes).padStart(
    2,
    "0"
  )}m ${String(seconds).padStart(2, "0")}s`;
}

export function AutopilotCard() {
  const {
    config,
    session,
    toggleAutopilot,
    setAutomationMode,
    updateScheduleConfig,
  } = useAutomator();
  const isConnected = Boolean(session.isRealOAuth) && session.status !== "expired";

  const [secondsLeft, setSecondsLeft] = React.useState<number | null>(null);

  React.useEffect(() => {
    setSecondsLeft(getSecondsUntilIstTime(config.postTime));
    const timer = setInterval(() => {
      setSecondsLeft(getSecondsUntilIstTime(config.postTime));
    }, 1000);
    return () => clearInterval(timer);
  }, [config.postTime]);

  const activeWindow =
    BEST_LINKEDIN_WINDOWS.find((w) => w.time === config.postTime) ||
    BEST_LINKEDIN_WINDOWS[0];

  return (
    <Card staggerIndex={1}>
      <CardContent className="p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Left: Autopilot Toggle & Real IST Countdown */}
          <div className="flex items-start sm:items-center gap-4">
            <Switch
              size="lg"
              checked={config.autopilotEnabled && isConnected}
              disabled={!isConnected}
              onCheckedChange={toggleAutopilot}
              ariaLabel="Toggle Daily Auto-Poster"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold text-[#09090B] dark:text-[#eef4ff] tracking-tight">
                  Daily Auto-Poster
                </h2>
                {!isConnected ? (
                  <Badge variant="amber">Connect LinkedIn First</Badge>
                ) : config.autopilotEnabled ? (
                  <Badge variant="linkedin">ON • Daily at {activeWindow.label}</Badge>
                ) : (
                  <Badge variant="neutral">OFF • Manual Only</Badge>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-xs text-[#52525B] dark:text-[#a8bbe0]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#09090B] dark:text-[#eef4ff] tabular-nums">
                  <Clock className="h-3.5 w-3.5 text-[#0A66C2] dark:text-[#8ed5ff]" />
                  Next run in {formatDuration(secondsLeft)}
                </span>
                <span className="text-zinc-300 dark:text-white/20">•</span>
                <span>Every morning at {activeWindow.label}</span>
              </div>
            </div>
          </div>

          {/* Right: Segmented Mode Control */}
          <div className="flex flex-col sm:items-end gap-1.5">
            <div
              className="inline-flex rounded-full bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200/80 dark:border-white/[0.12] p-1"
              role="group"
              aria-label="Automation mode"
            >
              <button
                type="button"
                onClick={() => setAutomationMode("full-autopilot")}
                className={`apple-press whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  config.mode === "full-autopilot"
                    ? "bg-white dark:bg-[#18181B] text-[#09090B] dark:text-white shadow-xs border border-zinc-200/70 dark:border-white/10"
                    : "text-[#52525B] dark:text-[#a8bbe0] hover:text-[#09090B] dark:hover:text-white"
                }`}
              >
                Full Autopilot
              </button>
              <button
                type="button"
                onClick={() => setAutomationMode("review-first")}
                className={`apple-press whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  config.mode === "review-first"
                    ? "bg-white dark:bg-[#18181B] text-[#09090B] dark:text-white shadow-xs border border-zinc-200/70 dark:border-white/10"
                    : "text-[#52525B] dark:text-[#a8bbe0] hover:text-[#09090B] dark:hover:text-white"
                }`}
              >
                Review First
              </button>
            </div>
            <p className="text-[11px] text-[#71717A] dark:text-[#a8bbe0]">
              {config.mode === "full-autopilot"
                ? `Publishes automatically at ${activeWindow.label}`
                : "Queues draft at 7:00 AM IST and waits for approval"}
            </p>
          </div>
        </div>

        {/* Peak LinkedIn Posting Windows */}
        <div className="pt-4 border-t border-zinc-100 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#52525B] dark:text-[#a8bbe0]">
            <Sparkles className="h-3.5 w-3.5 text-[#0A66C2] dark:text-[#8ed5ff]" />
            <span>Peak LinkedIn Posting Windows:</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {BEST_LINKEDIN_WINDOWS.map((win) => {
              const active = config.postTime === win.time;
              return (
                <button
                  key={win.time}
                  type="button"
                  title={win.tag}
                  onClick={() =>
                    updateScheduleConfig({ ...config, postTime: win.time })
                  }
                  className={`apple-press whitespace-nowrap px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer tabular-nums ${
                    active
                      ? "bg-[#0A66C2]/12 dark:bg-[#8ed5ff]/15 text-[#0A66C2] dark:text-[#8ed5ff] border-[#0A66C2]/30 dark:border-[#8ed5ff]/40"
                      : "bg-white dark:bg-white/[0.04] text-[#52525B] dark:text-[#a8bbe0] border-zinc-200 dark:border-white/[0.12] hover:bg-zinc-50 dark:hover:bg-white/[0.08]"
                  }`}
                >
                  {win.label}
                  {win.time === "08:00" && " ★"}
                </button>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
