"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Bell,
  CheckCheck,
  ChevronRight,
  CircleHelp,
  Download,
  Github,
  Landmark,
  Link2,
  LogOut,
  PieChart,
  Receipt,
  Settings,
  ShieldCheck,
  Sparkles,
  Target,
  User,
} from "lucide-react";
import { Sheet } from "@/components/ui/sheet";
import { Avatar } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { useFinanceStore } from "@/store/finance-store";
import { toast } from "@/store/ui-store";
import { useIsDark } from "@/hooks/use-is-dark";
import { relativeTime } from "@/lib/format";
import { AUTHOR, REPO_URL } from "@/lib/site";
import { cn } from "@/lib/utils";
import type { NotificationType } from "@/lib/types";

const NOTIFICATION_ICONS: Record<NotificationType, React.ElementType> = {
  bill: Receipt,
  budget: PieChart,
  goal: Target,
  account: Landmark,
  security: ShieldCheck,
  insight: Sparkles,
  system: Bell,
};

export function NotificationsSheet({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const notifications = useFinanceStore((state) => state.notifications);
  const markAllRead = useFinanceStore((state) => state.markAllNotificationsRead);
  const markRead = useFinanceStore((state) => state.markNotificationRead);
  const unread = notifications.filter((notification) => !notification.read).length;

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Notifications"
      subtitle={`${unread} unread · ${notifications.length} total`}
      footer={
        <>
          <Link href="/notifications" onClick={onClose} className="app-footer__link">
            Open notification center <ArrowUpRight size={11} />
          </Link>
          <Link href="/settings/notifications" onClick={onClose} className="app-footer__link">
            <Settings size={11} /> Settings
          </Link>
        </>
      }
    >
      <div className="notification-sheet__toolbar">
        <span className="notification-sheet__count">
          {unread > 0 ? `${unread} needing attention` : "You're all caught up"}
        </span>
        <button
          type="button"
          className="sheet-action"
          onClick={() => {
            markAllRead();
            toast.success("All notifications marked as read");
          }}
          disabled={unread === 0}
        >
          <CheckCheck size={11} /> Mark all read
        </button>
      </div>

      {notifications.length === 0 ? (
        <div className="search-empty">
          <span className="search-empty__icon">
            <Bell size={20} />
          </span>
          <p className="search-empty__title">No notifications yet</p>
          <p className="search-empty__text">
            Bills, budgets, goals and security updates will appear here.
          </p>
        </div>
      ) : (
        <div className="notification-sheet__list">
          {notifications.map((notification) => {
            const Icon = NOTIFICATION_ICONS[notification.type] ?? Bell;
            return (
              <Link
                key={notification.id}
                href={notification.href ?? "/notifications"}
                onClick={() => {
                  markRead(notification.id);
                  onClose();
                }}
                className={cn("notification-item", !notification.read && "is-unread")}
              >
                <span className="notification-item__icon">
                  <Icon size={14} />
                </span>
                <span className="notification-item__content">
                  <span className="notification-item__title">
                    {notification.title}
                    {!notification.read ? <span className="notification-item__dot" /> : null}
                  </span>
                  <span className="notification-item__message">{notification.message}</span>
                  <span className="notification-item__time">
                    {relativeTime(notification.createdAt)}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </Sheet>
  );
}

const PROFILE_LINKS = [
  { href: "/profile", icon: User, title: "Profile", description: "Your identity and personal details" },
  { href: "/preferences", icon: Settings, title: "Preferences", description: "Theme, currency, dates and privacy" },
  { href: "/settings/security", icon: ShieldCheck, title: "Security", description: "Password, 2FA and active sessions" },
  { href: "/settings/connected-accounts", icon: Link2, title: "Connected accounts", description: "Manage your demo bank links" },
  { href: "/settings/notifications", icon: Bell, title: "Notification settings", description: "Choose what reaches you" },
  { href: "/help", icon: CircleHelp, title: "Help & support", description: "Guides and a support form" },
];

export function ProfileSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const profile = useFinanceStore((state) => state.profile);
  const setPreferences = useFinanceStore((state) => state.setPreferences);
  const isDark = useIsDark();

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Your account"
      subtitle="Everything tied to this workspace"
      footer={
        <>
          <a href={AUTHOR.url} target="_blank" rel="noreferrer" className="app-footer__link">
            Built by {AUTHOR.name}
          </a>
          <a href={REPO_URL} target="_blank" rel="noreferrer" className="app-footer__link">
            <Github size={11} /> Source
          </a>
        </>
      }
    >
      <div className="profile-sheet__hero">
        <div className="profile-sheet__identity">
          <Avatar name={profile.name} color={profile.avatarColor} size="lg" />
          <div className="min-w-0">
            <p className="profile-sheet__name">{profile.name}</p>
            <p className="profile-sheet__email">{profile.email}</p>
            <div className="profile-sheet__badges">
              <span className="profile-sheet__badge">{profile.role}</span>
              <span className="profile-sheet__badge">Local-first</span>
            </div>
          </div>
        </div>
      </div>

      <div className="profile-sheet__nav">
        <div className="profile-sheet__theme">
          <div>
            <p className="profile-sheet__theme-text">Appearance</p>
            <p className="profile-sheet__theme-hint">
              {isDark ? "Dark botanical theme" : "Sage paper theme"}
            </p>
          </div>
          <Switch
            checked={isDark}
            onCheckedChange={(checked) => setPreferences({ theme: checked ? "dark" : "light" })}
            label="Toggle dark mode"
            hideLabel
          />
        </div>

        <div className="profile-sheet__divider" />
        <p className="profile-sheet__section-label">Workspace</p>

        {PROFILE_LINKS.map((item) => (
          <Link key={item.href} href={item.href} onClick={onClose} className="profile-sheet__link">
            <span className="profile-sheet__link-icon">
              <item.icon size={14} />
            </span>
            <span className="profile-sheet__link-text">
              <span className="profile-sheet__link-title">{item.title}</span>
              <span className="profile-sheet__link-description">{item.description}</span>
            </span>
            <ChevronRight size={13} className="profile-sheet__link-arrow" />
          </Link>
        ))}

        <div className="profile-sheet__divider" />
        <p className="profile-sheet__section-label">Finora</p>
        <a href={REPO_URL} target="_blank" rel="noreferrer" className="profile-sheet__link">
          <span className="profile-sheet__link-icon">
            <Download size={14} />
          </span>
          <span className="profile-sheet__link-text">
            <span className="profile-sheet__link-title">Download this project</span>
            <span className="profile-sheet__link-description">Clone or fork it on GitHub</span>
          </span>
          <ArrowUpRight size={13} className="profile-sheet__link-arrow" />
        </a>

        <div className="profile-sheet__divider" />
        <button
          type="button"
          className="profile-sheet__signout"
          onClick={() => {
            onClose();
            toast.info("Signed out", "This is a demo workspace. Your local data is untouched.");
            router.push("/login");
          }}
        >
          <LogOut size={14} /> Sign out of this demo
        </button>
      </div>
    </Sheet>
  );
}
