import * as React from "react";
import type { Metadata } from "next";
import { INITIAL_JOBS } from "@/lib/mock-data";
import {
  buildJobPostingJsonLd,
  generateDailySeoKeywords,
} from "@/lib/seo-keywords";
import { PublicDigestClient } from "./PublicDigestClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const featured = INITIAL_JOBS.filter((j) => j.selectedForPost);
  const keywords = generateDailySeoKeywords(featured);
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL || "https://jobpulse-flax.vercel.app";

  const title = `Today's Direct Job Apply Links & Interview Dates (@${username}) — JobPulse`;
  const description = `Apply directly to ${featured.length} verified tech jobs, internships, and upcoming OA/walk-in interview dates across LinkedIn, Internshala, Naukri & company ATS boards.`;

  return {
    title,
    description,
    keywords,
    openGraph: {
      title,
      description,
      url: `${baseUrl}/u/${username}/today`,
      siteName: "JobPulse",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default function PublicDailyDigestPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const featured = INITIAL_JOBS.filter((j) => j.selectedForPost);
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL || "https://jobpulse-flax.vercel.app";
  const jsonLd = buildJobPostingJsonLd(featured, `${baseUrl}/u/demo/today`);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <React.Suspense
        fallback={
          <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center text-xs text-[var(--text-secondary)]">
            Loading today&apos;s curated apply links...
          </div>
        }
      >
        <PublicDigestClient params={params} />
      </React.Suspense>
    </>
  );
}
