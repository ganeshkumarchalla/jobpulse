import { NextResponse } from "next/server";
import { fetchLiveOfficialAtsJobs } from "@/lib/live-jobs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || "";
  const page = Math.max(1, Number(searchParams.get("page") || "1") || 1);

  const { jobs, companiesHit, rawScannedCount } =
    await fetchLiveOfficialAtsJobs(query, page);

  return NextResponse.json({
    ok: true,
    page,
    source: `${companiesHit.length} companies (${rawScannedCount} jobs scanned)`,
    companiesCount: companiesHit.length,
    rawScannedCount,
    totalCount: jobs.length,
    jobs,
    syncedAt: new Date().toISOString(),
  });
}
