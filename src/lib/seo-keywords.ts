import { JobOpening } from "@/types/automator";

export function generateDailySeoKeywords(jobs: JobOpening[]): string[] {
  const base = [
    "Daily Tech Jobs India",
    "Software Engineer Internships 2026",
    "Off-Campus Hiring & Walk-in Drives",
    "Remote Developer Jobs",
    "Fresher Tech Openings",
    "LinkedIn Jobs Digest",
    "Internshala Paid Internships",
    "Naukri Fresher Drives",
  ];

  const dynamicRoles = jobs
    .slice(0, 6)
    .map((j) => `${j.title.split("(")[0].trim()} ${j.company}`);
  const dynamicSkills = Array.from(
    new Set(jobs.flatMap((j) => j.skills).slice(0, 8))
  ).map((s) => `${s} Jobs`);

  return Array.from(new Set([...base, ...dynamicRoles, ...dynamicSkills])).slice(
    0,
    18
  );
}

export function generateDailyReachHashtags(jobs: JobOpening[]): string[] {
  const core = [
    "#hiring",
    "#techjobs",
    "#internships",
    "#freshers",
    "#offcampus",
  ];
  const hasRemote = jobs.some((j) => j.workMode === "Remote");
  const hasDates = jobs.some((j) => Boolean(j.interviewLabel));
  const extra: string[] = [];
  if (hasRemote) extra.push("#remotejobs");
  if (hasDates) extra.push("#walkininterview");
  return Array.from(new Set([...core, ...extra])).slice(0, 6);
}

export function buildJobPostingJsonLd(jobs: JobOpening[], pageUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Daily Curated Tech Jobs & Interview Dates — JobPulse",
    url: pageUrl,
    numberOfItems: jobs.length,
    itemListElement: jobs.map((job, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "JobPosting",
        title: job.title,
        description: `${job.title} at ${job.company} (${job.location}, ${job.workMode}). Compensation: ${job.compensation}. Skills: ${job.skills.join(", ")}.`,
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
            addressCountry: "IN",
          },
        },
        url: job.applyUrl,
      },
    })),
  };
}
