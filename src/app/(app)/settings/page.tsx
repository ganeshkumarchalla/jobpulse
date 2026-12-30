"use client";

import * as React from "react";
import { ShieldCheck, Bell, Check, Unplug } from "lucide-react";
import { useAutomator } from "@/context/automator-context";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import { LinkedInIcon } from "@/components/ui/LinkedInIcon";
import { AlertSettings } from "@/types/automator";

export default function SettingsPage() {
  const {
    session,
    oauthConfigured,
    alertSettings,
    reconnectLinkedIn,
    revokeSession,
    updateAlertSettings,
  } = useAutomator();
  const [alertsDraft, setAlertsDraft] =
    React.useState<AlertSettings>(alertSettings);

  React.useEffect(() => {
    setAlertsDraft(alertSettings);
  }, [alertSettings]);

  const isExpired = session.status === "expired";

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="stagger-in" style={{ "--stagger": 0 } as React.CSSProperties}>
        <h2 className="text-lg font-semibold text-[#09090B] dark:text-white tracking-tight">
          Session &amp; Settings
        </h2>
        <p className="text-xs text-[#71717A] dark:text-zinc-400 mt-0.5">
          Manage your 60-day LinkedIn OAuth connection and expiry or failure alerts.
        </p>
      </div>

      {/* 1. LinkedIn OAuth Connection Card */}
      <Card staggerIndex={1}>
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-[#0A66C2]/10 dark:bg-[#0A66C2]/20 text-[#0A66C2] dark:text-[#60A5FA] flex items-center justify-center">
              <LinkedInIcon className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#09090B] dark:text-white">
                LinkedIn OAuth Connection
              </h3>
              <p className="text-xs text-[#71717A] dark:text-zinc-400">
                Persistent 60-day member social session
              </p>
            </div>
          </div>
          {isExpired ? (
            <Badge variant="rose">Reconnect Required</Badge>
          ) : (
            <Badge variant="emerald" pulseDot>
              Connected • {session.daysRemaining}d left
            </Badge>
          )}
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-zinc-50/70 dark:bg-white/[0.04] border border-zinc-200/70 dark:border-white/[0.08] p-4 text-xs">
            <div>
              <span className="text-[#71717A] dark:text-zinc-400 block">
                Connected Member
              </span>
              <span className="font-semibold text-[#09090B] dark:text-white mt-0.5 block">
                {session.name}
              </span>
            </div>
            <div>
              <span className="text-[#71717A] dark:text-zinc-400 block">
                LinkedIn Person URN
              </span>
              <code className="font-mono text-[#09090B] dark:text-zinc-200 mt-0.5 block">
                {session.personUrn}
              </code>
            </div>
            <div>
              <span className="text-[#71717A] dark:text-zinc-400 block">
                Token Expiry Countdown
              </span>
              <span className="font-semibold text-[#09090B] dark:text-white tabular-nums mt-0.5 block">
                {isExpired
                  ? "Expired (0 days remaining)"
                  : `${session.daysRemaining} of ${session.totalDays} days remaining`}
              </span>
            </div>
            <div>
              <span className="text-[#71717A] dark:text-zinc-400 block">
                Granted Scopes
              </span>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {session.scopes.map((scope) => (
                  <code
                    key={scope}
                    className="px-1.5 py-0.5 rounded bg-white dark:bg-[#18181B] border border-zinc-200 dark:border-white/10 text-[11px] font-mono text-[#52525B] dark:text-zinc-300"
                  >
                    {scope}
                  </code>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 text-xs text-[#52525B] dark:text-zinc-400">
              <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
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
                </a>{" "}
                with products <strong>Share on LinkedIn</strong> and{" "}
                <strong>Sign In with LinkedIn using OpenID Connect</strong> enabled:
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

      {/* 2. Session & Failure Alerts Card */}
      <Card staggerIndex={2}>
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-zinc-100 dark:bg-white/[0.06] text-[#09090B] dark:text-white flex items-center justify-center">
              <Bell className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#09090B] dark:text-white">
                Session &amp; Failure Alerts
              </h3>
              <p className="text-xs text-[#71717A] dark:text-zinc-400">
                Get notified 5 days before your 60-day LinkedIn session expires or if a scheduled post fails.
              </p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          {/* Email Notifications */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#09090B] dark:text-white">
                  Email Notifications
                </p>
                <p className="text-[11px] text-[#71717A] dark:text-zinc-400">
                  Receive expiry warnings and daily failure summaries via email.
                </p>
              </div>
              <Switch
                size="sm"
                checked={alertsDraft.emailEnabled}
                ariaLabel="Toggle email notifications"
                onCheckedChange={(emailEnabled) =>
                  setAlertsDraft((prev) => ({ ...prev, emailEnabled }))
                }
              />
            </div>

            {alertsDraft.emailEnabled && (
              <input
                type="email"
                value={alertsDraft.emailAddress}
                onChange={(e) =>
                  setAlertsDraft((prev) => ({
                    ...prev,
                    emailAddress: e.target.value,
                  }))
                }
                aria-label="Notification email address"
                className="w-full sm:max-w-md h-9 px-3.5 rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#09090B]/60 text-xs sm:text-sm text-[#09090B] dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-[#0A66C2]/25 focus:border-[#0A66C2]"
              />
            )}
          </div>

          {/* Telegram Bot Notifications */}
          <div className="space-y-2.5 pt-4 border-t border-zinc-100 dark:border-white/[0.07]">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#09090B] dark:text-white">
                  Telegram Bot Alerts
                </p>
                <p className="text-[11px] text-[#71717A] dark:text-zinc-400">
                  Instant ping when your LinkedIn token needs renewal or a post is queued for review.
                </p>
              </div>
              <Switch
                size="sm"
                checked={alertsDraft.telegramEnabled}
                ariaLabel="Toggle Telegram bot alerts"
                onCheckedChange={(telegramEnabled) =>
                  setAlertsDraft((prev) => ({ ...prev, telegramEnabled }))
                }
              />
            </div>

            {alertsDraft.telegramEnabled && (
              <input
                type="text"
                value={alertsDraft.telegramChatId}
                onChange={(e) =>
                  setAlertsDraft((prev) => ({
                    ...prev,
                    telegramChatId: e.target.value,
                  }))
                }
                aria-label="Telegram Chat ID"
                placeholder="Telegram Chat ID or @handle"
                className="w-full sm:max-w-md h-9 px-3.5 rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#09090B]/60 text-xs sm:text-sm font-mono text-[#09090B] dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-[#0A66C2]/25 focus:border-[#0A66C2]"
              />
            )}
          </div>

          <div className="pt-2 flex justify-end border-t border-zinc-100 dark:border-white/[0.07]">
            <Button
              variant="primary"
              size="sm"
              onClick={() => updateAlertSettings(alertsDraft)}
            >
              <Check className="h-3.5 w-3.5" />
              <span>Save Alert Settings</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
