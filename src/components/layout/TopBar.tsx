"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { Menu, Moon, Sun } from "lucide-react";
import { useAutomator } from "@/context/automator-context";
import { NAV_ITEMS } from "@/components/layout/Sidebar";
import { LinkedInIcon } from "@/components/ui/LinkedInIcon";

interface TopBarProps {
  onOpenMobileMenu: () => void;
}

export function TopBar({ onOpenMobileMenu }: TopBarProps) {
  const pathname = usePathname();
  const { session, oauthConfigured, theme, toggleTheme, reconnectLinkedIn } =
    useAutomator();

  const currentNav = NAV_ITEMS.find((item) => item.href === pathname);
  const pageTitle = currentNav ? currentNav.label : "JobPulse";

  return (
    <header className="sticky top-0 z-20 h-14 border-b border-zinc-200/75 dark:border-white/[0.12] apple-glass px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-2 rounded-lg text-[#52525B] dark:text-[#a8bbe0] hover:text-[#09090B] dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/10 cursor-pointer"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-sm sm:text-base font-semibold text-[#09090B] dark:text-[#eef4ff] tracking-[-0.015em] truncate">
          {pageTitle}
        </h1>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        {!session.isRealOAuth && oauthConfigured && (
          <button
            type="button"
            onClick={reconnectLinkedIn}
            className="apple-press pill-white hidden sm:inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full text-xs font-semibold bg-[#0A66C2] text-white cursor-pointer"
          >
            <LinkedInIcon className="h-3.5 w-3.5" />
            <span>Connect LinkedIn</span>
          </button>
        )}

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
          }
          title={theme === "dark" ? "Light mode" : "Dark mode"}
          className="apple-press h-8 w-8 rounded-full border border-zinc-200/80 dark:border-white/[0.14] bg-white/80 dark:bg-white/[0.06] text-[#52525B] dark:text-[#a8bbe0] hover:text-[#09090B] dark:hover:text-white flex items-center justify-center cursor-pointer"
        >
          {theme === "dark" ? (
            <Sun className="h-3.5 w-3.5" />
          ) : (
            <Moon className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
    </header>
  );
}
