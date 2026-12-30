import * as React from "react";
import { PublicDigestClient } from "./PublicDigestClient";

export default function PublicDailyDigestPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center text-xs text-[#71717A]">
          Loading today&apos;s curated digest...
        </div>
      }
    >
      <PublicDigestClient params={params} />
    </React.Suspense>
  );
}
