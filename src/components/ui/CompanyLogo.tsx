"use client";

import * as React from "react";

const COMPANY_DOMAINS: Record<string, string> = {
  razorpay: "razorpay.com",
  groww: "groww.in",
  browserstack: "browserstack.com",
  swiggy: "swiggy.com",
  smallcase: "smallcase.com",
  sprinto: "sprinto.com",
  airbyte: "airbyte.com",
  stripe: "stripe.com",
  figma: "figma.com",
  cloudflare: "cloudflare.com",
  databricks: "databricks.com",
  anthropic: "anthropic.com",
  notion: "notion.so",
  "scale ai": "scale.com",
  postman: "postman.com",
  atlassian: "atlassian.com",
  meesho: "meesho.com",
  cred: "cred.club",
  plaid: "plaid.com",
  linear: "linear.app",
  supabase: "supabase.com",
  vercel: "vercel.com",
  posthog: "posthog.com",
  resend: "resend.com",
  "cal.com": "cal.com",
  dub: "dub.co",
  raycast: "raycast.com",
  ramp: "ramp.com",
};

function getCompanyDomain(company: string): string {
  const key = company.trim().toLowerCase();
  if (COMPANY_DOMAINS[key]) return COMPANY_DOMAINS[key];
  const slug = key.replace(/[^a-z0-9]/g, "");
  return slug ? `${slug}.com` : "linkedin.com";
}

interface CompanyLogoProps {
  company: string;
  logoText?: string;
  size?: "sm" | "md";
}

export function CompanyLogo({
  company,
  logoText,
  size = "md",
}: CompanyLogoProps) {
  const [failed, setFailed] = React.useState(false);
  const domain = getCompanyDomain(company);
  const sizeClass = size === "sm" ? "h-8 w-8 rounded-lg" : "h-10 w-10 rounded-xl";
  const initials = (logoText || company.slice(0, 2)).toUpperCase();

  if (failed) {
    return (
      <div
        className={`${sizeClass} bg-zinc-100 dark:bg-white/[0.08] border border-zinc-200/80 dark:border-white/[0.14] flex items-center justify-center text-xs font-bold text-[#09090B] dark:text-[#eef4ff] shrink-0`}
      >
        {initials}
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} bg-white dark:bg-white/95 border border-zinc-200/80 dark:border-white/20 flex items-center justify-center overflow-hidden shrink-0 p-1.5 shadow-xs`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(
          domain
        )}&sz=128`}
        alt={`${company} logo`}
        onError={() => setFailed(true)}
        className="h-full w-full object-contain"
      />
    </div>
  );
}
