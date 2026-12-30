"use client";

import * as React from "react";
import { RefreshCw } from "lucide-react";
import { useAutomator } from "@/context/automator-context";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { LinkedInIcon } from "@/components/ui/LinkedInIcon";
import { UserAvatar } from "@/components/ui/UserAvatar";

export function SessionHealthBanner() {
  const { session, oauthConfigured, refreshSession } = useAutomator();
  const isConnected = Boolean(session.isRealOAuth) && session.status !== "expired";

  if (!isConnected) {
    return (
      <div
        style={{ "--stagger": 0 } as React.CSSProperties}
        className="stagger-in liquid-glass rounded-[26px] border border-zinc-200/80 dark:border-white/[0.16] bg-white dark:bg-transparent p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
      >
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="h-11 w-11 rounded-2xl bg-[#0A66C2]/12 dark:bg-[#0A66C2]/25 border border-[#0A66C2]/25 flex items-center justify-center text-[#0A66C2] dark:text-[#8ed5ff] shrink-0">
            <LinkedInIcon className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-semibold text-[#09090B] dark:text-[#eef4ff]">
              Connect LinkedIn to Automate Job Postings
            </h2>
            <p className="text-xs text-[#52525B] dark:text-[#a8bbe0] mt-0.5 leading-relaxed max-w-2xl">
              Authorize your LinkedIn profile once to enable daily 8:00 AM IST automated job digests and direct apply-link publishing.
            </p>
          </div>
        </div>
        <a
          href={oauthConfigured ? "/api/auth/linkedin" : "/settings"}
          className="apple-press pill-white inline-flex items-center justify-center gap-2 h-10 px-5 rounded-full bg-[#0A66C2] text-white text-xs sm:text-sm font-semibold shrink-0"
        >
          <LinkedInIcon className="h-4 w-4" />
          <span>Connect LinkedIn</span>
        </a>
      </div>
    );
  }

  const progressPct = Math.max(
    0,
    Math.min(100, Math.round((session.daysRemaining / session.totalDays) * 100))
  );

  return (
    <div
      style={{ "--stagger": 0 } as React.CSSProperties}
      className="stagger-in liquid-glass rounded-[26px] border border-zinc-200/75 dark:border-white/[0.16] bg-white dark:bg-transparent p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs"
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <UserAvatar
          name={session.name}
          avatarUrl={session.avatarUrl}
          size="md"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold text-[#09090B] dark:text-[#eef4ff] truncate">
              {session.name}
            </h2>
            <Badge variant="neutral">60-Day Session</Badge>
          </div>
          <p className="text-xs text-[#52525B] dark:text-[#a8bbe0] truncate mt-0.5">
            {session.headline}
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-4 lg:min-w-[360px]">
        <div className="flex-1 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#52525B] dark:text-[#a8bbe0] font-medium">
              Session validity
            </span>
            <span className="font-semibold text-[#09090B] dark:text-[#eef4ff] tabular-nums">
              {session.daysRemaining} of {session.totalDays} days remaining
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-zinc-100 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0A66C2] dark:bg-[#8ed5ff] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={refreshSession}
          className="shrink-0"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh Session</span>
        </Button>
      </div>
    </div>
  );
}
