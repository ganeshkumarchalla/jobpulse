"use client";

import * as React from "react";
import Link from "next/link";
import { useAutomator } from "@/context/automator-context";

export function SessionBadge({ compact = false }: { compact?: boolean }) {
  const { session } = useAutomator();
  const isExpired = session.status === "expired";

  return (
    <Link
      href="/settings"
      className={`flex items-center gap-2.5 rounded-xl border p-2.5 transition-colors ${
        isExpired
          ? "bg-rose-50/70 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/25 hover:bg-rose-50 dark:hover:bg-rose-500/15"
          : "bg-zinc-50/80 dark:bg-white/[0.04] border-zinc-200/80 dark:border-white/[0.08] hover:bg-zinc-100/80 dark:hover:bg-white/[0.08]"
      }`}
    >
      <div className="h-8 w-8 rounded-full bg-[#0A66C2] text-white flex items-center justify-center text-xs font-semibold shrink-0">
        AM
      </div>
      {!compact && (
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-[#09090B] dark:text-zinc-100 truncate">
            {session.name}
          </p>
          <div className="flex items-center gap-1.5 mt-0.5">
            {isExpired ? (
              <>
                <span className="h-1.5 w-1.5 rounded-full bg-rose-500 shrink-0" />
                <span className="text-[11px] font-medium text-rose-700 dark:text-rose-400 truncate">
                  Reconnect Required
                </span>
              </>
            ) : (
              <>
                <span className="relative flex h-1.5 w-1.5 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
                </span>
                <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 tabular-nums truncate">
                  Active • {session.daysRemaining}d left
                </span>
              </>
            )}
          </div>
        </div>
      )}
    </Link>
  );
}
