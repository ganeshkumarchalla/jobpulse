import { NextResponse } from "next/server";
import { fetchLiveOfficialAtsJobs } from "@/lib/live-jobs";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const { jobs, companiesHit } = await fetchLiveOfficialAtsJobs();

  return NextResponse.json({
    ok: true,
    job: "scan-jobs",
    schedule: "0 1 * * * (6:30 AM IST)",
    companiesScanned: companiesHit.length,
    jobsFound: jobs.length,
    scannedAt: new Date().toISOString(),
  });
}
