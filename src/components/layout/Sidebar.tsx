"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Radar,
  SlidersHorizontal,
  History,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  ExternalLink,
  X,
} from "lucide-react";
import { SessionBadge } from "@/components/layout/SessionBadge";
import { JobPulseLogo } from "@/components/ui/JobPulseLogo";
import { useAutomator } from "@/context/automator-context";

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/radar", label: "Job & Date Radar", icon: Radar },
  { href: "/automation", label: "Automation Rules", icon: SlidersHorizontal },
  { href: "/history", label: "Publish Logs", icon: History },
  { href: "/settings", label: "Session & Settings", icon: Settings },
] as const;

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const pathname = usePathname();
  const { session } = useAutomator();
  const digestHref = `/u/${encodeURIComponent(session.username || "today")}/today`;

  const navContent = (isCollapsed: boolean) => (
    <div className="flex flex-col h-full bg-white/85 dark:bg-[#040814]/75 backdrop-blur-2xl border-r border-zinc-200/80 dark:border-white/[0.12]">
      {/* Brand header */}
      <div className="h-14 px-4 border-b border-zinc-100 dark:border-white/[0.07] flex items-center justify-between gap-2 shrink-0">
        <Link
          href="/"
          className="flex items-center min-w-0"
          onClick={onCloseMobile}
        >
          <JobPulseLogo size="sm" showWordmark={!isCollapsed} />
        </Link>
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden lg:inline-flex p-1.5 rounded-lg text-[#71717A] hover:text-[#09090B] hover:bg-zinc-100 transition-colors cursor-pointer"
        >
          {isCollapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-lg text-[#71717A] hover:text-[#09090B] hover:bg-zinc-100 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation links */}
      <nav
        aria-label="Main navigation"
        className="flex-1 p-3 space-y-1 overflow-y-auto"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              title={isCollapsed ? item.label : undefined}
              className={`apple-press flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                active
                  ? "bg-[#0A66C2]/10 dark:bg-[#0A66C2]/20 text-[#0A66C2] dark:text-[#60A5FA]"
                  : "text-[#52525B] dark:text-zinc-400 hover:text-[#09090B] dark:hover:text-white hover:bg-zinc-100/80 dark:hover:bg-white/[0.06]"
              } ${isCollapsed ? "justify-center px-2" : ""}`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!isCollapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}

        {!isCollapsed && (
          <div className="pt-4 mt-4 border-t border-zinc-100 dark:border-white/[0.07]">
            <Link
              href={digestHref}
              onClick={onCloseMobile}
              className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-[#52525B] dark:text-zinc-400 hover:text-[#09090B] dark:hover:text-white hover:bg-zinc-100/80 dark:hover:bg-white/[0.06] transition-colors"
            >
              <span>Public Digest Page</span>
              <ExternalLink className="h-3.5 w-3.5 text-[#71717A]" />
            </Link>
          </div>
        )}
      </nav>

      {/* Footer session pill */}
      <div className="p-3 border-t border-zinc-100 dark:border-white/[0.07] shrink-0">
        <SessionBadge compact={isCollapsed} />
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          collapsed ? "w-[72px]" : "w-[240px]"
        }`}
      >
        <div
          className={`fixed top-0 left-0 bottom-0 z-30 transition-all duration-200 ${
            collapsed ? "w-[72px]" : "w-[240px]"
          }`}
        >
          {navContent(collapsed)}
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-zinc-950/30 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 w-[260px] max-w-[80vw] h-full shadow-xl">
            {navContent(false)}
          </div>
        </div>
      )}
    </>
  );
}
