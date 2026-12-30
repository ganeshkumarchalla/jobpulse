import { NextResponse } from "next/server";
import { JobOpening } from "@/types/automator";

interface RemotiveJob {
  id: number;
  url: string;
  title: string;
  company_name: string;
  tags: string[];
  candidate_required_location: string;
  salary: string;
  publication_date: string;
}

interface ArbeitnowJob {
  slug: string;
  company_name: string;
  title: string;
  remote: boolean;
  url: string;
  tags: string[];
  location: string;
  created_at: number;
}

interface MuseJob {
  id: number;
  name: string;
  publication_date: string;
  locations: { name: string }[];
  levels: { name: string }[];
  company: { name: string };
  refs: { landing_page: string };
}

function formatShortDate(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return "Rolling";
  return d.toLocaleDateString("en-US", { month: "short", day: "2-digit" });
}

async function fetchWithTimeout(url: string, ms = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
  } finally {
    clearTimeout(timer);
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") || "").trim().toLowerCase();

  const results: JobOpening[] = [];
  const sourcesHit: string[] = [];

  const [remotiveRes, arbeitnowRes, museRes] = await Promise.allSettled([
    fetchWithTimeout(
      `https://remotive.com/api/remote-jobs?limit=12${
        query ? `&search=${encodeURIComponent(query)}` : ""
      }`
    ),
    fetchWithTimeout("https://www.arbeitnow.com/api/job-board-api"),
    fetchWithTimeout(
      "https://www.themuse.com/api/public/jobs?category=Software%20Engineering&page=1"
    ),
  ]);

  // 1. Remotive (real remote tech jobs)
  if (remotiveRes.status === "fulfilled" && remotiveRes.value.ok) {
    try {
      const data = (await remotiveRes.value.json()) as { jobs?: RemotiveJob[] };
      if (Array.isArray(data.jobs)) {
        sourcesHit.push("Remotive");
        data.jobs.slice(0, 8).forEach((item, idx) => {
          const posted = item.publication_date?.split("T")[0] || "2026-12-30";
          results.push({
            id: `remotive_${item.id}`,
            title: item.title,
            company: item.company_name,
            companyLogoText: item.company_name.slice(0, 2).toUpperCase(),
            platform: "LinkedIn",
            location: item.candidate_required_location || "Remote",
            workMode: "Remote",
            compensation: item.salary?.trim() || "Not Disclosed",
            experienceLevel: item.title.toLowerCase().includes("intern")
              ? "Internship"
              : "Associate 1-3 yrs",
            skills:
              item.tags && item.tags.length > 0
                ? item.tags.slice(0, 4)
                : ["Engineering", "Remote"],
            applyBy: posted,
            applyByLabel: `Posted ${formatShortDate(posted)}`,
            closingWithin48h: false,
            applyUrl: item.url,
            selectedForPost: idx < 3,
            fetchedAt: new Date().toISOString(),
          });
        });
      }
    } catch {
      // ignore parse error
    }
  }

  // 2. Arbeitnow (real Direct ATS / European & remote tech jobs)
  if (arbeitnowRes.status === "fulfilled" && arbeitnowRes.value.ok) {
    try {
      const data = (await arbeitnowRes.value.json()) as {
        data?: ArbeitnowJob[];
      };
      if (Array.isArray(data.data)) {
        sourcesHit.push("Arbeitnow");
        const filtered = query
          ? data.data.filter((j) =>
              `${j.title} ${j.company_name} ${j.tags.join(" ")}`
                .toLowerCase()
                .includes(query)
            )
          : data.data;

        filtered.slice(0, 6).forEach((item, idx) => {
          const postedDate = new Date(item.created_at * 1000).toISOString();
          results.push({
            id: `arbeitnow_${item.slug}`,
            title: item.title,
            company: item.company_name,
            companyLogoText: item.company_name.slice(0, 2).toUpperCase(),
            platform: "Direct ATS",
            location: item.location || "Remote",
            workMode: item.remote ? "Remote" : "On-site",
            compensation: "See Listing",
            experienceLevel: item.title.toLowerCase().includes("intern")
              ? "Internship"
              : "Entry Level / Fresher",
            skills:
              item.tags && item.tags.length > 0
                ? item.tags.slice(0, 4)
                : ["Software"],
            applyBy: postedDate.split("T")[0],
            applyByLabel: `Posted ${formatShortDate(postedDate)}`,
            closingWithin48h: false,
            applyUrl: item.url,
            selectedForPost: idx < 2,
            fetchedAt: new Date().toISOString(),
          });
        });
      }
    } catch {
      // ignore parse error
    }
  }

  // 3. The Muse (real tech & engineering jobs)
  if (museRes.status === "fulfilled" && museRes.value.ok) {
    try {
      const data = (await museRes.value.json()) as { results?: MuseJob[] };
      if (Array.isArray(data.results)) {
        sourcesHit.push("The Muse");
        data.results.slice(0, 6).forEach((item, idx) => {
          const loc = item.locations?.[0]?.name || "Flexible / Remote";
          const isRemote = loc.toLowerCase().includes("remote");
          const lvl = item.levels?.[0]?.name || "";
          results.push({
            id: `muse_${item.id}`,
            title: item.name,
            company: item.company?.name || "Company",
            companyLogoText: (item.company?.name || "CO")
              .slice(0, 2)
              .toUpperCase(),
            platform: "Naukri",
            location: loc,
            workMode: isRemote ? "Remote" : "Hybrid",
            compensation: "See Listing",
            experienceLevel: lvl.toLowerCase().includes("intern")
              ? "Internship"
              : lvl.toLowerCase().includes("entry")
                ? "Entry Level / Fresher"
                : "Associate 1-3 yrs",
            skills: [lvl || "Software Engineering", "Full-Time"],
            applyBy: item.publication_date?.split("T")[0] || "2026-12-30",
            applyByLabel: `Posted ${formatShortDate(item.publication_date)}`,
            closingWithin48h: false,
            applyUrl: item.refs?.landing_page || "https://www.themuse.com/jobs",
            selectedForPost: idx < 1,
            fetchedAt: new Date().toISOString(),
          });
        });
      }
    } catch {
      // ignore parse error
    }
  }

  const deduped = Array.from(
    new Map(results.map((j) => [`${j.title}-${j.company}`, j])).values()
  );

  return NextResponse.json({
    ok: true,
    source: sourcesHit.join(" + ") || "live-internet",
    sourcesHit,
    totalCount: deduped.length,
    jobs: deduped,
    syncedAt: new Date().toISOString(),
  });
}
