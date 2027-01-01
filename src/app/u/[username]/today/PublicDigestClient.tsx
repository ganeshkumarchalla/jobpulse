"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Check,
  Copy,
  ExternalLink,
  MapPin,
  Moon,
  RefreshCw,
  Sun,
} from "lucide-react";
import { useAutomator } from "@/context/automator-context";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { JobPulseLogo } from "@/components/ui/JobPulseLogo";
import { CompanyLogo } from "@/components/ui/CompanyLogo";
import { generateDailySeoKeywords } from "@/lib/seo-keywords";
import { PlatformSource } from "@/types/automator";

export function PublicDigestClient({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = React.use(params);
  const {
    session,
    jobs,
    theme,
    toggleTheme,
    isSyncing,
    runManualSync,
    addToast,
  } = useAutomator();
  const [platformFilter, setPlatformFilter] = React.useState<
    "All" | PlatformSource
  >("All");
  const [regionFilter, setRegionFilter] = React.useState<
    "All World" | "India" | "Remote" | "Global"
  >("All World");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [liveExtraJobs, setLiveExtraJobs] = React.useState<typeof jobs>([]);
  const [isSearchingBackend, setIsSearchingBackend] = React.useState(false);
  const [page, setPage] = React.useState(1);
  const [visibleLimit, setVisibleLimit] = React.useState(25);
  const [copied, setCopied] = React.useState(false);

  // Merge context jobs + any backend-searched/paginated jobs
  const allJobs = React.useMemo(() => {
    const map = new Map<string, (typeof jobs)[number]>();
    jobs.forEach((j) => map.set(j.id, j));
    liveExtraJobs.forEach((j) => map.set(j.id, j));
    return Array.from(map.values());
  }, [jobs, liveExtraJobs]);

  // Query backend /api/jobs/search when user types a search term
  React.useEffect(() => {
    setPage(1);
    setVisibleLimit(25);
    const q = searchQuery.trim();
    if (!q) {
      setLiveExtraJobs([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsSearchingBackend(true);
      try {
        const res = await fetch(`/api/jobs/search?q=${encodeURIComponent(q)}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = (await res.json()) as { jobs?: typeof jobs };
          if (Array.isArray(data.jobs)) {
            setLiveExtraJobs(data.jobs);
          }
        }
      } catch {
        // Ignore aborted requests
      } finally {
        if (!controller.signal.aborted) {
          setIsSearchingBackend(false);
        }
      }
    }, 350);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery]);

  const handleLoadNextPage = async () => {
    const nextPage = page + 1;
    setIsSearchingBackend(true);
    try {
      const q = searchQuery.trim();
      const res = await fetch(
        `/api/jobs/search?page=${nextPage}${q ? `&q=${encodeURIComponent(q)}` : ""}`
      );
      if (res.ok) {
        const data = (await res.json()) as { jobs?: typeof jobs };
        if (Array.isArray(data.jobs) && data.jobs.length > 0) {
          setLiveExtraJobs((prev) => [...prev, ...data.jobs!]);
          setPage(nextPage);
          setVisibleLimit((prev) => prev + 25);
        }
      }
    } finally {
      setIsSearchingBackend(false);
    }
  };

  const upcomingDates = React.useMemo(
    () => allJobs.filter((j) => Boolean(j.interviewLabel)),
    [allJobs]
  );

  const visibleJobs = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allJobs.filter((j) => {
      if (platformFilter !== "All" && j.platform !== platformFilter) {
        return false;
      }
      if (regionFilter === "India") {
        if (
          !/india|bengaluru|bangalore|hyderabad|pune|mumbai|delhi|noida|gurugram|chennai/i.test(
            `${j.location} ${j.skills.join(" ")}`
          )
        ) {
          return false;
        }
      } else if (regionFilter === "Remote") {
        if (j.workMode !== "Remote") return false;
      } else if (regionFilter === "Global") {
        if (
          /india|bengaluru|bangalore|hyderabad|pune|mumbai|delhi|noida|gurugram|chennai/i.test(
            j.location
          )
        ) {
          return false;
        }
      }
      if (q) {
        const haystack = `${j.title} ${j.company} ${j.location} ${j.skills.join(" ")}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [allJobs, platformFilter, regionFilter, searchQuery]);

  const platforms = Array.from(new Set(allJobs.map((j) => j.platform)));
  const dailyKeywords = React.useMemo(
    () => generateDailySeoKeywords(allJobs.slice(0, 10)).slice(0, 8),
    [allJobs]
  );

  const handleCopyUrl = async () => {
    const shareUrl = `${window.location.origin}/u/${username}/today`;
    await navigator.clipboard?.writeText(shareUrl).catch(() => null);
    setCopied(true);
    addToast({
      title: "Apply link page copied",
      description: shareUrl,
      variant: "success",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const isOwnDigest = Boolean(session.isRealOAuth && session.username === username);
  const curatorName = isOwnDigest
    ? session.name
    : username === "today" || username === "demo"
      ? "JobPulse Daily"
      : `@${username}`;

  return (
    <div className="min-h-screen text-[var(--text-primary)]">
      {/* Sticky Frosted Header */}
      <header className="sticky top-0 z-20 h-16 border-b border-zinc-200/75 dark:border-white/[0.14] apple-glass">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/dashboard"
              className="apple-press inline-flex items-center gap-1.5 text-xs font-medium text-[#52525B] dark:text-[#a8bbe0] hover:text-[#09090B] dark:hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
            <span className="text-zinc-300 dark:text-white/20">/</span>
            <JobPulseLogo size="sm" showWordmark />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
              }
              className="apple-press h-8 w-8 rounded-full border border-zinc-200/80 dark:border-white/[0.14] bg-white/80 dark:bg-white/[0.06] text-[#52525B] dark:text-[#a8bbe0] hover:text-[#09090B] dark:hover:text-white flex items-center justify-center cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="h-3.5 w-3.5" />
              ) : (
                <Moon className="h-3.5 w-3.5" />
              )}
            </button>

            <Button
              variant="secondary"
              size="sm"
              loading={isSyncing}
              onClick={runManualSync}
            >
              {!isSyncing && <RefreshCw className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">Refresh</span>
            </Button>

            <Button variant="primary" size="sm" onClick={handleCopyUrl}>
              {copied ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copied ? "Copied" : "Share"}</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Classical Link-App Centered Column */}
      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-7">
        {/* Centered Profile Hero (Classical Link-in-Bio style) */}
        <section
          style={{ "--stagger": 0 } as React.CSSProperties}
          className="stagger-in text-center space-y-3"
        >
          <div className="h-16 w-16 rounded-full bg-[#0A66C2] text-white flex items-center justify-center text-lg font-semibold mx-auto shadow-md ring-2 ring-white/20 overflow-hidden">
            {isOwnDigest && session.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={session.avatarUrl}
                alt={curatorName}
                className="h-full w-full object-cover"
              />
            ) : (
              curatorName
                .replace("@", "")
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()
            )}
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#09090B] dark:text-[#eef4ff]">
              {curatorName} — Today&apos;s World Job Links
            </h1>
            <p className="text-xs sm:text-sm text-[#52525B] dark:text-[#a8bbe0] mt-1 max-w-md mx-auto leading-relaxed">
              {allJobs.length} live openings across India &amp; the world ({platforms.join(", ") || "Official ATS"}).
            </p>
          </div>
        </section>

        {/* Confirmed Interview & Test Dates */}
        {upcomingDates.length > 0 && (
          <section className="space-y-2.5">
            <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#71717A] dark:text-[#a8bbe0]">
              <Calendar className="h-3.5 w-3.5 text-[#0A66C2] dark:text-[#8ed5ff]" />
              <span>Upcoming Interview &amp; OA Dates</span>
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {upcomingDates.map((job) => (
                <a
                  key={job.id}
                  href={job.applyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="apple-press inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full liquid-glass bg-white dark:bg-white/[0.06] border border-zinc-200/80 dark:border-white/[0.14] text-xs font-medium text-[#09090B] dark:text-[#eef4ff] hover:border-[#0A66C2]"
                >
                  <span className="text-[#0A66C2] dark:text-[#8ed5ff] font-semibold tabular-nums">
                    {job.interviewLabel}
                  </span>
                  <span className="text-zinc-300 dark:text-white/20">•</span>
                  <span className="truncate max-w-[160px]">{job.company}</span>
                </a>
              ))}
            </div>
          </section>
        )}

        {/* Search + Region + Platform Filters */}
        <div className="space-y-3">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search all world jobs by role, company, country, or skill..."
            aria-label="Search all world jobs"
            className="w-full h-10 px-4 rounded-full border border-zinc-200 dark:border-white/[0.14] bg-white dark:bg-white/[0.05] text-xs sm:text-sm text-[#09090B] dark:text-[#eef4ff] placeholder:text-[#71717A] dark:placeholder:text-[#6e85b0] focus:outline-none focus:ring-2 focus:ring-[#0A66C2]/30"
          />

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {(["All World", "India", "Remote", "Global"] as const).map(
              (region) => (
                <button
                  key={region}
                  type="button"
                  onClick={() => setRegionFilter(region)}
                  className={`apple-press whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    regionFilter === region
                      ? "bg-[#0A66C2] text-white border-[#0A66C2]"
                      : "bg-white dark:bg-white/[0.05] text-[#52525B] dark:text-[#a8bbe0] border-zinc-200 dark:border-white/[0.14] hover:bg-zinc-50 dark:hover:bg-white/[0.1]"
                  }`}
                >
                  {region}
                </button>
              )
            )}
            <span className="text-zinc-300 dark:text-white/20 mx-1">|</span>
            {(["All", ...platforms] as const).map((plat) => (
              <button
                key={plat}
                type="button"
                onClick={() => setPlatformFilter(plat)}
                className={`apple-press whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  platformFilter === plat
                    ? "bg-[#09090B] dark:bg-white text-white dark:text-[#080d1a] border-[#09090B] dark:border-white"
                    : "bg-white dark:bg-white/[0.05] text-[#52525B] dark:text-[#a8bbe0] border-zinc-200 dark:border-white/[0.14] hover:bg-zinc-50 dark:hover:bg-white/[0.1]"
                }`}
              >
                {plat}
              </button>
            ))}
          </div>
        </div>

        {/* Classical Link-App Stack of Clickable Job Cards */}
        {isSyncing && allJobs.length === 0 ? (
          <div className="space-y-3" aria-busy="true" aria-label="Loading live jobs">
            {[0, 1, 2, 3].map((n) => (
              <div
                key={n}
                className="liquid-glass bg-white dark:bg-transparent border border-zinc-200/80 dark:border-white/[0.14] rounded-[22px] p-5 animate-pulse flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 flex-1">
                  <div className="h-10 w-10 rounded-xl bg-zinc-200 dark:bg-white/10 shrink-0" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 w-48 rounded bg-zinc-200 dark:bg-white/10" />
                    <div className="h-3 w-32 rounded bg-zinc-100 dark:bg-white/5" />
                  </div>
                </div>
                <div className="h-9 w-20 rounded-full bg-zinc-200 dark:bg-white/10 shrink-0" />
              </div>
            ))}
          </div>
        ) : visibleJobs.length === 0 ? (
          <div className="liquid-glass bg-white dark:bg-transparent border border-zinc-200/80 dark:border-white/[0.14] rounded-[22px] p-10 text-center space-y-3">
            <p className="text-sm font-semibold text-[#09090B] dark:text-[#eef4ff]">
              No openings matched your filters
            </p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setSearchQuery("");
                setRegionFilter("All World");
                setPlatformFilter("All");
              }}
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          <section className="space-y-3" aria-label="Direct job application links">
            {visibleJobs.slice(0, visibleLimit).map((job, idx) => (
              <a
                key={job.id}
                href={job.applyUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ "--stagger": Math.min(idx + 1, 8) } as React.CSSProperties}
                className="stagger-in apple-press liquid-glass group block bg-white dark:bg-transparent border border-zinc-200/80 dark:border-white/[0.16] hover:border-[#0A66C2]/50 dark:hover:border-[#8ed5ff]/50 rounded-[22px] p-4 sm:p-5 shadow-xs transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <CompanyLogo
                      company={job.company}
                      logoText={job.companyLogoText}
                    />
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-sm font-semibold text-[#09090B] dark:text-[#eef4ff] group-hover:text-[#0A66C2] dark:group-hover:text-[#8ed5ff] transition-colors">
                          {job.title}
                        </h2>
                        <Badge variant="neutral">{job.platform}</Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#52525B] dark:text-[#a8bbe0]">
                        <span className="font-medium text-[#09090B] dark:text-[#eef4ff]">
                          {job.company}
                        </span>
                        <span className="text-zinc-300 dark:text-white/20">•</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {job.location} ({job.workMode})
                        </span>
                        <span className="text-zinc-300 dark:text-white/20">•</span>
                        <span className="font-medium text-[#09090B] dark:text-[#eef4ff] tabular-nums">
                          {job.compensation}
                        </span>
                      </div>
                    </div>
                  </div>

                  <span className="pill-white shrink-0 whitespace-nowrap w-full sm:w-auto inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-full bg-[#0A66C2] text-white text-xs font-semibold">
                    <span>Apply</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </span>
                </div>
              </a>
            ))}

            {visibleJobs.length > visibleLimit ? (
              <div className="pt-2 flex justify-center gap-2">
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => setVisibleLimit((prev) => prev + 25)}
                >
                  Show More ({visibleJobs.length - visibleLimit} loaded)
                </Button>
                <Button
                  variant="secondary"
                  size="md"
                  loading={isSearchingBackend}
                  onClick={handleLoadNextPage}
                >
                  Fetch More Live Jobs
                </Button>
              </div>
            ) : (
              <div className="pt-2 flex justify-center">
                <Button
                  variant="secondary"
                  size="md"
                  loading={isSearchingBackend}
                  onClick={handleLoadNextPage}
                >
                  {isSearchingBackend
                    ? "Scanning More Boards..."
                    : "Load More Live Jobs from Internet"}
                </Button>
              </div>
            )}
          </section>
        )}

        {/* Daily SEO Topics Footer (helps search discovery cleanly without clutter) */}
        <footer className="pt-4 border-t border-zinc-200/75 dark:border-white/[0.1] text-center space-y-2.5">
          <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#71717A] dark:text-[#6e85b0]">
            Today&apos;s Indexed Roles &amp; Hiring Keywords
          </p>
          <div className="flex flex-wrap justify-center gap-1.5">
            {dailyKeywords.map((kw) => (
              <span
                key={kw}
                className="px-2.5 py-0.5 rounded-full bg-zinc-100 dark:bg-white/[0.04] border border-zinc-200/70 dark:border-white/[0.08] text-[11px] text-[#52525B] dark:text-[#a8bbe0]"
              >
                {kw}
              </span>
            ))}
          </div>
        </footer>
      </main>
    </div>
  );
}
