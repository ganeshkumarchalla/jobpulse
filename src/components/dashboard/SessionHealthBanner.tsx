"use client";

import * as React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { useAutomator } from "@/context/automator-context";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { LinkedInIcon } from "@/components/ui/LinkedInIcon";
import { UserAvatar } from "@/components/ui/UserAvatar";

export function SessionHealthBanner() {
  const { session, oauthConfigured, refreshSession, reconnectLinkedIn } =
    useAutomator();
  const isExpired = session.status === "expired";

  if (isExpired) {
    return (
      <div
        role="alert"
        style={{ "--stagger": 0 } as React.CSSProperties}
        className="stagger-in rounded-[26px] border border-rose-200 dark:border-rose-500/25 bg-rose-50/85 dark:bg-rose-500/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
      >
        <div className="flex items-start gap-3.5">
          <div className="h-10 w-10 rounded-xl bg-rose-100 dark:bg-rose-500/20 border border-rose-200 dark:border-rose-500/30 flex items-center justify-center text-rose-700 dark:text-rose-400 shrink-0">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold text-rose-950 dark:text-rose-100">
                LinkedIn Session Expired — Reconnect Required
              </h2>
              <Badge variant="rose">Auto-Posting Paused</Badge>
            </div>
            <p className="text-xs text-rose-800 dark:text-rose-200/80 mt-1 leading-relaxed max-w-2xl">
              Your 60-day LinkedIn session has expired. Connect your LinkedIn account to resume automated daily job postings.
            </p>
          </div>
        </div>
        <Button
          variant="linkedin"
          size="md"
          onClick={reconnectLinkedIn}
          className="shrink-0"
        >
          <LinkedInIcon className="h-4 w-4" />
          <span>Reconnect LinkedIn Now</span>
        </Button>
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
            <Badge variant="neutral">
              {session.isRealOAuth ? "Connected LinkedIn" : "60-Day Session"}
            </Badge>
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

        {!session.isRealOAuth && oauthConfigured ? (
          <Button
            variant="linkedin"
            size="sm"
            onClick={reconnectLinkedIn}
            className="shrink-0"
          >
            <LinkedInIcon className="h-3.5 w-3.5" />
            <span>Connect Real Account</span>
          </Button>
        ) : (
          <Button
            variant="secondary"
            size="sm"
            onClick={refreshSession}
            className="shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Refresh Session</span>
          </Button>
        )}
      </div>
    </div>
  );
}
