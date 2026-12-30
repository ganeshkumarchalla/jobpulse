import { JobOpening } from "@/types/automator";

interface GreenhouseJob {
  id: number;
  title: string;
  absolute_url: string;
  location?: { name?: string };
  updated_at?: string;
}

interface LeverJob {
  id: string;
  text: string;
  hostedUrl: string;
  applyUrl?: string;
  categories?: { location?: string; team?: string };
  createdAt?: number;
}

interface AshbyJob {
  id: string;
  title: string;
  jobUrl: string;
  applyUrl?: string;
  location?: string;
  isRemote?: boolean;
  publishedAt?: string;
  department?: string;
}

const GREENHOUSE_BOARDS = [
  { slug: "stripe", company: "Stripe", logo: "ST" },
  { slug: "figma", company: "Figma", logo: "FG" },
  { slug: "databricks", company: "Databricks", logo: "DB" },
  { slug: "anthropic", company: "Anthropic", logo: "AN" },
  { slug: "cloudflare", company: "Cloudflare", logo: "CF" },
  { slug: "razorpay", company: "Razorpay", logo: "RZ" },
  { slug: "groww", company: "Groww", logo: "GW" },
  { slug: "browserstack", company: "BrowserStack", logo: "BS" },
  { slug: "swiggy", company: "Swiggy", logo: "SW" },
];

const LEVER_BOARDS = [
  { slug: "postman", company: "Postman", logo: "PM" },
  { slug: "atlassian", company: "Atlassian", logo: "AT" },
  { slug: "meesho", company: "Meesho", logo: "MS" },
  { slug: "cred", company: "CRED", logo: "CR" },
];

const ASHBY_BOARDS = [
  { slug: "linear", company: "Linear", logo: "LN" },
  { slug: "supabase", company: "Supabase", logo: "SB" },
  { slug: "vercel", company: "Vercel", logo: "VC" },
];

function formatShortDate(isoDate?: string): string {
  if (!isoDate) return "Active";
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return "Active";
  return d.toLocaleDateString("en-US", { month: "short", day: "2-digit" });
}

async function fetchJsonWithTimeout<T>(url: string, ms = 4000): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function isTechOrInternRole(title: string): boolean {
  const t = title.toLowerCase();
  return (
    t.includes("engineer") ||
    t.includes("developer") ||
    t.includes("intern") ||
    t.includes("data") ||
    t.includes("product") ||
    t.includes("frontend") ||
    t.includes("backend") ||
    t.includes("full stack") ||
    t.includes("software")
  );
}

export async function fetchLiveOfficialAtsJobs(rawQuery = ""): Promise<{
  jobs: JobOpening[];
  companiesHit: string[];
}> {
  const query = rawQuery.trim().toLowerCase();
  const results: JobOpening[] = [];
  const companiesHit: string[] = [];

  const ghPromises = GREENHOUSE_BOARDS.map(async (b) => {
    const data = await fetchJsonWithTimeout<{ jobs?: GreenhouseJob[] }>(
      `https://boards-api.greenhouse.io/v1/boards/${b.slug}/jobs`
    );
    if (!data?.jobs?.length) return;
    companiesHit.push(b.company);
    const matching = data.jobs.filter((j) => {
      if (!isTechOrInternRole(j.title)) return false;
      if (!query) return true;
      return `${j.title} ${b.company} ${j.location?.name || ""}`
        .toLowerCase()
        .includes(query);
    });
    matching.slice(0, 3).forEach((item) => {
      const loc = item.location?.name || "Global / Remote";
      const isRemote = loc.toLowerCase().includes("remote");
      const isIndia =
        loc.toLowerCase().includes("india") ||
        loc.toLowerCase().includes("bengaluru") ||
        loc.toLowerCase().includes("bangalore") ||
        loc.toLowerCase().includes("hyderabad") ||
        loc.toLowerCase().includes("mumbai") ||
        loc.toLowerCase().includes("pune") ||
        loc.toLowerCase().includes("delhi");
      const posted = item.updated_at?.split("T")[0] || "2026-12-30";
      results.push({
        id: `gh_${b.slug}_${item.id}`,
        title: item.title,
        company: b.company,
        companyLogoText: b.logo,
        platform: item.title.toLowerCase().includes("intern")
          ? "Internshala"
          : isIndia
            ? "Naukri"
            : "Direct ATS",
        location: loc,
        workMode: isRemote ? "Remote" : "Hybrid",
        compensation: "Official Career Page",
        experienceLevel: item.title.toLowerCase().includes("intern")
          ? "Internship"
          : "Associate 1-3 yrs",
        skills: [isIndia ? "India" : "Global", "Official ATS"],
        applyBy: posted,
        applyByLabel: `Updated ${formatShortDate(posted)}`,
        closingWithin48h: false,
        applyUrl: item.absolute_url,
        selectedForPost: false,
        fetchedAt: new Date().toISOString(),
      });
    });
  });

  const leverPromises = LEVER_BOARDS.map(async (b) => {
    const data = await fetchJsonWithTimeout<LeverJob[]>(
      `https://api.lever.co/v0/postings/${b.slug}?mode=json`
    );
    if (!Array.isArray(data) || !data.length) return;
    companiesHit.push(b.company);
    const matching = data.filter((j) => {
      if (!isTechOrInternRole(j.text)) return false;
      if (!query) return true;
      return `${j.text} ${b.company} ${j.categories?.location || ""}`
        .toLowerCase()
        .includes(query);
    });
    matching.slice(0, 2).forEach((item) => {
      const loc = item.categories?.location || "Remote";
      const isRemote = loc.toLowerCase().includes("remote");
      const posted = item.createdAt
        ? new Date(item.createdAt).toISOString().split("T")[0]
        : "2026-12-30";
      results.push({
        id: `lever_${b.slug}_${item.id}`,
        title: item.text,
        company: b.company,
        companyLogoText: b.logo,
        platform: "Direct ATS",
        location: loc,
        workMode: isRemote ? "Remote" : "Hybrid",
        compensation: "Official Career Page",
        experienceLevel: item.text.toLowerCase().includes("intern")
          ? "Internship"
          : "Associate 1-3 yrs",
        skills: [item.categories?.team || "Engineering", "Lever ATS"],
        applyBy: posted,
        applyByLabel: `Posted ${formatShortDate(posted)}`,
        closingWithin48h: false,
        applyUrl: item.applyUrl || item.hostedUrl,
        selectedForPost: false,
        fetchedAt: new Date().toISOString(),
      });
    });
  });

  const ashbyPromises = ASHBY_BOARDS.map(async (b) => {
    const data = await fetchJsonWithTimeout<{ jobs?: AshbyJob[] }>(
      `https://api.ashbyhq.com/posting-api/job-board/${b.slug}`
    );
    if (!data?.jobs?.length) return;
    companiesHit.push(b.company);
    const matching = data.jobs.filter((j) => {
      if (!isTechOrInternRole(j.title)) return false;
      if (!query) return true;
      return `${j.title} ${b.company} ${j.location || ""}`
        .toLowerCase()
        .includes(query);
    });
    matching.slice(0, 2).forEach((item) => {
      const loc = item.location || (item.isRemote ? "Remote" : "Hybrid");
      const posted = item.publishedAt?.split("T")[0] || "2026-12-30";
      results.push({
        id: `ashby_${b.slug}_${item.id}`,
        title: item.title,
        company: b.company,
        companyLogoText: b.logo,
        platform: "Direct ATS",
        location: loc,
        workMode: item.isRemote ? "Remote" : "Hybrid",
        compensation: "Official Career Page",
        experienceLevel: item.title.toLowerCase().includes("intern")
          ? "Internship"
          : "Associate 1-3 yrs",
        skills: [item.department || "Engineering", "Ashby ATS"],
        applyBy: posted,
        applyByLabel: `Posted ${formatShortDate(posted)}`,
        closingWithin48h: false,
        applyUrl: item.applyUrl || item.jobUrl,
        selectedForPost: false,
        fetchedAt: new Date().toISOString(),
      });
    });
  });

  await Promise.allSettled([...ghPromises, ...leverPromises, ...ashbyPromises]);

  const deduped = Array.from(
    new Map(results.map((j) => [`${j.title}-${j.company}`, j])).values()
  ).map((job, idx) => ({
    ...job,
    selectedForPost: idx < 5,
  }));

  return { jobs: deduped, companiesHit };
}
