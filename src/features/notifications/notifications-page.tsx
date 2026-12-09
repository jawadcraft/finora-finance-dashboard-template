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
              className="gap-1.5"
            >
              <CheckCheck className="h-4 w-4" /> Mark all read
            </Button>
            <Button
              variant="outline"
              size="md"
              onClick={() => router.push("/settings/notifications")}
              className="gap-1.5"
            >
              <Settings className="h-4 w-4" /> Settings
            </Button>
          </>
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent/25 text-accent-strong dark:text-accent">
            <Bell className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[9px] font-medium text-muted">Unread</p>
            <p className="text-lg font-extrabold leading-none text-ink">{unread.length}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sand/50 text-[#7A5E1E] dark:text-sand">
            <Receipt className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[9px] font-medium text-muted">Bills & subscriptions</p>
            <p className="text-lg font-extrabold leading-none text-ink">
              {notifications.filter((notification) => notification.type === "bill").length}
            </p>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-negative/10 text-negative">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[9px] font-medium text-muted">Security alerts</p>
            <p className="text-lg font-extrabold leading-none text-ink">
              {notifications.filter((notification) => notification.type === "security").length}
            </p>
          </div>
        </Card>
        <Card className="flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink/[0.05] text-muted">
            <Inbox className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[9px] font-medium text-muted">All notifications</p>
            <p className="text-lg font-extrabold leading-none text-ink">{notifications.length}</p>
          </div>
        </Card>
      </div>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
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
        <p className="text-[10px] font-medium text-muted">{filtered.length} shown</p>
      </div>

      <Card className="overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon={Bell}
              title={tab === "unread" ? "You're all caught up" : "No notifications here"}
              description="New bills, goals and security updates will land here."
              compact
            />
          </div>
        ) : (
          <div className="divide-y divide-ink/[0.05]">
            {filtered.map((notification) => {
              const meta = TYPE_META[notification.type];
              const Icon = meta.icon;
              return (
                <div
                  key={notification.id}
                  className={cn(
                    "group flex items-start gap-3 p-3.5 transition hover:bg-ink/[0.025] sm:p-4",
                    !notification.read && "bg-accent/[0.04]",
                  )}
                >
                  <span
                    className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#14201A]"
                    style={{ backgroundColor: meta.color }}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <button
                    type="button"
                    onClick={() => open(notification)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <span className="flex items-center gap-2">
                      <span className="truncate text-[11px] font-bold text-ink">
                        {notification.title}
                      </span>
                      {!notification.read ? (
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent-strong" />
                      ) : null}
                    </span>
                    <span className="mt-0.5 block text-[10px] leading-5 text-muted">
                      {notification.message}
                    </span>
                    <span className="mt-1 flex items-center gap-2 text-[8px] font-medium text-muted">
                      {relativeTime(notification.createdAt)}
                      <span className="h-0.5 w-0.5 rounded-full bg-current" />
                      {meta.label}
                    </span>
                  </button>
                  <Badge variant={notification.read ? "neutral" : "accent"} className="mt-1 hidden sm:inline-flex">
                    {notification.read ? "read" : "new"}
                  </Badge>
                  <Dropdown
                    label={`Actions for ${notification.title}`}
                    trigger={<MoreHorizontal className="h-3.5 w-3.5" />}
                    triggerClassName="h-7 w-7 text-muted hover:bg-ink/5 hover:text-ink"
                    contentClassName="w-44"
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

      <SectionCard className="mt-4" title="Stay in control" subtitle="Choose what reaches you and how">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-lg text-[10px] leading-5 text-muted">
            Notification preferences are stored locally with your workspace. You can fine-tune
            bill reminders, budget alerts and security updates at any time.
          </p>
          <Button size="sm" onClick={() => router.push("/settings/notifications")} className="gap-1.5">
            <Settings className="h-3.5 w-3.5" /> Open notification settings
          </Button>
        </div>
      </SectionCard>
    </div>
  );
}
