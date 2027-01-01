"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Sidebar, NAV_ITEMS } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { useAutomator } from "@/context/automator-context";
import { JobPulseLogo } from "@/components/ui/JobPulseLogo";
import { LinkedInIcon } from "@/components/ui/LinkedInIcon";

export default function AppDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [oauthError, setOauthError] = React.useState<string | null>(null);
  const pathname = usePathname();
  const { session, oauthConfigured } = useAutomator();

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const err = params.get("oauth_error");
    if (err) {
      setOauthError(err);
    }
  }, []);

  const isSignedIn = Boolean(session.isRealOAuth) && session.status !== "expired";

  // Direct Sign-In Gate: must sign in with LinkedIn before opening the tool
  if (!isSignedIn) {
    return (
      <div className="min-h-screen flex flex-col justify-between text-[var(--text-primary)] px-4">
        <header className="h-16 max-w-5xl w-full mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <JobPulseLogo size="sm" showWordmark />
          </Link>
          <Link
            href="/u/today/today"
            className="text-xs font-medium text-[#0A66C2] dark:text-[#8ed5ff] hover:underline"
          >
            Public Apply Links →
          </Link>
        </header>

        <main className="flex-1 flex items-center justify-center py-10">
          <div className="stagger-in liquid-glass bg-white dark:bg-transparent border border-zinc-200/80 dark:border-white/[0.17] rounded-[28px] p-7 sm:p-9 max-w-md w-full shadow-xl text-center space-y-6">
            <div className="mx-auto flex justify-center">
              <JobPulseLogo size="lg" showWordmark={false} />
            </div>

            <div className="space-y-2">
              <h1 className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#09090B] dark:text-[#eef4ff]">
                Sign in with LinkedIn
              </h1>
              {oauthError && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
                  LinkedIn sign-in failed ({oauthError.replace(/_/g, " ")}). Please try again.
                </p>
              )}
            </div>

            <a
              href={oauthConfigured ? "/api/auth/linkedin" : "/api/auth/linkedin"}
              className="apple-press pill-white w-full h-11 px-5 rounded-full inline-flex items-center justify-center gap-2.5 text-sm font-semibold bg-[#0A66C2] text-white transition-all"
            >
              <LinkedInIcon className="h-4 w-4" />
              <span>Continue with LinkedIn</span>
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </main>

        <footer className="py-4 text-center text-[11px] text-[#71717A] dark:text-[#6e85b0]">
          JobPulse • Automated Daily LinkedIn Job Digests
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[var(--bg)] text-[var(--text-primary)]">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar onOpenMobileMenu={() => setMobileOpen(true)} />
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-zinc-200/80 dark:border-white/[0.1] apple-glass px-1.5 py-1.5 flex items-center justify-around"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          const shortLabel =
            item.href === "/dashboard"
              ? "Overview"
              : item.href === "/radar"
                ? "Radar"
                : item.href === "/automation"
                  ? "Rules"
                  : item.href === "/history"
                    ? "Logs"
                    : "Session";
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl text-[11px] font-medium whitespace-nowrap transition-colors min-w-[54px] ${
                active
                  ? "text-[#0A66C2] dark:text-[#8ed5ff]"
                  : "text-[#71717A] dark:text-[#a8bbe0] hover:text-[#09090B] dark:hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{shortLabel}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
