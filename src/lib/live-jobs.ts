import crypto from "crypto";
import { JobOpening } from "@/types/automator";
import { scoreJobForImpressions } from "@/lib/post-formatter";

function getIstDateString(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function stableShortHash(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex").slice(0, 16);
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/gi, "&")
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&nbsp;/gi, " ")
    .replace(/&#(\d+);/g, (_m, code) => String.fromCharCode(Number(code)))
    .replace(/\s+/g, " ")
    .trim();
}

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

interface JobicyJob {
  id: number;
  url: string;
  jobTitle: string;
  companyName: string;
  companyLogo?: string;
  jobGeo: string;
  jobLevel: string;
  pubDate: string;
  annualSalaryMin?: string;
  annualSalaryMax?: string;
  salaryCurrency?: string;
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

interface HimalayasJob {
  guid: string;
  title: string;
  companyName: string;
  locationRestrictions?: string[];
  minSalary?: number;
  maxSalary?: number;
  currency?: string;
  applicationLink: string;
  pubDate?: number;
  categories?: string[];
}

interface RemoteOkJob {
  id: string;
  position: string;
  company: string;
  location?: string;
  salary_min?: number;
  salary_max?: number;
  tags?: string[];
  url: string;
  apply_url?: string;
  date?: string;
}

// Indian startups & global tech companies (official ATS boards)
const GREENHOUSE_BOARDS = [
  { slug: "razorpay", company: "Razorpay", logo: "RZ" },
  { slug: "groww", company: "Groww", logo: "GW" },
  { slug: "browserstack", company: "BrowserStack", logo: "BS" },
  { slug: "swiggy", company: "Swiggy", logo: "SW" },
  { slug: "smallcase", company: "smallcase", logo: "SC" },
  { slug: "sprinto", company: "Sprinto", logo: "SP" },
  { slug: "chargebee", company: "Chargebee", logo: "CB" },
  { slug: "hasura", company: "Hasura", logo: "HS" },
  { slug: "clevertap", company: "CleverTap", logo: "CT" },
  { slug: "moengage", company: "MoEngage", logo: "ME" },
  { slug: "hackerrank", company: "HackerRank", logo: "HR" },
  { slug: "innovaccer", company: "Innovaccer", logo: "IN" },
  { slug: "observeai", company: "Observe.AI", logo: "OA" },
  { slug: "phonepe", company: "PhonePe", logo: "PP" },
  { slug: "urbancompany", company: "Urban Company", logo: "UC" },
  { slug: "airbyte", company: "Airbyte", logo: "AB" },
  { slug: "cloudflare", company: "Cloudflare", logo: "CF" },
  { slug: "stripe", company: "Stripe", logo: "ST" },
  { slug: "figma", company: "Figma", logo: "FG" },
  { slug: "databricks", company: "Databricks", logo: "DB" },
  { slug: "anthropic", company: "Anthropic", logo: "AN" },
  { slug: "coinbase", company: "Coinbase", logo: "CB" },
  { slug: "discord", company: "Discord", logo: "DC" },
  { slug: "reddit", company: "Reddit", logo: "RD" },
];

const LEVER_BOARDS = [
  { slug: "postman", company: "Postman", logo: "PM" },
  { slug: "atlassian", company: "Atlassian", logo: "AT" },
  { slug: "meesho", company: "Meesho", logo: "MS" },
  { slug: "cred", company: "CRED", logo: "CR" },
  { slug: "juspay", company: "Juspay", logo: "JP" },
  { slug: "khatabook", company: "Khatabook", logo: "KB" },
  { slug: "slice", company: "Slice", logo: "SL" },
  { slug: "cars24", company: "CARS24", logo: "C2" },
  { slug: "shipsy", company: "Shipsy", logo: "SH" },
];

const ASHBY_BOARDS = [
  { slug: "linear", company: "Linear", logo: "LN" },
  { slug: "supabase", company: "Supabase", logo: "SB" },
  { slug: "vercel", company: "Vercel", logo: "VC" },
  { slug: "posthog", company: "PostHog", logo: "PH" },
  { slug: "resend", company: "Resend", logo: "RS" },
  { slug: "cal", company: "Cal.com", logo: "CL" },
  { slug: "dub", company: "Dub", logo: "DB" },
  { slug: "raycast", company: "Raycast", logo: "RC" },
];

function formatShortDate(isoDate?: string): string {
  if (!isoDate) return "Active";
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return "Active";
  return d.toLocaleDateString("en-US", { month: "short", day: "2-digit" });
}

async function fetchJsonWithTimeout<T>(url: string, ms = 4500): Promise<T | null> {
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

async function fetchTextWithTimeout(url: string, ms = 3500): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
      },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchLinkedInJobs(
  query: string,
  location: string
): Promise<JobOpening[]> {
  const q = encodeURIComponent(query || "software engineer intern");
  const locParam = encodeURIComponent(location);
  const html = await fetchTextWithTimeout(
    `https://www.linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search?keywords=${q}&location=${locParam}&f_TPR=r86400&start=0`
  );
  if (!html) return [];

  const jobs: JobOpening[] = [];
  const cardBlocks = html.split("<li>").slice(1, 10);

  for (const block of cardBlocks) {
    const urlMatch = block.match(/href="(https:\/\/[a-z]+\.linkedin\.com\/jobs\/view\/[^"?]+)/i);
    const titleMatch = block.match(/class="base-search-card__title[^"]*"[^>]*>([\s\S]*?)<\/h3>/i);
    const companyMatch =
      block.match(/class="base-search-card__subtitle[^"]*"[^>]*>[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/i) ||
      block.match(/class="base-search-card__subtitle[^"]*"[^>]*>([\s\S]*?)<\/h4>/i);
    const locMatch = block.match(/class="job-search-card__location[^"]*"[^>]*>([\s\S]*?)<\/span>/i);
    const dateMatch = block.match(/datetime="(\d{4}-\d{2}-\d{2})"/i);

    if (urlMatch && titleMatch && companyMatch) {
      const title = decodeHtmlEntities(titleMatch[1].replace(/<[^>]+>/g, ""));
      const company = decodeHtmlEntities(companyMatch[1].replace(/<[^>]+>/g, ""));
      const loc = locMatch
        ? decodeHtmlEntities(locMatch[1].replace(/<[^>]+>/g, ""))
        : "India";
      const posted = dateMatch ? dateMatch[1] : getIstDateString();

      if (title && company) {
        jobs.push({
          id: `li_${stableShortHash(urlMatch[1])}`,
          title,
          company,
          companyLogoText: company.slice(0, 2).toUpperCase(),
          platform: "LinkedIn",
          location: loc,
          workMode: loc.toLowerCase().includes("remote") ? "Remote" : "Hybrid",
          compensation: "See Official Listing",
          experienceLevel: title.toLowerCase().includes("intern")
            ? "Internship"
            : "Entry Level / Fresher",
          skills: ["India", "LinkedIn"],
          applyBy: posted,
          applyByLabel: `Posted ${formatShortDate(posted)}`,
          closingWithin48h: false,
          applyUrl: urlMatch[1],
          selectedForPost: false,
          fetchedAt: new Date().toISOString(),
        });
      }
    }
  }
  return jobs;
}

async function fetchInternshalaIndiaJobs(query: string): Promise<JobOpening[]> {
  const jobSlug = query
    ? `${query.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-jobs`
    : "software-development-jobs";
  const internSlug = query
    ? `${query.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-internship`
    : "computer-science-internship";

  const [jobsHtml, internshipsHtml, wfhHtml] = await Promise.all([
    fetchTextWithTimeout(`https://internshala.com/jobs/${jobSlug}/`),
    fetchTextWithTimeout(`https://internshala.com/internships/${internSlug}/`),
    fetchTextWithTimeout(
      "https://internshala.com/internships/work-from-home-software-development-internships/"
    ),
  ]);

  const jobs: JobOpening[] = [];
  const parseBlocks = (html: string | null, isInternship: boolean) => {
    if (!html) return;
    const cardBlocks = html.split('class="individual_internship').slice(1, 12);
    for (const block of cardBlocks) {
      const titleMatch =
        block.match(
          /class="job-title-href"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i
        ) ||
        block.match(
          /href="(\/(?:job|internship)\/detail\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/i
        );
      const companyMatch = block.match(
        /class="company-name"[^>]*>([\s\S]*?)<\/p>/i
      );
      const locMatch = block.match(
        /class="locations"[^>]*>[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/i
      );
      const salaryMatch = block.match(
        /class="(?:desktop-text|stipend)"[^>]*>([\s\S]*?)<\/span>/i
      );

      if (titleMatch && companyMatch) {
        const path = titleMatch[1].startsWith("http")
          ? titleMatch[1]
          : `https://internshala.com${titleMatch[1]}`;
        const title = decodeHtmlEntities(titleMatch[2].replace(/<[^>]+>/g, ""));
        const company = decodeHtmlEntities(companyMatch[1].replace(/<[^>]+>/g, ""));
        const loc = locMatch
          ? decodeHtmlEntities(locMatch[1].replace(/<[^>]+>/g, ""))
          : "India";
        const salary = salaryMatch
          ? decodeHtmlEntities(salaryMatch[1].replace(/<[^>]+>/g, ""))
          : isInternship
            ? "Paid Internship"
            : "₹6+ LPA";

        if (
          title &&
          company &&
          (isInternship || meetsMinCompensation50kInr(salary))
        ) {
          jobs.push({
            id: `is_${stableShortHash(path)}`,
            title,
            company,
            companyLogoText: company.slice(0, 2).toUpperCase(),
            platform: "Internshala",
            location: loc,
            workMode:
              loc.toLowerCase().includes("remote") ||
              loc.toLowerCase().includes("work from home")
                ? "Remote"
                : "Hybrid",
            compensation: salary,
            experienceLevel: isInternship
              ? "Internship"
              : "Entry Level / Fresher",
            skills: ["India", "Internshala", isInternship ? "Internship" : "Full-Time"],
            applyBy: new Date().toISOString().split("T")[0],
            applyByLabel: "Active Today",
            closingWithin48h: false,
            applyUrl: path,
            selectedForPost: false,
            fetchedAt: new Date().toISOString(),
          });
        }
      }
    }
  };

  parseBlocks(jobsHtml, false);
  parseBlocks(internshipsHtml, true);
  parseBlocks(wfhHtml, true);
  return jobs;
}

interface NaukriJobItem {
  jobId: string;
  title: string;
  companyName: string;
  jdURL: string;
  placeholders?: { type: string; label: string }[];
  tagsAndSkills?: string;
  createdDate?: number;
}

async function fetchNaukriIndiaJobs(
  query: string,
  page = 1
): Promise<JobOpening[]> {
  const q = encodeURIComponent(query || "software developer");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const res = await fetch(
      `https://www.naukri.com/jobapi/v3/search?noOfResults=20&pageNo=${page}&urlType=search_by_keyword&searchType=adv&keyword=${q}&location=india&k=${q}&l=india`,
      {
        signal: controller.signal,
        headers: {
          appid: "109",
          systemid: "Naukri",
          Accept: "application/json",
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
        },
        cache: "no-store",
      }
    );
    if (!res.ok) return [];
    const data = (await res.json()) as { jobDetails?: NaukriJobItem[] };
    if (!Array.isArray(data.jobDetails)) return [];

    return data.jobDetails
      .map((item) => {
        const loc =
          item.placeholders?.find((p) => p.type === "location")?.label || "India";
        const salary =
          item.placeholders?.find((p) => p.type === "salary")?.label ||
          "₹6+ LPA";
        const posted = item.createdDate
          ? new Date(item.createdDate).toISOString().split("T")[0]
          : new Date().toISOString().split("T")[0];
        const applyUrl = item.jdURL.startsWith("http")
          ? item.jdURL
          : `https://www.naukri.com${item.jdURL}`;

        return {
          id: `naukri_${item.jobId}`,
          title: item.title,
          company: item.companyName,
          companyLogoText: item.companyName.slice(0, 2).toUpperCase(),
          platform: "Naukri" as const,
          location: loc,
          workMode: loc.toLowerCase().includes("remote")
            ? ("Remote" as const)
            : ("Hybrid" as const),
          compensation: salary === "Not disclosed" ? "₹6+ LPA (Naukri)" : salary,
          experienceLevel: "Entry Level / Fresher" as const,
          skills: item.tagsAndSkills
            ? item.tagsAndSkills.split(",").slice(0, 3).map((s) => s.trim())
            : ["India", "Naukri"],
          applyBy: posted,
          applyByLabel: `Posted ${formatShortDate(posted)}`,
          closingWithin48h: false,
          applyUrl,
          selectedForPost: false,
          fetchedAt: new Date().toISOString(),
        };
      })
      .filter((j) => meetsMinCompensation50kInr(j.compensation));
  } catch {
    return [];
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
    t.includes("fullstack") ||
    t.includes("software") ||
    t.includes("devops") ||
    t.includes("cloud") ||
    t.includes("ai") ||
    t.includes("ml")
  );
}

/**
 * Checks whether an explicitly disclosed salary meets >= ₹50,000/month (~₹6 LPA or ~$7,500/yr).
 */
export function meetsMinCompensation50kInr(salaryRaw?: string): boolean {
  if (!salaryRaw || !salaryRaw.trim()) return true;
  const s = salaryRaw.toLowerCase().replace(/,/g, "");

  const lpaMatch = s.match(/(\d+(?:\.\d+)?)\s*lpa/);
  if (lpaMatch) {
    return parseFloat(lpaMatch[1]) >= 6;
  }

  if (s.includes("₹") || s.includes("inr") || s.includes("rs")) {
    const numMatch = s.match(/(\d+(?:\.\d+)?)\s*(k)?/);
    if (numMatch) {
      let val = parseFloat(numMatch[1]);
      if (numMatch[2] === "k") val *= 1000;
      if (val > 200000) val = val / 12;
      return val >= 50000;
    }
  }

  if (s.includes("$") || s.includes("usd") || s.includes("€") || s.includes("£")) {
    const numMatch = s.match(/(\d+(?:\.\d+)?)\s*(k)?/);
    if (numMatch) {
      let val = parseFloat(numMatch[1]);
      if (numMatch[2] === "k") val *= 1000;
      if (s.includes("/hr") || s.includes("hour")) {
        return val * 160 * 84 >= 50000;
      }
      if (s.includes("/mo") || s.includes("month")) {
        return val * 84 >= 50000;
      }
      return val * 84 >= 600000;
    }
  }

  return true;
}

async function isJobUrlStillOpen(url: string): Promise<boolean> {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host.endsWith(".local") ||
      host.endsWith(".internal") ||
      /^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|0\.|::1|fc|fd|fe80)/i.test(
        host
      )
    ) {
      return false;
    }
  } catch {
    return false;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2000);
  try {
    const res = await fetch(url, {
      method: "HEAD",
      signal: controller.signal,
      redirect: "manual",
      cache: "no-store",
    });
    if (res.status === 404 || res.status === 410) return false;
    return true;
  } catch {
    // Keep if network/CORS/rate-limit prevents HEAD check
    return true;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchLiveOfficialAtsJobs(
  rawQuery = "",
  page = 1
): Promise<{
  jobs: JobOpening[];
  companiesHit: string[];
  rawScannedCount: number;
}> {
  const query = rawQuery.trim().toLowerCase();
  const results: JobOpening[] = [];
  const companySet = new Set<string>();
  let rawScannedCount = 0;

  // 1. Official Greenhouse ATS boards
  const ghPromises = GREENHOUSE_BOARDS.map(async (b) => {
    const data = await fetchJsonWithTimeout<{ jobs?: GreenhouseJob[] }>(
      `https://boards-api.greenhouse.io/v1/boards/${b.slug}/jobs`
    );
    if (!data?.jobs?.length) return;
    rawScannedCount += data.jobs.length;
    companySet.add(b.company);
    const matching = data.jobs.filter((j) => {
      if (!isTechOrInternRole(j.title)) return false;
      if (!query) return true;
      return `${j.title} ${b.company} ${j.location?.name || ""}`
        .toLowerCase()
        .includes(query);
    });
    matching.slice(0, 5).forEach((item) => {
      const loc = item.location?.name || "Global / Remote";
      const isRemote = loc.toLowerCase().includes("remote");
      const isIndia = /india|bengaluru|bangalore|hyderabad|mumbai|pune|delhi/i.test(
        loc
      );
      const posted = item.updated_at?.split("T")[0] || getIstDateString();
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
        compensation: "See Official Listing",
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

  // 2. Official Lever ATS boards
  const leverPromises = LEVER_BOARDS.map(async (b) => {
    const data = await fetchJsonWithTimeout<LeverJob[]>(
      `https://api.lever.co/v0/postings/${b.slug}?mode=json`
    );
    if (!Array.isArray(data) || !data.length) return;
    rawScannedCount += data.length;
    companySet.add(b.company);
    const matching = data.filter((j) => {
      if (!isTechOrInternRole(j.text)) return false;
      if (!query) return true;
      return `${j.text} ${b.company} ${j.categories?.location || ""}`
        .toLowerCase()
        .includes(query);
    });
    matching.slice(0, 5).forEach((item) => {
      const loc = item.categories?.location || "Remote";
      const isRemote = loc.toLowerCase().includes("remote");
      const isIndia = /india|bengaluru|bangalore|hyderabad|mumbai|pune/i.test(loc);
      const posted = item.createdAt
        ? new Date(item.createdAt).toISOString().split("T")[0]
        : getIstDateString();
      results.push({
        id: `lever_${b.slug}_${item.id}`,
        title: item.text,
        company: b.company,
        companyLogoText: b.logo,
        platform: isIndia ? "Naukri" : "Direct ATS",
        location: loc,
        workMode: isRemote ? "Remote" : "Hybrid",
        compensation: "See Official Listing",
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

  // 3. Official Ashby ATS boards
  const ashbyPromises = ASHBY_BOARDS.map(async (b) => {
    const data = await fetchJsonWithTimeout<{ jobs?: AshbyJob[] }>(
      `https://api.ashbyhq.com/posting-api/job-board/${b.slug}`
    );
    if (!data?.jobs?.length) return;
    rawScannedCount += data.jobs.length;
    companySet.add(b.company);
    const matching = data.jobs.filter((j) => {
      if (!isTechOrInternRole(j.title)) return false;
      if (!query) return true;
      return `${j.title} ${b.company} ${j.location || ""}`
        .toLowerCase()
        .includes(query);
    });
    matching.slice(0, 5).forEach((item) => {
      const loc = item.location || (item.isRemote ? "Remote" : "Hybrid");
      const posted = item.publishedAt?.split("T")[0] || getIstDateString();
      results.push({
        id: `ashby_${b.slug}_${item.id}`,
        title: item.title,
        company: b.company,
        companyLogoText: b.logo,
        platform: "Direct ATS",
        location: loc,
        workMode: item.isRemote ? "Remote" : "Hybrid",
        compensation: "See Official Listing",
        experienceLevel: item.title.toLowerCase().includes("intern")
          ? "Internship"
          : "Associate 1-3 yrs",
        skills: [item.department || "Startup", "Ashby ATS"],
        applyBy: posted,
        applyByLabel: `Posted ${formatShortDate(posted)}`,
        closingWithin48h: false,
        applyUrl: item.applyUrl || item.jobUrl,
        selectedForPost: false,
        fetchedAt: new Date().toISOString(),
      });
    });
  });

  // 4. Remotive (hundreds of small startups worldwide with disclosed salaries >= ₹50k/mo)
  const remotivePromise = (async () => {
    const data = await fetchJsonWithTimeout<{ jobs?: RemotiveJob[] }>(
      `https://remotive.com/api/remote-jobs?limit=150${
        query ? `&search=${encodeURIComponent(query)}` : ""
      }`
    );
    if (!data?.jobs?.length) return;
    rawScannedCount += data.jobs.length;
    data.jobs.forEach((j) => companySet.add(j.company_name));
    data.jobs
      .filter(
        (j) =>
          isTechOrInternRole(j.title) &&
          j.salary &&
          j.salary.trim().length > 0 &&
          meetsMinCompensation50kInr(j.salary)
      )
      .slice(0, 25)
      .forEach((item) => {
        const posted = item.publication_date?.split("T")[0] || getIstDateString();
        results.push({
          id: `remotive_${item.id}`,
          title: item.title,
          company: item.company_name,
          companyLogoText: item.company_name.slice(0, 2).toUpperCase(),
          platform: "LinkedIn",
          location: item.candidate_required_location || "Worldwide Remote",
          workMode: "Remote",
          compensation: item.salary.trim(),
          experienceLevel: item.title.toLowerCase().includes("intern")
            ? "Internship"
            : "Associate 1-3 yrs",
          skills: item.tags?.slice(0, 3) || ["Remote", "Startup"],
          applyBy: posted,
          applyByLabel: `Posted ${formatShortDate(posted)}`,
          closingWithin48h: false,
          applyUrl: item.url,
          selectedForPost: false,
          fetchedAt: new Date().toISOString(),
        });
      });
  })();

  // 5. Arbeitnow (multi-page startup & tech board across 100s of companies)
  const arbeitnowPages = [page, page + 1].map(async (p) => {
    const data = await fetchJsonWithTimeout<{ data?: ArbeitnowJob[] }>(
      `https://www.arbeitnow.com/api/job-board-api?page=${p}`
    );
    if (!data?.data?.length) return;
    rawScannedCount += data.data.length;
    data.data.forEach((j) => companySet.add(j.company_name));
    data.data
      .filter((j) => {
        if (!isTechOrInternRole(j.title)) return false;
        if (!query) return true;
        return `${j.title} ${j.company_name} ${j.tags.join(" ")}`
          .toLowerCase()
          .includes(query);
      })
      .slice(0, 18)
      .forEach((item) => {
        const posted = new Date(item.created_at * 1000)
          .toISOString()
          .split("T")[0];
        results.push({
          id: `arbeitnow_${item.slug}`,
          title: item.title,
          company: item.company_name,
          companyLogoText: item.company_name.slice(0, 2).toUpperCase(),
          platform: item.title.toLowerCase().includes("intern")
            ? "Internshala"
            : "Direct ATS",
          location: item.location || "Remote",
          workMode: item.remote ? "Remote" : "Hybrid",
          compensation: "See Official Listing",
          experienceLevel: item.title.toLowerCase().includes("intern")
            ? "Internship"
            : "Entry Level / Fresher",
          skills: item.tags?.slice(0, 3) || ["Tech"],
          applyBy: posted,
          applyByLabel: `Posted ${formatShortDate(posted)}`,
          closingWithin48h: false,
          applyUrl: item.url,
          selectedForPost: false,
          fetchedAt: new Date().toISOString(),
        });
      });
  });

  // 6. Jobicy (remote tech companies with salary ranges >= ₹50k/mo)
  const jobicyPromise = (async () => {
    const data = await fetchJsonWithTimeout<{ jobs?: JobicyJob[] }>(
      "https://jobicy.com/api/v2/remote-jobs?count=50"
    );
    if (!data?.jobs?.length) return;
    rawScannedCount += data.jobs.length;
    data.jobs.forEach((j) => companySet.add(j.companyName));
    data.jobs
      .filter((j) => {
        if (!isTechOrInternRole(j.jobTitle)) return false;
        if (query && !`${j.jobTitle} ${j.companyName}`.toLowerCase().includes(query)) {
          return false;
        }
        const salStr = j.annualSalaryMin
          ? `$${j.annualSalaryMin}`
          : "";
        return meetsMinCompensation50kInr(salStr);
      })
      .slice(0, 18)
      .forEach((item) => {
        const comp =
          item.annualSalaryMin && item.annualSalaryMax
            ? `${item.salaryCurrency || "$"}${Number(
                item.annualSalaryMin
              ).toLocaleString()}–${Number(
                item.annualSalaryMax
              ).toLocaleString()}/yr`
            : "See Official Listing";
        const posted = item.pubDate?.split("T")[0] || getIstDateString();
        results.push({
          id: `jobicy_${item.id}`,
          title: item.jobTitle,
          company: item.companyName,
          companyLogoText: item.companyName.slice(0, 2).toUpperCase(),
          platform: "LinkedIn",
          location: item.jobGeo || "Worldwide Remote",
          workMode: "Remote",
          compensation: comp,
          experienceLevel: item.jobLevel?.toLowerCase().includes("intern")
            ? "Internship"
            : "Associate 1-3 yrs",
          skills: [item.jobLevel || "Engineering", "Remote"],
          applyBy: posted,
          applyByLabel: `Posted ${formatShortDate(posted)}`,
          closingWithin48h: false,
          applyUrl: item.url,
          selectedForPost: false,
          fetchedAt: new Date().toISOString(),
        });
      });
  })();

  // 7. The Muse (engineering roles across companies)
  const musePromise = (async () => {
    const data = await fetchJsonWithTimeout<{ results?: MuseJob[] }>(
      `https://www.themuse.com/api/public/jobs?category=Software%20Engineering&page=${page}`
    );
    if (!data?.results?.length) return;
    rawScannedCount += data.results.length;
    data.results.forEach((j) => {
      if (j.company?.name) companySet.add(j.company.name);
    });
    data.results
      .filter((j) =>
        query
          ? `${j.name} ${j.company?.name || ""}`.toLowerCase().includes(query)
          : true
      )
      .slice(0, 15)
      .forEach((item) => {
        const loc = item.locations?.[0]?.name || "Flexible / Remote";
        const isRemote = loc.toLowerCase().includes("remote");
        const lvl = item.levels?.[0]?.name || "";
        const posted = item.publication_date?.split("T")[0] || getIstDateString();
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
          compensation: "See Official Listing",
          experienceLevel: lvl.toLowerCase().includes("intern")
            ? "Internship"
            : lvl.toLowerCase().includes("entry")
              ? "Entry Level / Fresher"
              : "Associate 1-3 yrs",
          skills: [lvl || "Software Engineering"],
          applyBy: posted,
          applyByLabel: `Posted ${formatShortDate(posted)}`,
          closingWithin48h: false,
          applyUrl: item.refs?.landing_page || "https://www.themuse.com/jobs",
          selectedForPost: false,
          fetchedAt: new Date().toISOString(),
        });
      });
  })();

  // 8. LinkedIn India + Worldwide daily openings (last 24h)
  const linkedInPromise = (async () => {
    const [indiaJobs, worldJobs] = await Promise.all([
      fetchLinkedInJobs(query, "India"),
      fetchLinkedInJobs(query, "Worldwide"),
    ]);
    const liJobs = [...indiaJobs, ...worldJobs];
    if (liJobs.length > 0) {
      rawScannedCount += liJobs.length;
      liJobs.forEach((j) => {
        companySet.add(j.company);
        results.push(j);
      });
    }
  })();

  // 9. Internshala India jobs (₹6+ LPA / ₹50k+/mo)
  const internshalaPromise = (async () => {
    const isJobs = await fetchInternshalaIndiaJobs(query);
    if (isJobs.length > 0) {
      rawScannedCount += isJobs.length;
      isJobs.forEach((j) => {
        companySet.add(j.company);
        results.push(j);
      });
    }
  })();

  // 10. Naukri India jobs
  const naukriPromise = (async () => {
    const nkJobs = await fetchNaukriIndiaJobs(query, page);
    if (nkJobs.length > 0) {
      rawScannedCount += nkJobs.length;
      nkJobs.forEach((j) => {
        companySet.add(j.company);
        results.push(j);
      });
    }
  })();

  // 11. Himalayas Global Tech Jobs (paginated)
  const himalayasPromise = (async () => {
    const offset = (page - 1) * 30;
    const data = await fetchJsonWithTimeout<{ jobs?: HimalayasJob[] }>(
      `https://himalayas.app/jobs/api?limit=30&offset=${offset}`
    );
    if (!data?.jobs?.length) return;
    rawScannedCount += data.jobs.length;
    data.jobs.forEach((j) => companySet.add(j.companyName));
    data.jobs
      .filter((j) => {
        if (!isTechOrInternRole(j.title)) return false;
        if (query && !`${j.title} ${j.companyName}`.toLowerCase().includes(query)) {
          return false;
        }
        return true;
      })
      .slice(0, 15)
      .forEach((item) => {
        const loc =
          item.locationRestrictions && item.locationRestrictions.length > 0
            ? item.locationRestrictions.join(", ")
            : "Worldwide Remote";
        const comp =
          item.minSalary && item.maxSalary
            ? `${item.currency || "$"}${item.minSalary.toLocaleString()}–${item.maxSalary.toLocaleString()}/yr`
            : "See Official Listing";
        const posted = item.pubDate
          ? new Date(item.pubDate * 1000).toISOString().split("T")[0]
          : new Date().toISOString().split("T")[0];
        results.push({
          id: `him_${stableShortHash(item.guid || item.applicationLink)}`,
          title: item.title,
          company: item.companyName,
          companyLogoText: item.companyName.slice(0, 2).toUpperCase(),
          platform: "Direct ATS",
          location: loc,
          workMode: "Remote",
          compensation: comp,
          experienceLevel: item.title.toLowerCase().includes("intern")
            ? "Internship"
            : "Associate 1-3 yrs",
          skills: item.categories?.slice(0, 3) || ["Global", "Remote"],
          applyBy: posted,
          applyByLabel: `Posted ${formatShortDate(posted)}`,
          closingWithin48h: false,
          applyUrl: item.applicationLink,
          selectedForPost: false,
          fetchedAt: new Date().toISOString(),
        });
      });
  })();

  // 12. RemoteOK Global Companies
  const remoteOkPromise = (async () => {
    const data = await fetchJsonWithTimeout<RemoteOkJob[]>(
      "https://remoteok.com/api"
    );
    if (!Array.isArray(data) || data.length < 2) return;
    const listings = data.slice(1);
    rawScannedCount += listings.length;
    listings.forEach((j) => {
      if (j.company) companySet.add(j.company);
    });
    listings
      .filter((j) => {
        if (!j.position || !j.company) return false;
        if (!isTechOrInternRole(j.position)) return false;
        if (query && !`${j.position} ${j.company}`.toLowerCase().includes(query)) {
          return false;
        }
        return true;
      })
      .slice(0, 15)
      .forEach((item) => {
        const comp =
          item.salary_min && item.salary_max
            ? `$${item.salary_min.toLocaleString()}–$${item.salary_max.toLocaleString()}/yr`
            : "See Official Listing";
        const posted = item.date?.split("T")[0] || new Date().toISOString().split("T")[0];
        results.push({
          id: `rok_${item.id}`,
          title: item.position,
          company: item.company,
          companyLogoText: item.company.slice(0, 2).toUpperCase(),
          platform: "LinkedIn",
          location: item.location || "Worldwide Remote",
          workMode: "Remote",
          compensation: comp,
          experienceLevel: item.position.toLowerCase().includes("intern")
            ? "Internship"
            : "Associate 1-3 yrs",
          skills: item.tags?.slice(0, 3) || ["Global", "Remote"],
          applyBy: posted,
          applyByLabel: `Posted ${formatShortDate(posted)}`,
          closingWithin48h: false,
          applyUrl: item.apply_url || item.url,
          selectedForPost: false,
          fetchedAt: new Date().toISOString(),
        });
      });
  })();

  await Promise.allSettled([
    ...ghPromises,
    ...leverPromises,
    ...ashbyPromises,
    remotivePromise,
    ...arbeitnowPages,
    jobicyPromise,
    musePromise,
    linkedInPromise,
    internshalaPromise,
    naukriPromise,
    himalayasPromise,
    remoteOkPromise,
  ]);

  // Dedupe & rank: prioritize India-located & India-eligible startups first
  const isIndiaJob = (j: JobOpening) =>
    /india|bengaluru|bangalore|hyderabad|pune|mumbai|delhi|noida|gurugram|chennai|worldwide|anywhere|apac/i.test(
      `${j.location} ${j.skills.join(" ")}`
    );

  const ranked = Array.from(
    new Map(results.map((j) => [`${j.title}-${j.company}`, j])).values()
  )
    .filter((j) => j.applyUrl.startsWith("https://"))
    .sort((a, b) => {
    const aIndia = isIndiaJob(a) ? 50 : 0;
    const bIndia = isIndiaJob(b) ? 50 : 0;
    return (
      bIndia +
      scoreJobForImpressions(b) -
      (aIndia + scoreJobForImpressions(a))
    );
  });

  // Verify top featured job links are still open (auto-drop 404/410 closed roles)
  const topChecks = await Promise.all(
    ranked.slice(0, 12).map(async (job) => ({
      job,
      open: await isJobUrlStillOpen(job.applyUrl),
    }))
  );
  const verifiedTop = topChecks.filter((c) => c.open).map((c) => c.job);
  const deduped = [...verifiedTop, ...ranked.slice(12)].map((job, idx) => ({
    ...job,
    selectedForPost: idx < 5,
  }));

  return {
    jobs: deduped,
    companiesHit: Array.from(companySet),
    rawScannedCount,
  };
}
