"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { Menu, Moon, Sun } from "lucide-react";
import { useAutomator } from "@/context/automator-context";
import { NAV_ITEMS } from "@/components/layout/Sidebar";

interface TopBarProps {
  onOpenMobileMenu: () => void;
}

export function TopBar({ onOpenMobileMenu }: TopBarProps) {
  const pathname = usePathname();
  const { session, theme, toggleTheme, setDemoSessionState } = useAutomator();
  const isExpired = session.status === "expired";

  const currentNav = NAV_ITEMS.find((item) => item.href === pathname);
  const pageTitle = currentNav ? currentNav.label : "JobPulse";

  return (
    <header className="sticky top-0 z-20 h-14 border-b border-zinc-200/75 dark:border-white/[0.08] apple-glass px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-2 rounded-lg text-[#52525B] dark:text-zinc-400 hover:text-[#09090B] dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/10 cursor-pointer"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-sm sm:text-base font-semibold text-[#09090B] dark:text-white tracking-[-0.015em] truncate">
          {pageTitle}
        </h1>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        {/* Theme toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          title={theme === "dark" ? "Light mode" : "Dark mode"}
          className="apple-press h-8 w-8 rounded-full border border-zinc-200/80 dark:border-white/10 bg-white/80 dark:bg-white/[0.06] text-[#52525B] dark:text-zinc-300 hover:text-[#09090B] dark:hover:text-white flex items-center justify-center cursor-pointer"
        >
          {theme === "dark" ? (
            <Sun className="h-3.5 w-3.5" />
          ) : (
            <Moon className="h-3.5 w-3.5" />
          )}
        </button>

        {/* Demo State Switcher Pill */}
        <div
          className="hidden sm:flex items-center gap-1 rounded-full bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200/80 dark:border-white/10 p-1 shrink-0"
          role="group"
          aria-label="Demo session state switcher"
        >
          <button
            type="button"
            onClick={() => setDemoSessionState("active")}
            className={`apple-press px-2.5 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
              !isExpired
                ? "bg-white dark:bg-[#18181B] text-emerald-700 dark:text-emerald-400 shadow-xs border border-zinc-200/70 dark:border-white/10"
                : "text-[#71717A] dark:text-zinc-400 hover:text-[#09090B] dark:hover:text-white"
            }`}
          >
            Simulate: Session Active
          </button>
          <button
            type="button"
            onClick={() => setDemoSessionState("expired")}
            className={`apple-press px-2.5 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
              isExpired
                ? "bg-white dark:bg-[#18181B] text-rose-700 dark:text-rose-400 shadow-xs border border-rose-200 dark:border-rose-500/25"
                : "text-[#71717A] dark:text-zinc-400 hover:text-[#09090B] dark:hover:text-white"
            }`}
          >
            Simulate: Token Expired
          </button>
        </div>
      </div>
    </header>
  );
}
