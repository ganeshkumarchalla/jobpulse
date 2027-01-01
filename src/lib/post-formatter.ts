import { JobOpening, PostFormat, PostScheduleConfig } from "@/types/automator";
import { generateDailyReachHashtags } from "@/lib/seo-keywords";

export const LINKEDIN_MAX_CHARS = 3000;
export const LINKEDIN_WARN_CHARS = 2600;
export const LINKEDIN_IMPRESSION_MIN = 1100;
export const LINKEDIN_IMPRESSION_MAX = 1850;

export function formatCurrentDigestDate(): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date());
}

/**
 * Scores jobs for LinkedIn impression potential & relevance:
 * - Confirmed interview/OA dates boost saves & shares (+35)
 * - Closing within 48h creates urgency (+20)
 * - Explicit compensation in INR/LPA boosts CTR (+15)
 * - Remote / Hybrid flexibility (+10)
 */
export function scoreJobForImpressions(job: JobOpening): number {
  let score = 50;
  if (job.interviewLabel) score += 35;
  if (job.closingWithin48h) score += 20;
  if (job.compensation && job.compensation !== "Competitive") score += 15;
  if (job.workMode === "Remote" || job.workMode === "Hybrid") score += 10;
  return score;
}

/**
 * Selects the highest-scoring jobs that fit cleanly within LinkedIn's
 * character budget (targeting the 1,100-1,850 char impression sweet spot
 * and never exceeding 3,000 chars).
 */
export function selectBestJobsForCharacterLimit(
  allJobs: JobOpening[],
  config: PostScheduleConfig,
  username: string = "demo"
): JobOpening[] {
  const ranked = [...allJobs].sort(
    (a, b) => scoreJobForImpressions(b) - scoreJobForImpressions(a)
  );

  const chosen: JobOpening[] = [];
  for (const job of ranked) {
    if (chosen.length >= config.maxRolesPerPost) break;
    const candidate = [...chosen, { ...job, selectedForPost: true }];
    const previewText = generateLinkedInPost(candidate, config, username);
    if (previewText.length <= LINKEDIN_IMPRESSION_MAX || chosen.length < 3) {
      if (previewText.length <= LINKEDIN_MAX_CHARS) {
        chosen.push(job);
      }
    }
  }
  return chosen;
}

export function generateLinkedInPost(
  jobs: JobOpening[],
  config: PostScheduleConfig,
  username: string = "demo"
): string {
  const selected = jobs
    .filter((job) => job.selectedForPost)
    .slice(0, config.maxRolesPerPost);

  const dateLabel = formatCurrentDigestDate();
  const hook = config.openingHook.replace("{date}", dateLabel);
  const autoSeoTags = generateDailyReachHashtags(selected);
  const customTags = (config.hashtags || [])
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => (t.startsWith("#") ? t : `#${t}`));
  const mergedTags = Array.from(new Set([...customTags, ...autoSeoTags]));
  const hashtagLine = mergedTags.join(" ");
  const appBase = (
    process.env.NEXT_PUBLIC_APP_URL || "https://jobpulse-flax.vercel.app"
  ).replace(/\/+$/, "");
  const digestUrl = `${appBase}/u/${encodeURIComponent(username)}/today`;

  if (selected.length === 0) {
    return [
      hook,
      "",
      "No roles are currently selected for today's digest.",
      "Head to Job & Date Radar to select openings to include.",
      "",
      config.closingCta,
      "",
      hashtagLine,
    ].join("\n");
  }

  const ordered = config.prioritizeConfirmedDates
    ? [...selected].sort((a, b) => {
        const aScore = scoreJobForImpressions(a);
        const bScore = scoreJobForImpressions(b);
        return bScore - aScore;
      })
    : selected;

  let bodyLines: string[] = [];

  if (config.postFormat === "crisp-digest") {
    bodyLines = ordered.map((job, idx) => {
      const dateTag = job.interviewLabel
        ? ` | ${job.interviewLabel}`
        : ` | Apply by ${job.applyByLabel}`;
      const linkSuffix = config.includeShareableLink
        ? ""
        : `\n   Apply (${job.platform}): ${job.applyUrl}`;
      return `${idx + 1}. ${job.title} — ${job.company}\n   ${job.location} (${job.workMode}) • ${job.compensation}${dateTag}${linkSuffix}`;
    });
  } else if (config.postFormat === "creator-hook") {
    const withDates = ordered.filter((j) => j.interviewLabel).length;
    bodyLines = [
      `Scanned 47+ listings across LinkedIn, Internshala, Naukri & company ATS boards this morning.`,
      `Filtered down to ${ordered.length} high-signal roles (${withDates} with confirmed OA / interview dates):`,
      "",
      ...ordered.map((job) => {
        const dateNote = job.interviewLabel
          ? ` — [${job.interviewLabel}]`
          : ` — [Closes ${job.applyByLabel}]`;
        const linkSuffix = config.includeShareableLink
          ? ""
          : `\n  -> ${job.applyUrl}`;
        return `• ${job.company}: ${job.title} (${job.compensation}, ${job.workMode})${dateNote}${linkSuffix}`;
      }),
    ];
  } else {
    const datedJobs = ordered.filter((j) => j.interviewLabel);
    const rollingJobs = ordered.filter((j) => !j.interviewLabel);

    if (datedJobs.length > 0) {
      bodyLines.push("CONFIRMED INTERVIEW / OA DATES:");
      datedJobs.forEach((job) => {
        const linkSuffix = config.includeShareableLink
          ? ""
          : ` (${job.applyUrl})`;
        bodyLines.push(
          `• [${job.interviewLabel}] ${job.title} @ ${job.company} — ${job.compensation} (${job.workMode})${linkSuffix}`
        );
      });
    }

    if (rollingJobs.length > 0) {
      if (datedJobs.length > 0) bodyLines.push("");
      bodyLines.push("CLOSING SOON / ROLLING APPLICATIONS:");
      rollingJobs.forEach((job) => {
        const linkSuffix = config.includeShareableLink
          ? ""
          : ` (${job.applyUrl})`;
        bodyLines.push(
          `• [Apply by ${job.applyByLabel}] ${job.title} @ ${job.company} — ${job.compensation} (${job.workMode})${linkSuffix}`
        );
      });
    }
  }

  const footerParts: string[] = [];
  if (config.includeShareableLink) {
    footerParts.push(
      `All direct apply links & date reminders in one clean page:\n${digestUrl}`
    );
  }
  if (config.closingCta.trim()) {
    footerParts.push(config.closingCta.trim());
  }
  if (hashtagLine.trim()) {
    footerParts.push(hashtagLine.trim());
  }

  return [hook, "", ...bodyLines, "", ...footerParts.join("\n\n").split("\n")].join(
    "\n"
  );
}

export function getCharCountStatus(
  length: number
): "normal" | "warning" | "exceeded" {
  if (length > LINKEDIN_MAX_CHARS) return "exceeded";
  if (length > LINKEDIN_WARN_CHARS) return "warning";
  return "normal";
}

export function getImpressionZone(length: number): {
  label: string;
  tone: "emerald" | "amber" | "rose" | "neutral";
} {
  if (length > LINKEDIN_MAX_CHARS) {
    return { label: "Over 3,000 limit", tone: "rose" };
  }
  if (length >= LINKEDIN_IMPRESSION_MIN && length <= LINKEDIN_IMPRESSION_MAX) {
    return { label: "Optimal for Impressions", tone: "emerald" };
  }
  if (length > LINKEDIN_WARN_CHARS) {
    return { label: "Near Limit (2,600+)", tone: "amber" };
  }
  if (length < LINKEDIN_IMPRESSION_MIN) {
    return { label: "Concise Digest", tone: "neutral" };
  }
  return { label: "Good Length", tone: "emerald" };
}

export const POST_FORMAT_LABELS: Record<PostFormat, string> = {
  "crisp-digest": "Crisp Bullet Digest",
  "creator-hook": "High-Reach Creator Hook",
  "dates-first": "Dates-First Alert",
};
