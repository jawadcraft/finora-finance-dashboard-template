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
        "app-nav-link",
        collapsed ? "app-nav-link-collapsed" : "app-nav-link-expanded",
        active && "is-active",
      )}
      aria-current={active ? "page" : undefined}
    >
      <Icon className="app-nav-icon" strokeWidth={active ? 2.3 : 1.9} />
      {!collapsed ? <span className="app-nav-label">{item.label}</span> : null}
      {active ? <span className="app-nav-active-dot" /> : null}
    </Link>
  );
}

function SectionLabel({ children, collapsed }: { children: React.ReactNode; collapsed: boolean }) {
  if (collapsed) return <div className="app-nav-section-collapsed" />;
  return <p className="app-nav-section">{children}</p>;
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
    <div className="sidebar-inner">
      <div className={cn("sidebar-brand-row", collapsed && "sidebar-brand-row-collapsed")}>
        <Link href="/" onClick={onNavigate} className="sidebar-brand">
          <Logo tone="dark" />
          {!collapsed ? (
            <span className="sidebar-brand-copy">
              <span className="sidebar-brand-eyebrow">Finance workspace</span>
              <span className="sidebar-brand-name">Finora</span>
            </span>
          ) : null}
        </Link>
      </div>

      <nav className="app-nav" aria-label="Main navigation">
        <div className="app-nav-group">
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
        <div className="app-nav-group">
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
        <div className="app-nav-group">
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

      <div className="app-sidebar-footer">
        {!collapsed ? (
          <div className="app-sidebar-profile">
            <Avatar name={profile.name} color={profile.avatarColor} size="sm" />
            <Link href="/profile" onClick={onNavigate} className="app-sidebar-profile-copy">
              <p className="app-sidebar-profile-name">{profile.name}</p>
              <p className="app-sidebar-profile-email">{profile.email}</p>
            </Link>
            <Link href="/login" onClick={onNavigate} aria-label="Sign out" className="app-sidebar-signout">
              <LogOut />
            </Link>
          </div>
        ) : null}
        <div
          className={cn(
            "app-sidebar-controls",
            collapsed ? "app-sidebar-controls-collapsed" : "app-sidebar-controls-expanded",
          )}
        >
          <button
            type="button"
            onClick={() => setPreferences({ theme: isDark ? "light" : "dark" })}
            title={isDark ? "Switch to light theme" : "Switch to dark theme"}
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            className="app-sidebar-control"
          >
            {isDark ? <Sun /> : <Moon />}
          </button>
          {mobile ? (
            <span className="app-sidebar-demo-note">Demo data · local only</span>
          ) : (
            <button
              type="button"
              onClick={() => setPreferences({ sidebarCollapsed: !collapsed })}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="app-sidebar-control"
            >
              {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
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
      className={cn("app-sidebar", collapsed ? "app-sidebar-collapsed" : "app-sidebar-expanded")}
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
        <div className="mobile-nav-layer">
          <motion.div
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="mobile-nav-backdrop"
          />
          <motion.aside
            ref={trapRef}
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="mobile-nav"
            aria-label="Mobile navigation"
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close navigation"
              className="mobile-nav-close"
            >
              <X />
            </button>
            <SidebarInner collapsed={false} mobile onNavigate={() => setOpen(false)} />
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
