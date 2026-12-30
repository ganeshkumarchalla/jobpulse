import { NextResponse } from "next/server";
import { fetchLiveOfficialAtsJobs } from "@/lib/live-jobs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || "";

  const { jobs, companiesHit } = await fetchLiveOfficialAtsJobs(query);

  return NextResponse.json({
    ok: true,
    source:
      companiesHit.length > 0
        ? `Official ATS (${companiesHit.slice(0, 4).join(", ")}${
            companiesHit.length > 4 ? "…" : ""
          })`
        : "Official ATS",
    companiesHit,
    totalCount: jobs.length,
    jobs,
    syncedAt: new Date().toISOString(),
  });
}
