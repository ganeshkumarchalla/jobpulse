import { NextResponse } from "next/server";
import { INITIAL_SCHEDULE_CONFIG } from "@/lib/mock-data";
import { fetchLiveOfficialAtsJobs } from "@/lib/live-jobs";
import {
  generateLinkedInPost,
  LINKEDIN_MAX_CHARS,
  selectBestJobsForCharacterLimit,
} from "@/lib/post-formatter";
import {
  hasPublishedTodayInSupabase,
  listActiveAutopilotSessions,
  recordPublishLogInSupabase,
  timingSafeBearerMatch,
} from "@/lib/supabase-sessions";

function getIstParts(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value || "";
  const dateStr = `${get("year")}-${get("month")}-${get("day")}`;
  const hour = Number(get("hour")) % 24;
  const minute = Number(get("minute"));
  return { dateStr, hour, minute };
}

function isWithinPostTimeWindow(postTime: string, nowHour: number, nowMinute: number): boolean {
  const [hh, mm] = (postTime || "08:00").split(":").map(Number);
  if (Number.isNaN(hh) || Number.isNaN(mm)) return true;
  const schedMins = hh * 60 + mm;
  const nowMins = nowHour * 60 + nowMinute;
  const diff = (nowMins - schedMins + 1440) % 1440;
  return diff >= 0 && diff < 30;
}

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (!timingSafeBearerMatch(authHeader, process.env.CRON_SECRET)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const strictWindow = searchParams.get("window") === "1";
  const ist = getIstParts();
  const istDayStartUtcIso = new Date(`${ist.dateStr}T00:00:00+05:30`).toISOString();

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
    if (strictWindow && !isWithinPostTimeWindow(user.post_time, ist.hour, ist.minute)) {
      results.push({ personUrn: user.person_urn, status: "skipped_time_window" });
      continue;
    }

    const alreadySentToday = await hasPublishedTodayInSupabase(
      user.person_urn,
      istDayStartUtcIso
    );
    if (alreadySentToday) {
      results.push({ personUrn: user.person_urn, status: "skipped_already_published_today" });
      continue;
    }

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
