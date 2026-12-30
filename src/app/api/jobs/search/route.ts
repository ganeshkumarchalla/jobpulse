import { NextResponse } from "next/server";
import { fetchLiveOfficialAtsJobs } from "@/lib/live-jobs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || "";

  const { jobs, companiesHit, rawScannedCount } =
    await fetchLiveOfficialAtsJobs(query);

  return NextResponse.json({
    ok: true,
    source: `${companiesHit.length} companies (${rawScannedCount} jobs scanned)`,
    companiesCount: companiesHit.length,
    rawScannedCount,
    totalCount: jobs.length,
    jobs,
    syncedAt: new Date().toISOString(),
  });
}
