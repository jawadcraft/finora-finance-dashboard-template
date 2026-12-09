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
      <header className="app-header no-print">
        <div className="app-header__inner">
          <div className="app-header__left">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
              className="icon-button lg:hidden"
            >
              <Menu size={16} />
            </button>

            <Link href="/" className="app-header__brand lg:hidden" aria-label="Finora home">
              <Logo tone="dark" size="sm" />
              <span className="app-header__brand-name">Finora</span>
            </Link>

            <div className="app-header__section" aria-label="Current section">
              <span className="app-header__section-rule" aria-hidden />
              <span className="app-header__section-label">Workspace</span>
              <ChevronRight size={12} className="text-muted/50" aria-hidden />
              <span className="app-header__section-name">{currentSection(pathname)}</span>
            </div>

            <span className="app-header__local">
              <span className="app-header__local-dot" /> Local-first
            </span>
          </div>

          <div className="app-header__actions">
            <button type="button" onClick={() => setCommandOpen(true)} className="app-header__search">
              <Search size={14} aria-hidden />
              <span className="app-header__search-text">Search anything…</span>
              <kbd className="app-header__kbd">⌘K</kbd>
            </button>
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="Search"
              className="icon-button md:hidden"
            >
              <Search size={16} />
            </button>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="app-header__download"
              aria-label="Download source from GitHub"
            >
              <Download size={14} />
              <span className="app-header__download-text">Download</span>
            </a>
            <button
              type="button"
              onClick={() => setPreferences({ theme: isDark ? "light" : "dark" })}
              aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
              className="icon-button hidden sm:inline-flex"
            >
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button
              type="button"
              onClick={() => setSheet("notifications")}
              aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
              className="icon-button relative"
            >
              <Bell size={16} />
              {unread > 0 ? <span className="icon-button__dot" /> : null}
            </button>
            <button
              type="button"
              onClick={() => setSheet("profile")}
              aria-label={`${initials(profile.name)} account menu`}
              className="rounded-full ring-2 ring-surface"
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
