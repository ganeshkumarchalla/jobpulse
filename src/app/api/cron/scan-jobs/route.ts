import { NextResponse } from "next/server";
import { INITIAL_JOBS } from "@/lib/mock-data";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  let liveFetched = 0;
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(
      "https://remotive.com/api/remote-jobs?search=developer&limit=5",
      { signal: controller.signal, headers: { Accept: "application/json" } }
    );
    clearTimeout(timeout);
    if (res.ok) {
      const data = (await res.json()) as { jobs?: unknown[] };
      liveFetched = Array.isArray(data.jobs) ? data.jobs.length : 0;
    }
  } catch {
    // Fallback to curated boards if external source times out
  }

  return NextResponse.json({
    ok: true,
    job: "scan-jobs",
    schedule: "0 1 * * * (6:30 AM IST)",
    curatedCount: INITIAL_JOBS.length,
    liveFetched,
    scannedAt: new Date().toISOString(),
  });
}
