"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { LogOut, Moon, PanelLeftClose, PanelLeftOpen, Sun, X } from "lucide-react";
import {
  ACCOUNT_NAV,
  isNavActive,
  PRIMARY_NAV,
  WORKSPACE_NAV,
  type NavItem,
} from "@/lib/navigation";
import { useFinanceStore } from "@/store/finance-store";
import { useUIStore } from "@/store/ui-store";
import { useIsDark } from "@/hooks/use-is-dark";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";
import { Logo } from "./logo";

function NavLink({
  item,
  collapsed,
  pathname,
  onNavigate,
}: {
  item: NavItem;
  collapsed: boolean;
  pathname: string;
  onNavigate?: () => void;
}) {
  const active = isNavActive(item, pathname);
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      title={collapsed ? item.label : undefined}
      className={cn(
        "group relative flex items-center gap-3 rounded-xl py-2.5 text-[12px] font-semibold transition-all duration-200",
        collapsed ? "justify-center px-0" : "px-3",
        active
          ? "bg-ink text-surface shadow-sm"
          : "text-ink/75 hover:bg-ink/[0.045] hover:text-ink",
      )}
      aria-current={active ? "page" : undefined}
    >
      <Icon className="h-4 w-4 shrink-0" strokeWidth={active ? 2.3 : 1.9} />
      {!collapsed ? <span className="truncate">{item.label}</span> : null}
      {active ? (
        <span
          className={cn(
            "ml-auto h-1.5 w-1.5 rounded-full bg-accent",
            collapsed && "absolute right-2 top-2 ml-0",
          )}
        />
      ) : null}
    </Link>
  );
}

function SectionLabel({ children, collapsed }: { children: React.ReactNode; collapsed: boolean }) {
  if (collapsed) return <div className="mx-auto my-3 h-px w-6 bg-ink/10" />;
  return (
    <p className="mb-1.5 mt-5 px-3 text-[9px] font-bold uppercase tracking-[0.18em] text-muted">
      {children}
    </p>
  );
}

function SidebarInner({
  collapsed,
  onNavigate,
  mobile,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
  mobile?: boolean;
}) {
  const pathname = usePathname();
  const profile = useFinanceStore((state) => state.profile);
  const setPreferences = useFinanceStore((state) => state.setPreferences);
  const isDark = useIsDark();

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className={cn("flex items-center gap-2.5 px-2 pb-5 pt-1", collapsed && "justify-center px-0")}>
        <Link href="/" onClick={onNavigate} className="flex min-w-0 items-center gap-2.5">
          <Logo tone="dark" />
          {!collapsed ? (
            <span className="min-w-0">
              <span className="block text-[8px] font-bold uppercase tracking-[0.24em] text-muted">
                Finance workspace
              </span>
              <span className="block font-display text-[21px] font-semibold leading-tight tracking-[-0.03em] text-ink">
                Finora
              </span>
            </span>
          ) : null}
        </Link>
      </div>

      <nav
        className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-1 pb-2 no-scrollbar"
        aria-label="Main navigation"
      >
        <div className="space-y-0.5">
          {PRIMARY_NAV.map((item) => (
            <NavLink
              key={item.href}
              item={item}
              collapsed={collapsed}
              pathname={pathname}
              onNavigate={onNavigate}
            />
          ))}
        </div>
        <SectionLabel collapsed={collapsed}>Workspace</SectionLabel>
        <div className="space-y-0.5">
          {WORKSPACE_NAV.map((item) => (
            <NavLink
              key={item.href}
              item={item}
              collapsed={collapsed}
              pathname={pathname}
              onNavigate={onNavigate}
            />
          ))}
        </div>
        <SectionLabel collapsed={collapsed}>Account</SectionLabel>
        <div className="space-y-0.5">
          {ACCOUNT_NAV.map((item) => (
            <NavLink
              key={item.href}
              item={item}
              collapsed={collapsed}
              pathname={pathname}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </nav>

      <div className={cn("mt-2 border-t border-ink/[0.07] px-1 pt-3", collapsed && "px-1")}>
        {!collapsed ? (
          <div className="mb-2 flex items-center gap-2 rounded-xl bg-ink/[0.035] p-2">
            <Avatar name={profile.name} color={profile.avatarColor} size="sm" />
            <Link href="/profile" onClick={onNavigate} className="min-w-0 flex-1">
              <p className="truncate text-[11px] font-bold text-ink">{profile.name}</p>
              <p className="truncate text-[9px] text-muted">{profile.email}</p>
            </Link>
            <Link
              href="/login"
              onClick={onNavigate}
              aria-label="Sign out"
              className="rounded-full p-1.5 text-muted transition hover:bg-ink/[0.06] hover:text-ink"
            >
              <LogOut className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : null}
        <div className={cn("flex items-center gap-1", collapsed ? "flex-col" : "justify-between")}>
          <button
            type="button"
            onClick={() => setPreferences({ theme: isDark ? "light" : "dark" })}
            title={isDark ? "Switch to light theme" : "Switch to dark theme"}
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            className="flex h-8 w-8 items-center justify-center rounded-full text-muted transition hover:bg-ink/[0.06] hover:text-ink"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          {mobile ? (
            <span className="text-[8px] font-medium text-muted">Demo data · local only</span>
          ) : (
            <button
              type="button"
              onClick={() => setPreferences({ sidebarCollapsed: !collapsed })}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="flex h-8 w-8 items-center justify-center rounded-full text-muted transition hover:bg-ink/[0.06] hover:text-ink"
            >
              {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function Sidebar() {
  const collapsed = useFinanceStore((state) => state.preferences.sidebarCollapsed);
  return (
    <aside
      className={cn(
        "no-print sticky top-0 hidden h-dvh shrink-0 border-r border-ink/[0.08] bg-surface px-2.5 py-4 transition-[width] duration-300 ease-out lg:flex lg:flex-col",
        collapsed ? "w-[78px]" : "w-[252px]",
      )}
      aria-label="Sidebar"
    >
      <SidebarInner collapsed={collapsed} />
    </aside>
  );
}

export function MobileSidebar() {
  const open = useUIStore((state) => state.mobileNavOpen);
  const setOpen = useUIStore((state) => state.setMobileNavOpen);
  const trapRef = useFocusTrap<HTMLElement>(open, () => setOpen(false));

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-[90] lg:hidden">
          <motion.div
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-ink/35 backdrop-blur-[3px]"
          />
          <motion.aside
            ref={trapRef}
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-y-0 left-0 flex w-[290px] flex-col overflow-hidden rounded-r-card border-r border-ink/10 bg-surface p-2 text-ink shadow-float"
            aria-label="Mobile navigation"
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close navigation"
              className="absolute right-3 top-3 z-10 rounded-full p-2 text-muted transition hover:bg-ink/[0.06] hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
            <SidebarInner collapsed={false} mobile onNavigate={() => setOpen(false)} />
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
