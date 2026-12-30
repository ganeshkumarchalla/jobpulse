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
          ? "bg-rose-50/70 border-rose-200 hover:bg-rose-50"
          : "bg-zinc-50/80 border-zinc-200/80 hover:bg-zinc-100/80"
      }`}
    >
      <div className="h-8 w-8 rounded-full bg-[#0A66C2] text-white flex items-center justify-center text-xs font-semibold shrink-0">
        AM
      </div>
      {!compact && (
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-[#09090B] truncate">
            {session.name}
          </p>
          <div className="flex items-center gap-1.5 mt-0.5">
            {isExpired ? (
              <>
                <span className="h-1.5 w-1.5 rounded-full bg-rose-500 shrink-0" />
                <span className="text-[11px] font-medium text-rose-700 truncate">
                  Reconnect Required
                </span>
              </>
            ) : (
              <>
                <span className="relative flex h-1.5 w-1.5 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
                </span>
                <span className="text-[11px] font-medium text-emerald-700 tabular-nums truncate">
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
