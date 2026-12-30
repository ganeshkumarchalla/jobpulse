"use client";

import * as React from "react";
import { AlertTriangle, RefreshCw, ShieldCheck } from "lucide-react";
import { useAutomator } from "@/context/automator-context";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { LinkedInIcon } from "@/components/ui/LinkedInIcon";

export function SessionHealthBanner() {
  const { session, refreshSession, reconnectLinkedIn } = useAutomator();
  const isExpired = session.status === "expired";

  if (isExpired) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-rose-200 bg-rose-50/85 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
      >
        <div className="flex items-start gap-3.5">
          <div className="h-10 w-10 rounded-xl bg-rose-100 border border-rose-200 flex items-center justify-center text-rose-700 shrink-0">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold text-rose-950">
                LinkedIn Session Expired — Reconnect Required
              </h2>
              <Badge variant="rose">Auto-Posting Paused</Badge>
            </div>
            <p className="text-xs text-rose-800 mt-1 leading-relaxed max-w-2xl">
              Your 60-day LinkedIn OAuth access token has expired or been revoked. Daily auto-posting is paused until you re-authenticate your LinkedIn session.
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
    <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs">
      <div className="flex items-start sm:items-center gap-3.5 min-w-0">
        <div className="h-11 w-11 rounded-full bg-[#0A66C2] text-white flex items-center justify-center text-sm font-semibold shrink-0">
          AM
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold text-[#09090B]">
              {session.name}
            </h2>
            <Badge variant="emerald" pulseDot>
              60-Day Session Active
            </Badge>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
            <span className="text-[11px] text-[#71717A] mr-1 flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Scopes:
            </span>
            {session.scopes.map((scope) => (
              <code
                key={scope}
                className="px-1.5 py-0.5 rounded-md bg-zinc-100 border border-zinc-200/80 text-[11px] font-mono text-[#52525B]"
              >
                {scope}
              </code>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-4 lg:min-w-[360px]">
        <div className="flex-1 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#52525B] font-medium">Session validity</span>
            <span className="font-semibold text-[#09090B] tabular-nums">
              {session.daysRemaining} of {session.totalDays} days remaining
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-zinc-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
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
