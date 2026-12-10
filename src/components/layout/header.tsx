"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import { Bell, ChevronRight, Download, Menu, Moon, Search, Sun } from "lucide-react";
import { ALL_NAV, isNavActive } from "@/lib/navigation";
import { useFinanceStore } from "@/store/finance-store";
import { useUIStore } from "@/store/ui-store";
import { useIsDark } from "@/hooks/use-is-dark";
import { initials } from "@/lib/format";
import { Avatar } from "@/components/ui/avatar";
import { Logo } from "./logo";
import { REPO_URL } from "@/lib/site";

const NotificationsSheet = dynamic(
  () => import("./header-sheets").then((module) => module.NotificationsSheet),
  { ssr: false },
);

const ProfileSheet = dynamic(
  () => import("./header-sheets").then((module) => module.ProfileSheet),
  { ssr: false },
);

function currentSection(pathname: string) {
  return (
    [...ALL_NAV]
      .filter((item) => isNavActive(item, pathname))
      .sort((a, b) => b.href.length - a.href.length)[0]?.label ?? "Overview"
  );
}

export function Header() {
  const pathname = usePathname();
  const isDark = useIsDark();
  const setPreferences = useFinanceStore((state) => state.setPreferences);
  const profile = useFinanceStore((state) => state.profile);
  const notifications = useFinanceStore((state) => state.notifications);
  const setMobileNavOpen = useUIStore((state) => state.setMobileNavOpen);
  const setCommandOpen = useUIStore((state) => state.setCommandOpen);
  const [sheet, setSheet] = useState<"notifications" | "profile" | null>(null);
  const unread = notifications.filter((notification) => !notification.read).length;

  return (
    <>
      <header className="app-header fin-no-print">
        <div className="app-header-inner">
          <div className="app-header-left">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
              className="icon-button nav-toggle"
            >
              <Menu size={16} />
            </button>

            <Link href="/" className="app-header-brand" aria-label="Finora home">
              <Logo tone="dark" size="sm" />
              <span className="app-header-brand-name">Finora</span>
            </Link>

            <div className="app-header-section" aria-label="Current section">
              <span className="app-header-section-rule" aria-hidden />
              <span className="app-header-section-label">Workspace</span>
              <ChevronRight size={12} className="fin-text-muted-50" aria-hidden />
              <span className="app-header-section-name">{currentSection(pathname)}</span>
            </div>

            <span className="app-header-local">
              <span className="app-header-local-dot" /> Local-first
            </span>
          </div>

          <div className="app-header-actions">
            <button type="button" onClick={() => setCommandOpen(true)} className="app-header-search">
              <Search size={14} aria-hidden />
              <span className="app-header-search-text">Search anything…</span>
              <kbd className="app-header-kbd">⌘K</kbd>
            </button>
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="Search"
              className="icon-button search-toggle"
            >
              <Search size={16} />
            </button>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="app-header-download"
              aria-label="Download source from GitHub"
            >
              <Download size={14} />
              <span className="app-header-download-text">Download</span>
            </a>
            <button
              type="button"
              onClick={() => setPreferences({ theme: isDark ? "light" : "dark" })}
              aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
              className="icon-button theme-toggle"
            >
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button
              type="button"
              onClick={() => setSheet("notifications")}
              aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
              className="icon-button fin-relative"
            >
              <Bell size={16} />
              {unread > 0 ? <span className="icon-button-dot" /> : null}
            </button>
            <button
              type="button"
              onClick={() => setSheet("profile")}
              aria-label={`${initials(profile.name)} account menu`}
              className="fin-rounded-full fin-ring-2 fin-ring-surface"
            >
              <Avatar name={profile.name} color={profile.avatarColor} size="md" />
            </button>
          </div>
        </div>
      </header>

      <NotificationsSheet
        open={sheet === "notifications"}
        onClose={() => setSheet(null)}
      />
      <ProfileSheet open={sheet === "profile"} onClose={() => setSheet(null)} />
    </>
  );
}
