import { NextResponse } from "next/server";
import { INITIAL_SCHEDULE_CONFIG } from "@/lib/mock-data";
import { fetchLiveOfficialAtsJobs } from "@/lib/live-jobs";
import {
  generateLinkedInPost,
  LINKEDIN_MAX_CHARS,
  selectBestJobsForCharacterLimit,
} from "@/lib/post-formatter";
import {
  listActiveAutopilotSessions,
  recordPublishLogInSupabase,
} from "@/lib/supabase-sessions";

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

  const activeUsers = await listActiveAutopilotSessions();
  const results: { personUrn: string; status: string; urn?: string }[] = [];

  for (const user of activeUsers) {
    const bestJobs = selectBestJobsForCharacterLimit(
      jobs,
      INITIAL_SCHEDULE_CONFIG,
      user.username
    );
    const selectedIds = new Set(bestJobs.map((j) => j.id));
    const preparedJobs = jobs.map((j) => ({
      ...j,
      selectedForPost: selectedIds.has(j.id),
    }));

    const commentary = generateLinkedInPost(
      preparedJobs,
      INITIAL_SCHEDULE_CONFIG,
      user.username
    );

    if (commentary.length > LINKEDIN_MAX_CHARS) continue;

    const liRes = await fetch("https://api.linkedin.com/v2/ugcPosts", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${user.accessToken}`,
        "Content-Type": "application/json",
        "X-Restli-Protocol-Version": "2.0.0",
      },
      body: JSON.stringify({
        author: user.person_urn,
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
      const postId =
        liRes.headers.get("x-restli-id") || `urn:li:share:${Date.now()}`;
      const linkedInUrl = `https://www.linkedin.com/feed/update/${postId}`;
      await recordPublishLogInSupabase({
        id: `log_${Date.now()}_${user.username}`,
        personUrn: user.person_urn,
        status: "Published",
        jobsCount: bestJobs.length,
        commentary,
        linkedInUrl,
      });
      results.push({ personUrn: user.person_urn, status: "published", urn: postId });
    } else {
      results.push({
        personUrn: user.person_urn,
        status: `failed_${liRes.status}`,
      });
    }
  }

  return NextResponse.json({
    ok: true,
    job: "daily-post",
    schedule: "30 2 * * * (8:00 AM IST)",
    usersProcessed: activeUsers.length,
    results,
    executedAt: new Date().toISOString(),
  });
}
