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
        "fin-group fin-relative fin-flex fin-items-center fin-gap-3 fin-rounded-xl fin-py-2-5 fin-text-12px fin-font-semibold fin-transition-all fin-duration-200",
        collapsed ? "fin-justify-center fin-px-0" : "fin-px-3",
        active
          ? "fin-bg-ink fin-text-surface fin-shadow-sm"
          : "fin-text-ink-75 fin-hover-bg-ink-0-045 fin-hover-text-ink",
      )}
      aria-current={active ? "page" : undefined}
    >
      <Icon className="fin-h-4 fin-w-4 fin-shrink-0" strokeWidth={active ? 2.3 : 1.9} />
      {!collapsed ? <span className="fin-truncate">{item.label}</span> : null}
      {active ? (
        <span
          className={cn(
            "fin-ml-auto fin-h-1-5 fin-w-1-5 fin-rounded-full fin-bg-accent",
            collapsed && "fin-absolute fin-right-2 fin-top-2 fin-ml-0",
          )}
        />
      ) : null}
    </Link>
  );
}

function SectionLabel({ children, collapsed }: { children: React.ReactNode; collapsed: boolean }) {
  if (collapsed) return <div className="fin-mx-auto fin-my-3 fin-h-px fin-w-6 fin-bg-ink-10" />;
  return (
    <p className="fin-mb-1-5 fin-mt-5 fin-px-3 fin-text-9px fin-font-bold fin-uppercase fin-tracking-0-18em fin-text-muted">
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
    <div className="fin-flex fin-h-full fin-min-h-0 fin-flex-col">
      <div className={cn("fin-flex fin-items-center fin-gap-2-5 fin-px-2 fin-pb-5 fin-pt-1", collapsed && "fin-justify-center fin-px-0")}>
        <Link href="/" onClick={onNavigate} className="fin-flex fin-min-w-0 fin-items-center fin-gap-2-5">
          <Logo tone="dark" />
          {!collapsed ? (
            <span className="fin-min-w-0">
              <span className="fin-block fin-text-8px fin-font-bold fin-uppercase fin-tracking-0-24em fin-text-muted">
                Finance workspace
              </span>
              <span className="fin-block fin-font-display fin-text-21px fin-font-semibold fin-leading-tight fin-tracking-0-03em fin-text-ink">
                Finora
              </span>
            </span>
          ) : null}
        </Link>
      </div>

      <nav
        className="fin-min-h-0 fin-flex-1 fin-overflow-y-auto fin-overflow-x-hidden fin-px-1 fin-pb-2 fin-no-scrollbar"
        aria-label="Main navigation"
      >
        <div className="fin-space-y-0-5">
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
        <div className="fin-space-y-0-5">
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
        <div className="fin-space-y-0-5">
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

      <div className={cn("fin-mt-2 fin-border-t fin-border-ink-0-07 fin-px-1 fin-pt-3", collapsed && "fin-px-1")}>
        {!collapsed ? (
          <div className="fin-mb-2 fin-flex fin-items-center fin-gap-2 fin-rounded-xl fin-bg-ink-0-035 fin-p-2">
            <Avatar name={profile.name} color={profile.avatarColor} size="sm" />
            <Link href="/profile" onClick={onNavigate} className="fin-min-w-0 fin-flex-1">
              <p className="fin-truncate fin-text-11px fin-font-bold fin-text-ink">{profile.name}</p>
              <p className="fin-truncate fin-text-9px fin-text-muted">{profile.email}</p>
            </Link>
            <Link
              href="/login"
              onClick={onNavigate}
              aria-label="Sign out"
              className="fin-rounded-full fin-p-1-5 fin-text-muted fin-transition fin-hover-bg-ink-0-06 fin-hover-text-ink"
            >
              <LogOut className="fin-h-3-5 fin-w-3-5" />
            </Link>
          </div>
        ) : null}
        <div className={cn("fin-flex fin-items-center fin-gap-1", collapsed ? "fin-flex-col" : "fin-justify-between")}>
          <button
            type="button"
            onClick={() => setPreferences({ theme: isDark ? "light" : "dark" })}
            title={isDark ? "Switch to light theme" : "Switch to dark theme"}
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            className="fin-flex fin-h-8 fin-w-8 fin-items-center fin-justify-center fin-rounded-full fin-text-muted fin-transition fin-hover-bg-ink-0-06 fin-hover-text-ink"
          >
            {isDark ? <Sun className="fin-h-4 fin-w-4" /> : <Moon className="fin-h-4 fin-w-4" />}
          </button>
          {mobile ? (
            <span className="fin-text-8px fin-font-medium fin-text-muted">Demo data · local only</span>
          ) : (
            <button
              type="button"
              onClick={() => setPreferences({ sidebarCollapsed: !collapsed })}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="fin-flex fin-h-8 fin-w-8 fin-items-center fin-justify-center fin-rounded-full fin-text-muted fin-transition fin-hover-bg-ink-0-06 fin-hover-text-ink"
            >
              {collapsed ? <PanelLeftOpen className="fin-h-4 fin-w-4" /> : <PanelLeftClose className="fin-h-4 fin-w-4" />}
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
        "fin-no-print fin-sticky fin-top-0 fin-hidden fin-h-dvh fin-shrink-0 fin-border-r fin-border-ink-0-08 fin-bg-surface fin-px-2-5 fin-py-4 fin-transition-width fin-duration-300 fin-ease-out fin-lg-flex fin-lg-flex-col",
        collapsed ? "fin-w-78px" : "fin-w-252px",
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
        <div className="fin-fixed fin-inset-0 fin-z-90 fin-lg-hidden">
          <motion.div
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fin-absolute fin-inset-0 fin-bg-ink-35 fin-backdrop-blur-3px"
          />
          <motion.aside
            ref={trapRef}
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="fin-absolute fin-inset-y-0 fin-left-0 fin-flex fin-w-290px fin-flex-col fin-overflow-hidden fin-rounded-r-card fin-border-r fin-border-ink-10 fin-bg-surface fin-p-2 fin-text-ink fin-shadow-float"
            aria-label="Mobile navigation"
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close navigation"
              className="fin-absolute fin-right-3 fin-top-3 fin-z-10 fin-rounded-full fin-p-2 fin-text-muted fin-transition fin-hover-bg-ink-0-06 fin-hover-text-ink"
            >
              <X className="fin-h-4 fin-w-4" />
            </button>
            <SidebarInner collapsed={false} mobile onNavigate={() => setOpen(false)} />
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
