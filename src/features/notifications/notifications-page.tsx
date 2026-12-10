"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Bell,
  Check,
  CheckCheck,
  Inbox,
  Landmark,
  MoreHorizontal,
  PieChart,
  Receipt,
  Settings,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, SectionCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs } from "@/components/ui/tabs";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import {
  Dropdown,
  DropdownItem,
  DropdownSeparator,
} from "@/components/ui/dropdown";
import { useFinanceStore } from "@/store/finance-store";
import { toast } from "@/store/ui-store";
import { relativeTime } from "@/lib/format";
import type { AppNotification, NotificationType } from "@/lib/types";
import { cn } from "@/lib/utils";

const TYPE_META: Record<
  NotificationType,
  { icon: React.ElementType; color: string; label: string }
> = {
  bill: { icon: Receipt, color: "#F6E3D3", label: "Bill" },
  budget: { icon: PieChart, color: "#DDE8D5", label: "Budget" },
  goal: { icon: Target, color: "#E8EEC8", label: "Goal" },
  account: { icon: Landmark, color: "#F3EBCF", label: "Account" },
  security: { icon: ShieldCheck, color: "#F0DCD6", label: "Security" },
  insight: { icon: Sparkles, color: "#E6DFF0", label: "Insight" },
  system: { icon: Bell, color: "#E9EAE2", label: "System" },
};

export function NotificationsPage() {
  const router = useRouter();
  const notifications = useFinanceStore((state) => state.notifications);
  const markRead = useFinanceStore((state) => state.markNotificationRead);
  const markAllRead = useFinanceStore((state) => state.markAllNotificationsRead);
  const remove = useFinanceStore((state) => state.deleteNotification);
  const [tab, setTab] = useState("all");

  const unread = notifications.filter((notification) => !notification.read);

  const filtered = notifications.filter((notification) => {
    if (tab === "unread") return !notification.read;
    if (tab === "bills") return notification.type === "bill";
    if (tab === "goals") return notification.type === "goal";
    if (tab === "security") return notification.type === "security";
    return true;
  });

  const open = (notification: AppNotification) => {
    markRead(notification.id);
    router.push(notification.href ?? "/notifications");
  };

  return (
    <div>
      <PageHeader
        title="Notifications"
        description="Bills, budgets, goals and security updates from your workspace."
        breadcrumbs={[{ label: "Notifications" }]}
        actions={
          <>
            <Button
              variant="soft"
              size="md"
              onClick={() => {
                markAllRead();
                toast.success("All notifications marked as read");
              }}
              disabled={unread.length === 0}
              className="btn-tight"
            >
              <CheckCheck className="icon-md" /> Mark all read
            </Button>
            <Button
              variant="outline"
              size="md"
              onClick={() => router.push("/settings/notifications")}
              className="btn-tight"
            >
              <Settings className="icon-md" /> Settings
            </Button>
          </>
        }
      />

      <div className="stat-grid">
        <Card className="summary-card">
          <span className="summary-icon summary-icon-accent">
            <Bell className="icon-md" />
          </span>
          <div>
            <p className="summary-label">Unread</p>
            <p className="summary-value">{unread.length}</p>
          </div>
        </Card>
        <Card className="summary-card">
          <span className="summary-icon summary-icon-sand">
            <Receipt className="icon-md" />
          </span>
          <div>
            <p className="summary-label">Bills & subscriptions</p>
            <p className="summary-value">
              {notifications.filter((notification) => notification.type === "bill").length}
            </p>
          </div>
        </Card>
        <Card className="summary-card">
          <span className="summary-icon summary-icon-negative">
            <ShieldCheck className="icon-md" />
          </span>
          <div>
            <p className="summary-label">Security alerts</p>
            <p className="summary-value">
              {notifications.filter((notification) => notification.type === "security").length}
            </p>
          </div>
        </Card>
        <Card className="summary-card">
          <span className="summary-icon summary-icon-muted">
            <Inbox className="icon-md" />
          </span>
          <div>
            <p className="summary-label">All notifications</p>
            <p className="summary-value">{notifications.length}</p>
          </div>
        </Card>
      </div>

      <div className="filter-bar filter-bar-tight">
        <Tabs
          items={[
            { value: "all", label: "All", count: notifications.length },
            { value: "unread", label: "Unread", count: unread.length },
            { value: "bills", label: "Bills" },
            { value: "goals", label: "Goals" },
            { value: "security", label: "Security" },
          ]}
          value={tab}
          onValueChange={setTab}
          size="sm"
        />
        <p className="filter-count">{filtered.length} shown</p>
      </div>

      <Card className="notifications-card">
        {filtered.length === 0 ? (
          <div className="notifications-empty">
            <EmptyState
              icon={Bell}
              title={tab === "unread" ? "You're all caught up" : "No notifications here"}
              description="New bills, goals and security updates will land here."
              compact
            />
          </div>
        ) : (
          <div className="divided-list">
            {filtered.map((notification) => {
              const meta = TYPE_META[notification.type];
              const Icon = meta.icon;
              return (
                <div
                  key={notification.id}
                  className={cn(
                    "group notification-row",
                    !notification.read && "is-unread",
                  )}
                >
                  <span
                    className="notification-row-icon"
                    style={{ backgroundColor: meta.color }}
                  >
                    <Icon className="icon-sm" />
                  </span>
                  <button
                    type="button"
                    onClick={() => open(notification)}
                    className="notification-row-main"
                  >
                    <span className="notification-row-title-line">
                      <span className="notification-row-title">
                        {notification.title}
                      </span>
                      {!notification.read ? (
                        <span className="notification-row-dot" />
                      ) : null}
                    </span>
                    <span className="notification-row-message">
                      {notification.message}
                    </span>
                    <span className="notification-row-meta">
                      {relativeTime(notification.createdAt)}
                      <span className="notification-row-meta-dot" />
                      {meta.label}
                    </span>
                  </button>
                  <Badge variant={notification.read ? "neutral" : "accent"} className="notification-row-badge">
                    {notification.read ? "read" : "new"}
                  </Badge>
                  <Dropdown
                    label={`Actions for ${notification.title}`}
                    trigger={<MoreHorizontal className="icon-sm" />}
                    triggerClassName="widget-menu-trigger widget-menu-trigger-sm"
                    contentClassName="dropdown-panel-narrow"
                  >
                    <DropdownItem icon={ArrowUpRight} onSelect={() => open(notification)}>
                      Open
                    </DropdownItem>
                    <DropdownItem
                      icon={Check}
                      disabled={notification.read}
                      onSelect={() => markRead(notification.id)}
                    >
                      Mark as read
                    </DropdownItem>
                    <DropdownSeparator />
                    <DropdownItem
                      icon={Trash2}
                      destructive
                      onSelect={() => {
                        remove(notification.id);
                        toast.success("Notification removed");
                      }}
                    >
                      Delete
                    </DropdownItem>
                  </Dropdown>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <SectionCard className="section-card-spaced" title="Stay in control" subtitle="Choose what reaches you and how">
        <div className="stay-row">
          <p className="stay-text">
            Notification preferences are stored locally with your workspace. You can fine-tune
            bill reminders, budget alerts and security updates at any time.
          </p>
          <Button size="sm" onClick={() => router.push("/settings/notifications")} className="btn-tight">
            <Settings className="icon-sm" /> Open notification settings
          </Button>
        </div>
      </SectionCard>
    </div>
  );
}
