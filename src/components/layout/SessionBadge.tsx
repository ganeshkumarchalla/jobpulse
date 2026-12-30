"use client";

import * as React from "react";
import Link from "next/link";
import { useAutomator } from "@/context/automator-context";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { LinkedInIcon } from "@/components/ui/LinkedInIcon";

export function SessionBadge({ compact = false }: { compact?: boolean }) {
  const { session, oauthConfigured } = useAutomator();
  const isConnected = Boolean(session.isRealOAuth) && session.status !== "expired";

  if (!isConnected) {
    return (
      <a
        href={oauthConfigured ? "/api/auth/linkedin" : "/settings"}
        className="apple-press flex items-center gap-2.5 rounded-xl border p-2.5 bg-zinc-50/80 dark:bg-white/[0.04] border-zinc-200/80 dark:border-white/[0.12] hover:bg-zinc-100/80 dark:hover:bg-white/[0.08] transition-colors"
      >
        <div className="h-8 w-8 rounded-full bg-[#0A66C2] text-white flex items-center justify-center shrink-0">
          <LinkedInIcon className="h-3.5 w-3.5" />
        </div>
        {!compact && (
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[#09090B] dark:text-[#eef4ff] truncate">
              Connect LinkedIn
            </p>
            <p className="text-[11px] text-[#71717A] dark:text-[#a8bbe0] truncate">
              Required to auto-post
            </p>
          </div>
        )}
      </a>
    );
  }

  return (
    <Link
      href="/settings"
      className="flex items-center gap-2.5 rounded-xl border p-2.5 transition-colors bg-zinc-50/80 dark:bg-white/[0.04] border-zinc-200/80 dark:border-white/[0.08] hover:bg-zinc-100/80 dark:hover:bg-white/[0.08]"
    >
      <UserAvatar name={session.name} avatarUrl={session.avatarUrl} size="sm" />
      {!compact && (
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-[#09090B] dark:text-[#eef4ff] truncate">
            {session.name}
          </p>
          <span className="text-[11px] font-medium text-[#52525B] dark:text-[#a8bbe0] tabular-nums truncate block mt-0.5">
            Active • {session.daysRemaining}d left
          </span>
        </div>
      )}
    </Link>
  );
}
