"use client";

import * as React from "react";
import { RefreshCw, Save, Send, Link2, Sparkles, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useAutomator } from "@/context/automator-context";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import { Badge } from "@/components/ui/Badge";
import {
  getCharCountStatus,
  getImpressionZone,
  LINKEDIN_MAX_CHARS,
  POST_FORMAT_LABELS,
} from "@/lib/post-formatter";
import { PostFormat } from "@/types/automator";

const FORMAT_OPTIONS: PostFormat[] = [
  "crisp-digest",
  "creator-hook",
  "dates-first",
];

export function PostComposer() {
  const {
    session,
    oauthConfigured,
    config,
    draftText,
    isPublishing,
    setDraftText,
    setPostFormat,
    setIncludeShareableLink,
    regenerateDraft,
    autoFitBestJobs,
    saveDraft,
    publishNow,
  } = useAutomator();

  const isConnected = Boolean(session.isRealOAuth) && session.status !== "expired";
  const charCount = draftText.length;
  const charStatus = getCharCountStatus(charCount);
  const impressionZone = getImpressionZone(charCount);
  const pct = Math.min(100, Math.round((charCount / LINKEDIN_MAX_CHARS) * 100));

  const barColor =
    charStatus === "exceeded"
      ? "bg-rose-500"
      : charStatus === "warning"
        ? "bg-amber-500"
        : "bg-[#0A66C2]";

  const countColor =
    charStatus === "exceeded"
      ? "text-rose-700 dark:text-rose-400"
      : charStatus === "warning"
        ? "text-amber-700 dark:text-amber-400"
        : "text-[#52525B] dark:text-zinc-400";

  return (
    <Card staggerIndex={6} className="flex flex-col h-full">
      <CardHeader className="flex-wrap">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-[#09090B] dark:text-white truncate">
            Post Editor &amp; Controls
          </h3>
          <p className="text-xs text-[#71717A] dark:text-zinc-400 mt-0.5 truncate">
            Changes sync live to your LinkedIn preview
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <Button variant="secondary" size="sm" onClick={autoFitBestJobs}>
            <Sparkles className="h-3.5 w-3.5 text-[#0A66C2]" />
            <span>Auto-Fit</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={regenerateDraft}>
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Regenerate</span>
          </Button>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col gap-4">
        {/* Format selector pills */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[#52525B] dark:text-zinc-400">
            Post Format
          </label>
          <div className="flex flex-wrap gap-1.5">
            {FORMAT_OPTIONS.map((fmt) => {
              const active = config.postFormat === fmt;
              return (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setPostFormat(fmt)}
                  className={`apple-press whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? "bg-[#0A66C2]/10 dark:bg-[#0A66C2]/20 text-[#0A66C2] dark:text-[#60A5FA] border-[#0A66C2]/30 dark:border-[#0A66C2]/40"
                      : "bg-white dark:bg-[#18181B] text-[#52525B] dark:text-zinc-300 border-zinc-200 dark:border-white/10 hover:bg-zinc-50 dark:hover:bg-white/[0.08] hover:text-[#09090B] dark:hover:text-white"
                  }`}
                >
                  {POST_FORMAT_LABELS[fmt]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Editable textarea */}
        <div className="flex-1 flex flex-col gap-1.5">
          <label
            htmlFor="linkedin-post-draft"
            className="text-xs font-medium text-[#52525B] dark:text-zinc-400"
          >
            Draft Commentary
          </label>
          <textarea
            id="linkedin-post-draft"
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            rows={13}
            className="w-full flex-1 min-h-[280px] rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50/40 dark:bg-[#09090B]/60 px-3.5 py-3 text-[13px] leading-relaxed text-[#09090B] dark:text-zinc-100 focus:bg-white dark:focus:bg-[#09090B] focus:outline-none focus:ring-2 focus:ring-[#0A66C2]/25 focus:border-[#0A66C2] transition-colors resize-y"
          />

          {/* Live character counter & impression sweet-spot bar */}
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between text-xs gap-2">
              <div className="flex items-center gap-2">
                <span className="text-[#71717A] dark:text-zinc-400">LinkedIn character limit</span>
                <Badge variant={impressionZone.tone}>{impressionZone.label}</Badge>
              </div>
              <span className={`font-medium tabular-nums ${countColor}`}>
                {charCount.toLocaleString()} / {LINKEDIN_MAX_CHARS.toLocaleString()} chars
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-zinc-100 dark:bg-white/10 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-200 ${barColor}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Clean shareable digest link toggle */}
        <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200/80 dark:border-white/[0.08] bg-zinc-50/60 dark:bg-white/[0.03] px-3.5 py-2.5">
          <div className="flex items-start gap-2.5 min-w-0">
            <Link2 className="h-4 w-4 text-[#0A66C2] dark:text-[#60A5FA] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-xs font-medium text-[#09090B] dark:text-zinc-100">
                  Include clean shareable digest link
                </p>
                <Link
                  href={`/u/${session.username}/today`}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0A66C2] dark:text-[#8ed5ff] hover:underline"
                >
                  <span>Open</span>
                  <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
              <p className="text-[11px] text-[#71717A] dark:text-zinc-400 truncate">
                Use jobpulse.app/u/{session.username}/today instead of raw apply URLs
              </p>
            </div>
          </div>
          <Switch
            size="sm"
            checked={config.includeShareableLink}
            onCheckedChange={setIncludeShareableLink}
            ariaLabel="Toggle clean shareable digest link"
          />
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1 border-t border-zinc-100 dark:border-white/[0.07]">
          <Button variant="secondary" size="md" onClick={saveDraft}>
            <Save className="h-3.5 w-3.5" />
            <span>Save Draft</span>
          </Button>

          <Button
            variant="linkedin"
            size="md"
            loading={isPublishing}
            disabled={charStatus === "exceeded"}
            onClick={() => {
              if (!isConnected) {
                window.location.href = oauthConfigured
                  ? "/api/auth/linkedin"
                  : "/settings";
                return;
              }
              publishNow();
            }}
          >
            <Send className="h-3.5 w-3.5" />
            <span>
              {!isConnected
                ? "Connect LinkedIn to Publish"
                : isPublishing
                  ? "Publishing..."
                  : "Publish to LinkedIn Now"}
            </span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
