"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { useAutomator } from "@/context/automator-context";
import { NAV_ITEMS } from "@/components/layout/Sidebar";

interface TopBarProps {
  onOpenMobileMenu: () => void;
}

export function TopBar({ onOpenMobileMenu }: TopBarProps) {
  const pathname = usePathname();
  const { session, setDemoSessionState } = useAutomator();
  const isExpired = session.status === "expired";

  const currentNav = NAV_ITEMS.find((item) => item.href === pathname);
  const pageTitle = currentNav ? currentNav.label : "JobPulse";

  return (
    <header className="sticky top-0 z-20 h-14 border-b border-zinc-200/75 apple-glass px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-2 rounded-lg text-[#52525B] hover:text-[#09090B] hover:bg-zinc-100 cursor-pointer"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-sm sm:text-base font-semibold text-[#09090B] tracking-tight truncate">
          {pageTitle}
        </h1>
      </div>

      {/* Demo State Switcher Pill */}
      <div
        className="flex items-center gap-1 rounded-full bg-zinc-100 border border-zinc-200/80 p-1 shrink-0"
        role="group"
        aria-label="Demo session state switcher"
      >
        <button
          type="button"
          onClick={() => setDemoSessionState("active")}
          className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
            !isExpired
              ? "bg-white text-emerald-700 shadow-xs border border-zinc-200/70"
              : "text-[#71717A] hover:text-[#09090B]"
          }`}
        >
          Simulate: Session Active
        </button>
        <button
          type="button"
          onClick={() => setDemoSessionState("expired")}
          className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
            isExpired
              ? "bg-white text-rose-700 shadow-xs border border-rose-200"
              : "text-[#71717A] hover:text-[#09090B]"
          }`}
        >
          Simulate: Token Expired
        </button>
      </div>
    </header>
  );
}
