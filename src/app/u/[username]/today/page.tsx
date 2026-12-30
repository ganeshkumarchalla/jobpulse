import * as React from "react";
import type { Metadata } from "next";
import { PublicDigestClient } from "./PublicDigestClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL || "https://jobpulse-flax.vercel.app";

  const title = `Today's Direct Job Apply Links (@${username}) — JobPulse`;
  const description =
    "Apply directly to today's verified Indian & remote tech openings on official company career pages.";

  return {
    title,
    description,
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
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center text-xs text-[var(--text-secondary)]">
          Loading today&apos;s curated apply links...
        </div>
      }
    >
      <PublicDigestClient params={params} />
    </React.Suspense>
  );
}
