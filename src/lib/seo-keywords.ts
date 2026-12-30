import { JobOpening } from "@/types/automator";

function toHashtag(raw: string): string | null {
  const cleaned = raw.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (cleaned.length < 2 || cleaned.length > 24) return null;
  return `#${cleaned}`;
}

/**
 * Generates exact SEO keywords matching the specific jobs in today's post.
 */
export function generateDailySeoKeywords(jobs: JobOpening[]): string[] {
  if (jobs.length === 0) {
    return ["Daily Tech Jobs", "Direct Company Career Links", "Software Engineering"];
  }

  const roleCompanyKeywords = jobs.map(
    (j) => `${j.title.split("(")[0].trim()} at ${j.company}`
  );
  const companyHiringKeywords = Array.from(
    new Set(jobs.map((j) => `${j.company} Careers`))
  );
  const skillKeywords = Array.from(
    new Set(jobs.flatMap((j) => j.skills))
  )
    .filter((s) => s !== "Official ATS" && s !== "India" && s !== "Global")
    .slice(0, 6)
    .map((s) => `${s} Jobs`);

  const locationKeywords = Array.from(
    new Set(
      jobs.map((j) =>
        j.workMode === "Remote" ? "Remote Tech Jobs" : `${j.location} Tech Jobs`
      )
    )
  ).slice(0, 4);

  return Array.from(
    new Set([
      ...roleCompanyKeywords,
      ...companyHiringKeywords,
      ...skillKeywords,
      ...locationKeywords,
    ])
  ).slice(0, 16);
}

/**
 * Generates exact LinkedIn hashtags matching the specific roles, skills,
 * companies, and work modes present in the compiled post.
 */
export function generateDailyReachHashtags(jobs: JobOpening[]): string[] {
  if (jobs.length === 0) {
    return ["#hiring", "#techjobs"];
  }

  const tags: string[] = ["#hiring"];

  const combinedText = jobs
    .map((j) => `${j.title} ${j.skills.join(" ")} ${j.location}`)
    .join(" ")
    .toLowerCase();

  const topicMap: [RegExp, string][] = [
    [/intern/, "#internships"],
    [/frontend|react|next\.?js|ui/, "#frontend"],
    [/backend|api|node|java|go\b|python/, "#backend"],
    [/full\s?stack/, "#fullstack"],
    [/data|ml|ai\b|machine learning/, "#dataengineering"],
    [/devops|cloud|infra|sre/, "#cloudjobs"],
    [/software|engineer|developer/, "#softwareengineering"],
    [/remote/, "#remotejobs"],
    [/india|bengaluru|bangalore|hyderabad|pune|mumbai/, "#indiajobs"],
  ];

  for (const [pattern, tag] of topicMap) {
    if (pattern.test(combinedText)) {
      tags.push(tag);
    }
  }

  // Add top 1-2 company hashtags from the actual included jobs
  for (const job of jobs.slice(0, 2)) {
    const companyTag = toHashtag(job.company);
    if (companyTag) tags.push(companyTag);
  }

  return Array.from(new Set(tags)).slice(0, 6);
}

export function buildJobPostingJsonLd(jobs: JobOpening[], pageUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Daily Curated Tech Jobs & Direct Official Links — JobPulse",
    url: pageUrl,
    numberOfItems: jobs.length,
    itemListElement: jobs.map((job, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "JobPosting",
        title: job.title,
        description: `${job.title} at ${job.company} (${job.location}, ${job.workMode}). Direct official application link.`,
        datePosted: job.fetchedAt.split("T")[0],
        validThrough: job.applyBy,
        employmentType:
          job.experienceLevel === "Internship" ? "INTERN" : "FULL_TIME",
        hiringOrganization: {
          "@type": "Organization",
          name: job.company,
        },
        jobLocationType:
          job.workMode === "Remote" ? "TELECOMMUTE" : undefined,
        jobLocation: {
          "@type": "Place",
          address: {
            "@type": "PostalAddress",
            addressLocality: job.location,
          },
        },
        url: job.applyUrl,
      },
    })),
  };
}
