import { NextResponse } from "next/server";
import { INITIAL_SCHEDULE_CONFIG } from "@/lib/mock-data";
import { fetchLiveOfficialAtsJobs } from "@/lib/live-jobs";
import {
  generateLinkedInPost,
  LINKEDIN_MAX_CHARS,
  selectBestJobsForCharacterLimit,
} from "@/lib/post-formatter";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const { jobs } = await fetchLiveOfficialAtsJobs();
  if (jobs.length === 0) {
    return NextResponse.json({
      ok: true,
      job: "daily-post",
      status: "skipped_no_jobs",
      executedAt: new Date().toISOString(),
    });
  }

  const bestJobs = selectBestJobsForCharacterLimit(
    jobs,
    INITIAL_SCHEDULE_CONFIG,
    "demo"
  );
  const selectedIds = new Set(bestJobs.map((j) => j.id));
  const preparedJobs = jobs.map((j) => ({
    ...j,
    selectedForPost: selectedIds.has(j.id),
  }));

  const commentary = generateLinkedInPost(
    preparedJobs,
    INITIAL_SCHEDULE_CONFIG,
    "demo"
  );

  // If a persistent system LinkedIn token is configured in env, publish automatically
  const systemToken = process.env.LINKEDIN_SYSTEM_ACCESS_TOKEN;
  const systemUrn = process.env.LINKEDIN_SYSTEM_PERSON_URN;
  let publishedUrn: string | null = null;

  if (systemToken && systemUrn && commentary.length <= LINKEDIN_MAX_CHARS) {
    const liRes = await fetch("https://api.linkedin.com/v2/ugcPosts", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${systemToken}`,
        "Content-Type": "application/json",
        "X-Restli-Protocol-Version": "2.0.0",
      },
      body: JSON.stringify({
        author: systemUrn,
        lifecycleState: "PUBLISHED",
        specificContent: {
          "com.linkedin.ugc.ShareContent": {
            shareCommentary: { text: commentary },
            shareMediaCategory: "NONE",
          },
        },
        visibility: {
          "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC",
        },
      }),
    });

    if (liRes.ok) {
      publishedUrn = liRes.headers.get("x-restli-id");
    }
  }

  return NextResponse.json({
    ok: true,
    job: "daily-post",
    schedule: "30 2 * * * (8:00 AM IST)",
    includedRoles: bestJobs.length,
    charCount: commentary.length,
    withinLimit: commentary.length <= LINKEDIN_MAX_CHARS,
    publishedToLinkedIn: Boolean(publishedUrn),
    publishedUrn,
    executedAt: new Date().toISOString(),
  });
}
