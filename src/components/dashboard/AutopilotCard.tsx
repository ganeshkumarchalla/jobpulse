"use client";

import * as React from "react";
import { Clock, ShieldAlert } from "lucide-react";
import { useAutomator } from "@/context/automator-context";
import { Card, CardContent } from "@/components/ui/Card";
import { Switch } from "@/components/ui/Switch";
import { Badge } from "@/components/ui/Badge";

function formatDuration(totalSeconds: number): string {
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
  const { config, session, toggleAutopilot, setAutomationMode } = useAutomator();
  const isExpired = session.status === "expired";

  // 08h 42m 19s = 8*3600 + 42*60 + 19 = 31339 seconds
  const [secondsLeft, setSecondsLeft] = React.useState(31339);

  React.useEffect(() => {
    if (!config.autopilotEnabled || isExpired) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 86400));
    }, 1000);
    return () => clearInterval(timer);
  }, [config.autopilotEnabled, isExpired]);

  return (
    <Card staggerIndex={1}>
      <CardContent className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        {/* Left: Autopilot Toggle & Countdown */}
        <div className="flex items-start sm:items-center gap-4">
          <Switch
            size="lg"
            checked={config.autopilotEnabled && !isExpired}
            disabled={isExpired}
            onCheckedChange={toggleAutopilot}
            ariaLabel="Toggle Daily Auto-Poster"
          />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-[#09090B] dark:text-white tracking-tight">
                Daily Auto-Poster
              </h2>
              {isExpired ? (
                <Badge variant="rose">
                  <ShieldAlert className="h-3 w-3" />
                  Paused (Session Expired)
                </Badge>
              ) : config.autopilotEnabled ? (
                <Badge variant="emerald" pulseDot>
                  ON • Autopilot Active
                </Badge>
              ) : (
                <Badge variant="neutral">OFF • Manual Only</Badge>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-xs text-[#52525B] dark:text-zinc-400">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#09090B] dark:text-zinc-100 tabular-nums">
                <Clock className="h-3.5 w-3.5 text-[#0A66C2] dark:text-[#60A5FA]" />
                Next post in {formatDuration(secondsLeft)}
              </span>
              <span className="text-zinc-300 dark:text-zinc-700">•</span>
              <span>Scheduled for Tomorrow, 8:00 AM IST</span>
            </div>
          </div>
        </div>

        {/* Right: Segmented Mode Control */}
        <div className="flex flex-col sm:items-end gap-1.5">
          <div
            className="inline-flex rounded-xl bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200/80 dark:border-white/10 p-1"
            role="group"
            aria-label="Automation mode"
          >
            <button
              type="button"
              onClick={() => setAutomationMode("full-autopilot")}
              className={`apple-press px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                config.mode === "full-autopilot"
                  ? "bg-white dark:bg-[#18181B] text-[#09090B] dark:text-white shadow-xs border border-zinc-200/70 dark:border-white/10"
                  : "text-[#52525B] dark:text-zinc-400 hover:text-[#09090B] dark:hover:text-white"
              }`}
            >
              Full Autopilot
            </button>
            <button
              type="button"
              onClick={() => setAutomationMode("review-first")}
              className={`apple-press px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                config.mode === "review-first"
                  ? "bg-white dark:bg-[#18181B] text-[#09090B] dark:text-white shadow-xs border border-zinc-200/70 dark:border-white/10"
                  : "text-[#52525B] dark:text-zinc-400 hover:text-[#09090B] dark:hover:text-white"
              }`}
            >
              Review First
            </button>
          </div>
          <p className="text-[11px] text-[#71717A] dark:text-zinc-400">
            {config.mode === "full-autopilot"
              ? "Publishes automatically at 8:00 AM IST"
              : "Queues draft at 7:00 AM IST and waits for your approval"}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
