"use client";

import * as React from "react";
import { ShieldCheck, Unplug } from "lucide-react";
import { useAutomator } from "@/context/automator-context";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { LinkedInIcon } from "@/components/ui/LinkedInIcon";
import { UserAvatar } from "@/components/ui/UserAvatar";

export default function SettingsPage() {
  const {
    session,
    oauthConfigured,
    reconnectLinkedIn,
    revokeSession,
  } = useAutomator();

  const isExpired = session.status === "expired";

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="stagger-in" style={{ "--stagger": 0 } as React.CSSProperties}>
        <h2 className="text-lg font-semibold text-[#09090B] dark:text-[#eef4ff] tracking-tight">
          Session &amp; Settings
        </h2>
        <p className="text-xs text-[#71717A] dark:text-[#a8bbe0] mt-0.5">
          Manage your 60-day LinkedIn OAuth connection.
        </p>
      </div>

      {/* LinkedIn OAuth Connection Card */}
      <Card staggerIndex={1}>
        <CardHeader>
          <div className="flex items-center gap-3">
            <UserAvatar
              name={session.name}
              avatarUrl={session.avatarUrl}
              size="md"
            />
            <div>
              <h3 className="text-sm font-semibold text-[#09090B] dark:text-[#eef4ff]">
                {session.name}
              </h3>
              <p className="text-xs text-[#71717A] dark:text-[#a8bbe0]">
                {session.isRealOAuth
                  ? "Connected LinkedIn Account"
                  : "Persistent 60-day LinkedIn session"}
              </p>
            </div>
          </div>
          {isExpired ? (
            <Badge variant="rose">Reconnect Required</Badge>
          ) : (
            <Badge variant="neutral">
              Active • {session.daysRemaining}d left
            </Badge>
          )}
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-2xl bg-zinc-50/70 dark:bg-white/[0.04] border border-zinc-200/70 dark:border-white/[0.08] p-4 text-xs">
            <div>
              <span className="text-[#71717A] dark:text-[#a8bbe0] block">
                Account Status
              </span>
              <span className="font-semibold text-[#09090B] dark:text-[#eef4ff] mt-0.5 block">
                {session.isRealOAuth ? "Real LinkedIn OAuth" : "Demo Session"}
              </span>
            </div>
            <div>
              <span className="text-[#71717A] dark:text-[#a8bbe0] block">
                LinkedIn Member ID
              </span>
              <code className="font-mono text-[#09090B] dark:text-zinc-200 mt-0.5 block truncate">
                {session.personUrn}
              </code>
            </div>
            <div>
              <span className="text-[#71717A] dark:text-[#a8bbe0] block">
                Token Expiry Countdown
              </span>
              <span className="font-semibold text-[#09090B] dark:text-[#eef4ff] tabular-nums mt-0.5 block">
                {isExpired
                  ? "Expired (0 days left)"
                  : `${session.daysRemaining} of ${session.totalDays} days left`}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 text-xs text-[#52525B] dark:text-[#a8bbe0]">
              <ShieldCheck className="h-4 w-4 text-[#0A66C2] dark:text-[#8ed5ff] shrink-0" />
              <span>
                {session.isRealOAuth
                  ? "Connected via real LinkedIn OAuth 2.0 (httpOnly cookie)."
                  : "Tokens are encrypted at rest and never shared."}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button variant="linkedin" size="sm" onClick={reconnectLinkedIn}>
                <LinkedInIcon className="h-3.5 w-3.5" />
                <span>
                  {oauthConfigured
                    ? session.isRealOAuth
                      ? "Reconnect LinkedIn"
                      : "Connect Real LinkedIn Account"
                    : "Reconnect LinkedIn (Demo)"}
                </span>
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={revokeSession}
                disabled={isExpired}
              >
                <Unplug className="h-3.5 w-3.5" />
                <span>Disconnect &amp; Revoke</span>
              </Button>
            </div>
          </div>

          {!oauthConfigured && (
            <div className="rounded-xl border border-amber-200/90 dark:border-amber-500/25 bg-amber-50/70 dark:bg-amber-500/10 p-4 text-xs space-y-2">
              <p className="font-semibold text-amber-950 dark:text-amber-200">
                Enable Real LinkedIn Account Sign-In
              </p>
              <p className="text-amber-900 dark:text-amber-200/80 leading-relaxed">
                Add these environment variables in your Vercel Project Settings (or{" "}
                <code className="font-mono">.env.local</code>) from the{" "}
                <a
                  href="https://www.linkedin.com/developers/apps"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-medium"
                >
                  LinkedIn Developer Portal
                </a>
                :
              </p>
              <div className="rounded-lg bg-white/90 dark:bg-[#09090B]/70 border border-amber-200/80 dark:border-amber-500/20 p-2.5 font-mono text-[11px] text-[#09090B] dark:text-zinc-200 space-y-1">
                <div>LINKEDIN_CLIENT_ID=your_client_id</div>
                <div>LINKEDIN_CLIENT_SECRET=your_client_secret</div>
                <div>NEXT_PUBLIC_APP_URL=https://jobpulse-flax.vercel.app</div>
                <div className="text-[#52525B] dark:text-zinc-400 pt-1">
                  Authorized Redirect URL: https://jobpulse-flax.vercel.app/api/auth/linkedin/callback
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
