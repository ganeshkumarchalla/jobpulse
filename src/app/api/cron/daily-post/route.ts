import { NextResponse } from "next/server";
import { INITIAL_JOBS, INITIAL_SCHEDULE_CONFIG } from "@/lib/mock-data";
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

  const bestJobs = selectBestJobsForCharacterLimit(
    INITIAL_JOBS,
    INITIAL_SCHEDULE_CONFIG,
    "demo"
  );
  const selectedIds = new Set(bestJobs.map((j) => j.id));
  const preparedJobs = INITIAL_JOBS.map((j) => ({
    ...j,
    selectedForPost: selectedIds.has(j.id),
  }));

  const commentary = generateLinkedInPost(
    preparedJobs,
    INITIAL_SCHEDULE_CONFIG,
    "demo"
  );

  return NextResponse.json({
    ok: true,
    job: "daily-post",
    schedule: "30 2 * * * (8:00 AM IST)",
    includedRoles: bestJobs.length,
    charCount: commentary.length,
    withinLimit: commentary.length <= LINKEDIN_MAX_CHARS,
    executedAt: new Date().toISOString(),
  });
}
