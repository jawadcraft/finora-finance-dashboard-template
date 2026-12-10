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
              className="fin-gap-1-5"
            >
              <CheckCheck className="fin-h-4 fin-w-4" /> Mark all read
            </Button>
            <Button
              variant="outline"
              size="md"
              onClick={() => router.push("/settings/notifications")}
              className="fin-gap-1-5"
            >
              <Settings className="fin-h-4 fin-w-4" /> Settings
            </Button>
          </>
        }
      />

      <div className="fin-mb-4 fin-grid fin-grid-cols-1 fin-gap-3 fin-sm-grid-cols-2 fin-xl-grid-cols-4">
        <Card className="fin-flex fin-items-center fin-gap-3 fin-p-4">
          <span className="fin-flex fin-h-9 fin-w-9 fin-items-center fin-justify-center fin-rounded-xl fin-bg-accent-25 fin-text-accent-strong fin-dark-text-accent">
            <Bell className="fin-h-4 fin-w-4" />
          </span>
          <div>
            <p className="fin-text-9px fin-font-medium fin-text-muted">Unread</p>
            <p className="fin-text-lg fin-font-extrabold fin-leading-none fin-text-ink">{unread.length}</p>
          </div>
        </Card>
        <Card className="fin-flex fin-items-center fin-gap-3 fin-p-4">
          <span className="fin-flex fin-h-9 fin-w-9 fin-items-center fin-justify-center fin-rounded-xl fin-bg-sand-50 fin-text-7a5e1e fin-dark-text-sand">
            <Receipt className="fin-h-4 fin-w-4" />
          </span>
          <div>
            <p className="fin-text-9px fin-font-medium fin-text-muted">Bills & subscriptions</p>
            <p className="fin-text-lg fin-font-extrabold fin-leading-none fin-text-ink">
              {notifications.filter((notification) => notification.type === "bill").length}
            </p>
          </div>
        </Card>
        <Card className="fin-flex fin-items-center fin-gap-3 fin-p-4">
          <span className="fin-flex fin-h-9 fin-w-9 fin-items-center fin-justify-center fin-rounded-xl fin-bg-negative-10 fin-text-negative">
            <ShieldCheck className="fin-h-4 fin-w-4" />
          </span>
          <div>
            <p className="fin-text-9px fin-font-medium fin-text-muted">Security alerts</p>
            <p className="fin-text-lg fin-font-extrabold fin-leading-none fin-text-ink">
              {notifications.filter((notification) => notification.type === "security").length}
            </p>
          </div>
        </Card>
        <Card className="fin-flex fin-items-center fin-gap-3 fin-p-4">
          <span className="fin-flex fin-h-9 fin-w-9 fin-items-center fin-justify-center fin-rounded-xl fin-bg-ink-0-05 fin-text-muted">
            <Inbox className="fin-h-4 fin-w-4" />
          </span>
          <div>
            <p className="fin-text-9px fin-font-medium fin-text-muted">All notifications</p>
            <p className="fin-text-lg fin-font-extrabold fin-leading-none fin-text-ink">{notifications.length}</p>
          </div>
        </Card>
      </div>

      <div className="fin-mb-3 fin-flex fin-flex-wrap fin-items-center fin-justify-between fin-gap-2">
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
        <p className="fin-text-10px fin-font-medium fin-text-muted">{filtered.length} shown</p>
      </div>

      <Card className="fin-overflow-hidden">
        {filtered.length === 0 ? (
          <div className="fin-p-4">
            <EmptyState
              icon={Bell}
              title={tab === "unread" ? "You're all caught up" : "No notifications here"}
              description="New bills, goals and security updates will land here."
              compact
            />
          </div>
        ) : (
          <div className="fin-divide-y fin-divide-ink-0-05">
            {filtered.map((notification) => {
              const meta = TYPE_META[notification.type];
              const Icon = meta.icon;
              return (
                <div
                  key={notification.id}
                  className={cn(
                    "fin-group fin-flex fin-items-start fin-gap-3 fin-p-3-5 fin-transition fin-hover-bg-ink-0-025 fin-sm-p-4",
                    !notification.read && "fin-bg-accent-0-04",
                  )}
                >
                  <span
                    className="fin-mt-0-5 fin-flex fin-h-9 fin-w-9 fin-shrink-0 fin-items-center fin-justify-center fin-rounded-xl fin-text-14201a"
                    style={{ backgroundColor: meta.color }}
                  >
                    <Icon className="fin-h-3-5 fin-w-3-5" />
                  </span>
                  <button
                    type="button"
                    onClick={() => open(notification)}
                    className="fin-min-w-0 fin-flex-1 fin-text-left"
                  >
                    <span className="fin-flex fin-items-center fin-gap-2">
                      <span className="fin-truncate fin-text-11px fin-font-bold fin-text-ink">
                        {notification.title}
                      </span>
                      {!notification.read ? (
                        <span className="fin-h-1-5 fin-w-1-5 fin-shrink-0 fin-rounded-full fin-bg-accent-strong" />
                      ) : null}
                    </span>
                    <span className="fin-mt-0-5 fin-block fin-text-10px fin-leading-5 fin-text-muted">
                      {notification.message}
                    </span>
                    <span className="fin-mt-1 fin-flex fin-items-center fin-gap-2 fin-text-8px fin-font-medium fin-text-muted">
                      {relativeTime(notification.createdAt)}
                      <span className="fin-h-0-5 fin-w-0-5 fin-rounded-full fin-bg-current" />
                      {meta.label}
                    </span>
                  </button>
                  <Badge variant={notification.read ? "neutral" : "accent"} className="fin-mt-1 fin-hidden fin-sm-inline-flex">
                    {notification.read ? "read" : "new"}
                  </Badge>
                  <Dropdown
                    label={`Actions for ${notification.title}`}
                    trigger={<MoreHorizontal className="fin-h-3-5 fin-w-3-5" />}
                    triggerClassName="fin-h-7 fin-w-7 fin-text-muted fin-hover-bg-ink-5 fin-hover-text-ink"
                    contentClassName="fin-w-44"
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

      <SectionCard className="fin-mt-4" title="Stay in control" subtitle="Choose what reaches you and how">
        <div className="fin-flex fin-flex-wrap fin-items-center fin-justify-between fin-gap-3">
          <p className="fin-max-w-lg fin-text-10px fin-leading-5 fin-text-muted">
            Notification preferences are stored locally with your workspace. You can fine-tune
            bill reminders, budget alerts and security updates at any time.
          </p>
          <Button size="sm" onClick={() => router.push("/settings/notifications")} className="fin-gap-1-5">
            <Settings className="fin-h-3-5 fin-w-3-5" /> Open notification settings
          </Button>
        </div>
      </SectionCard>
    </div>
  );
}
