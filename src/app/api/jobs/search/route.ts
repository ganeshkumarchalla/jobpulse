import { NextResponse } from "next/server";
import { INITIAL_JOBS } from "@/lib/mock-data";
import { JobOpening } from "@/types/automator";

interface RemotiveJob {
  id: number;
  url: string;
  title: string;
  company_name: string;
  category: string;
  tags: string[];
  candidate_required_location: string;
  salary: string;
  publication_date: string;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") || "developer").trim();

  const liveJobs: JobOpening[] = [];

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);

    const res = await fetch(
      `https://remotive.com/api/remote-jobs?search=${encodeURIComponent(query)}&limit=4`,
      {
        signal: controller.signal,
        headers: { Accept: "application/json" },
        next: { revalidate: 300 },
      }
    );
    clearTimeout(timeout);

    if (res.ok) {
      const data = (await res.json()) as { jobs?: RemotiveJob[] };
      if (Array.isArray(data.jobs)) {
        data.jobs.slice(0, 4).forEach((item, idx) => {
          liveJobs.push({
            id: `live_remotive_${item.id}`,
            title: item.title,
            company: item.company_name,
            companyLogoText: item.company_name.slice(0, 2).toUpperCase(),
            platform: idx % 2 === 0 ? "Direct ATS" : "LinkedIn",
            location: item.candidate_required_location || "Remote",
            workMode: "Remote",
            compensation: item.salary?.trim() || "Competitive",
            experienceLevel: "Entry Level / Fresher",
            skills:
              item.tags && item.tags.length > 0
                ? item.tags.slice(0, 4)
                : ["TypeScript", "Remote"],
            applyBy: "2027-01-10",
            applyByLabel: "Jan 10",
            closingWithin48h: false,
            applyUrl: item.url,
            selectedForPost: false,
            fetchedAt: new Date().toISOString(),
          });
        });
      }
    }
  } catch {
    // Graceful fallback if offline or external API times out
  }

  const combined = [...INITIAL_JOBS, ...liveJobs];
  const deduped = Array.from(
    new Map(combined.map((j) => [`${j.title}-${j.company}`, j])).values()
  );

  return NextResponse.json({
    ok: true,
    source: liveJobs.length > 0 ? "live+curated" : "curated-fallback",
    liveCount: liveJobs.length,
    totalCount: deduped.length,
    jobs: deduped,
    syncedAt: new Date().toISOString(),
  });
}
