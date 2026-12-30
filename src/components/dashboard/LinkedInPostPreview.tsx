"use client";

import * as React from "react";
import {
  Globe,
  ThumbsUp,
  MessageSquare,
  Repeat2,
  Send,
  ExternalLink,
} from "lucide-react";

interface LinkedInPostPreviewProps {
  authorName: string;
  authorHeadline: string;
  timestampLabel?: string;
  content: string;
  includeShareableLink?: boolean;
  digestUrl?: string;
}

function renderFormattedLine(line: string, lineIdx: number) {
  // Highlight hashtags and URLs cleanly
  const tokens = line.split(/(#[a-zA-Z0-9_]+|https?:\/\/[^\s]+)/g);
  return (
    <React.Fragment key={lineIdx}>
      {tokens.map((token, idx) => {
        if (token.startsWith("#")) {
          return (
            <span
              key={idx}
              className="text-[#0A66C2] font-medium hover:underline cursor-pointer"
            >
              {token}
            </span>
          );
        }
        if (token.startsWith("http://") || token.startsWith("https://")) {
          return (
            <span
              key={idx}
              className="text-[#0A66C2] hover:underline break-all cursor-pointer"
            >
              {token}
            </span>
          );
        }
        return <React.Fragment key={idx}>{token}</React.Fragment>;
      })}
      {"\n"}
    </React.Fragment>
  );
}

export function LinkedInPostPreview({
  authorName,
  authorHeadline,
  timestampLabel = "Just now",
  content,
  includeShareableLink = true,
  digestUrl = "jobpulse.app/u/demo/today",
}: LinkedInPostPreviewProps) {
  const initials = authorName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const lines = content.split("\n");

  return (
    <div
      style={{ "--stagger": 7 } as React.CSSProperties}
      className="stagger-in bg-white dark:bg-[#111114] border border-zinc-200/90 dark:border-white/[0.09] rounded-2xl shadow-[0_1px_2px_rgba(9,9,11,0.03),0_4px_12px_rgba(9,9,11,0.02)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.4),0_8px_24px_rgba(0,0,0,0.25)] overflow-hidden"
    >
      {/* LinkedIn Post Header */}
      <div className="p-4 pb-3 flex items-start gap-3">
        <div className="h-11 w-11 rounded-full bg-[#0A66C2] text-white flex items-center justify-center text-sm font-semibold shrink-0">
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="text-sm font-semibold text-[#09090B] dark:text-white truncate">
              {authorName}
            </p>
            <span className="text-xs text-[#71717A] dark:text-zinc-400">• 1st</span>
          </div>
          <p className="text-xs text-[#52525B] dark:text-zinc-400 truncate">{authorHeadline}</p>
          <p className="text-[11px] text-[#71717A] dark:text-zinc-500 flex items-center gap-1 mt-0.5">
            <span>{timestampLabel}</span>
            <span>•</span>
            <Globe className="h-3 w-3 inline" aria-hidden="true" />
          </p>
        </div>
      </div>

      {/* Post Commentary */}
      <div className="px-4 pb-3.5 text-[13.5px] leading-[1.55] text-[#09090B] dark:text-zinc-200 whitespace-pre-wrap break-words font-normal">
        {lines.map((line, i) => renderFormattedLine(line, i))}
      </div>

      {/* Optional Embedded Link Preview Card */}
      {includeShareableLink && (
        <div className="mx-4 mb-3.5 rounded-xl border border-zinc-200/90 dark:border-white/[0.08] bg-zinc-50/70 dark:bg-white/[0.04] overflow-hidden">
          <div className="px-3.5 py-2.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#09090B] dark:text-zinc-100 truncate">
                Today&apos;s Curated Tech Openings &amp; Interview Dates
              </p>
              <p className="text-[11px] text-[#71717A] dark:text-zinc-400 truncate mt-0.5">
                {digestUrl} • Direct apply links across LinkedIn, Internshala &amp; Naukri
              </p>
            </div>
            <ExternalLink className="h-4 w-4 text-[#0A66C2] dark:text-[#60A5FA] shrink-0" />
          </div>
        </div>
      )}

      {/* Subtle Engagement Divider & Action Bar */}
      <div className="px-4 py-2 border-t border-zinc-100 dark:border-white/[0.07] flex items-center justify-between text-[#52525B] dark:text-zinc-400">
        <button
          type="button"
          className="apple-press flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-white/[0.06] text-xs font-medium transition-colors cursor-pointer"
        >
          <ThumbsUp className="h-3.5 w-3.5" />
          <span>Like</span>
        </button>
        <button
          type="button"
          className="apple-press flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-white/[0.06] text-xs font-medium transition-colors cursor-pointer"
        >
          <MessageSquare className="h-3.5 w-3.5" />
          <span>Comment</span>
        </button>
        <button
          type="button"
          className="apple-press flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-white/[0.06] text-xs font-medium transition-colors cursor-pointer"
        >
          <Repeat2 className="h-3.5 w-3.5" />
          <span>Repost</span>
        </button>
        <button
          type="button"
          className="apple-press flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-white/[0.06] text-xs font-medium transition-colors cursor-pointer"
        >
          <Send className="h-3.5 w-3.5" />
          <span>Send</span>
        </button>
      </div>
    </div>
  );
}
