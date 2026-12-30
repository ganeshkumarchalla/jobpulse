"use client";

import * as React from "react";
import { RefreshCw, Save, Send, Link2, Sparkles } from "lucide-react";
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

  const isExpired = session.status === "expired";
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
      ? "text-rose-700"
      : charStatus === "warning"
        ? "text-amber-700"
        : "text-[#52525B]";

  return (
    <Card className="flex flex-col h-full">
      <CardHeader>
        <div>
          <h3 className="text-sm font-semibold text-[#09090B]">
            Post Editor &amp; Controls
          </h3>
          <p className="text-xs text-[#71717A] mt-0.5">
            Changes sync live to your LinkedIn preview
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <Button variant="secondary" size="sm" onClick={autoFitBestJobs}>
            <Sparkles className="h-3.5 w-3.5 text-[#0A66C2]" />
            <span>Auto-Fit Best Jobs</span>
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
          <label className="text-xs font-medium text-[#52525B]">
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
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? "bg-[#0A66C2]/10 text-[#0A66C2] border-[#0A66C2]/30"
                      : "bg-white text-[#52525B] border-zinc-200 hover:bg-zinc-50 hover:text-[#09090B]"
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
            className="text-xs font-medium text-[#52525B]"
          >
            Draft Commentary
          </label>
          <textarea
            id="linkedin-post-draft"
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            rows={13}
            className="w-full flex-1 min-h-[280px] rounded-xl border border-zinc-200 bg-zinc-50/40 px-3.5 py-3 text-[13px] leading-relaxed text-[#09090B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0A66C2]/25 focus:border-[#0A66C2] transition-colors resize-y"
          />

          {/* Live character counter & impression sweet-spot bar */}
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between text-xs gap-2">
              <div className="flex items-center gap-2">
                <span className="text-[#71717A]">LinkedIn character limit</span>
                <Badge variant={impressionZone.tone}>{impressionZone.label}</Badge>
              </div>
              <span className={`font-medium tabular-nums ${countColor}`}>
                {charCount.toLocaleString()} / {LINKEDIN_MAX_CHARS.toLocaleString()} chars
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-zinc-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-200 ${barColor}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Clean shareable digest link toggle */}
        <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200/80 bg-zinc-50/60 px-3.5 py-2.5">
          <div className="flex items-start gap-2.5 min-w-0">
            <Link2 className="h-4 w-4 text-[#0A66C2] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#09090B]">
                Include clean shareable digest link
              </p>
              <p className="text-[11px] text-[#71717A] truncate">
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
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1 border-t border-zinc-100">
          <Button variant="secondary" size="md" onClick={saveDraft}>
            <Save className="h-3.5 w-3.5" />
            <span>Save Draft</span>
          </Button>

          <Button
            variant="linkedin"
            size="md"
            loading={isPublishing}
            disabled={isExpired || charStatus === "exceeded"}
            onClick={publishNow}
            title={
              isExpired
                ? "Reconnect your LinkedIn session to publish"
                : undefined
            }
          >
            <Send className="h-3.5 w-3.5" />
            <span>
              {isExpired
                ? "Reconnect Required to Publish"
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
