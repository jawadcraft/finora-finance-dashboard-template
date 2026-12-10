"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { format, isToday, isYesterday, parseISO } from "date-fns";
import {
  ArrowUpRight,
  CheckCircle2,
  Download,
  History,
  LogIn,
  Pencil,
  PiggyBank,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, SectionCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { useFinanceStore } from "@/store/finance-store";
import { toast } from "@/store/ui-store";
import { relativeTime } from "@/lib/format";
import { downloadFile, groupBy } from "@/lib/utils";
import { toCsv } from "@/lib/csv";
import type { ActivityAction } from "@/lib/types";

const ACTION_META: Record<
  ActivityAction,
  { icon: React.ElementType; color: string; label: string }
> = {
  created: { icon: Plus, color: "#DDE8D5", label: "Created" },
  updated: { icon: Pencil, color: "#F3EBCF", label: "Updated" },
  deleted: { icon: Trash2, color: "#F0DCD6", label: "Deleted" },
  paid: { icon: CheckCircle2, color: "#E8EEC8", label: "Paid" },
  contributed: { icon: PiggyBank, color: "#EFDDE4", label: "Contributed" },
  imported: { icon: Upload, color: "#E6DFF0", label: "Imported" },
  exported: { icon: Download, color: "#D9E8E2", label: "Exported" },
  login: { icon: LogIn, color: "#DDE4EC", label: "Session" },
  settings: { icon: Settings, color: "#E9EAE2", label: "Settings" },
};

function dayLabel(value: string) {
  const date = parseISO(value);
  if (isToday(date)) return "Today";
  if (isYesterday(date)) return "Yesterday";
  return format(date, "MMMM d, yyyy");
}

export function ActivityPage() {
  const activity = useFinanceStore((state) => state.activity);
  const recordActivity = useFinanceStore((state) => state.recordActivity);
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(
    () =>
      activity.filter((entry) => {
        if (tab === "records") {
          if (!["created", "updated", "deleted", "imported"].includes(entry.action)) return false;
        }
        if (tab === "payments" && entry.action !== "paid") return false;
        if (tab === "goals" && entry.action !== "contributed") return false;
        if (tab === "account" && !["login", "settings", "exported"].includes(entry.action)) return false;
        if (query.trim()) {
          const q = query.trim().toLowerCase();
          return `${entry.detail} ${entry.entity} ${entry.action}`.toLowerCase().includes(q);
        }
        return true;
      }),
    [activity, tab, query],
  );

  const grouped = groupBy(filtered, (entry) => dayLabel(entry.createdAt));
  const counts = {
    created: activity.filter((entry) => entry.action === "created").length,
    updated: activity.filter((entry) => entry.action === "updated").length,
    deleted: activity.filter((entry) => entry.action === "deleted").length,
    other: activity.filter((entry) => !["created", "updated", "deleted"].includes(entry.action)).length,
  };

  const exportActivity = () => {
    const rows: unknown[][] = [
      ["Date", "Action", "Entity", "Detail"],
      ...filtered.map((entry) => [entry.createdAt, entry.action, entry.entity, entry.detail]),
    ];
    downloadFile(`finora-activity-${format(new Date(), "yyyy-MM-dd")}.csv`, toCsv(rows), "text/csv");
    recordActivity("exported", "Activity", `Exported ${filtered.length} activity entries`);
    toast.success("Activity exported", "A CSV of the filtered history was downloaded.");
  };

  return (
    <div>
      <PageHeader
        title="Activity history"
        description="Every change, payment and contribution recorded in this workspace."
        breadcrumbs={[{ label: "Activity" }]}
        actions={
          <Button variant="soft" size="md" onClick={exportActivity} className="fin-gap-1-5">
            <Download className="fin-h-4 fin-w-4" /> Export CSV
          </Button>
        }
      />

      <div className="fin-grid fin-gap-4 fin-xl-grid-cols-12">
        <div className="fin-space-y-3 fin-xl-col-span-8">
          <div className="fin-flex fin-flex-col fin-gap-2 fin-sm-flex-row fin-sm-items-center fin-sm-justify-between">
            <Tabs
              items={[
                { value: "all", label: "All", count: activity.length },
                { value: "records", label: "Records" },
                { value: "payments", label: "Payments" },
                { value: "goals", label: "Goals" },
                { value: "account", label: "Account" },
              ]}
              value={tab}
              onValueChange={setTab}
              size="sm"
            />
            <div className="fin-relative fin-w-full fin-sm-w-52">
              <Search className="fin-pointer-events-none fin-absolute fin-left-3 fin-top-1-2 fin-h-3-5 fin-w-3-5 fin-neg-translate-y-1-2 fin-text-muted" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search activity…"
                className="fin-h-8 fin-rounded-full fin-pl-8 fin-text-10px"
                aria-label="Search activity"
              />
            </div>
          </div>

          <Card className="fin-overflow-hidden fin-p-0">
            {filtered.length === 0 ? (
              <div className="fin-p-4">
                <EmptyState
                  icon={History}
                  title="No activity matches"
                  description="Try another filter or clear your search."
                  action={
                    <Button variant="soft" size="sm" onClick={() => { setTab("all"); setQuery(""); }}>
                      Clear filters
                    </Button>
                  }
                  compact
                />
              </div>
            ) : (
              Object.entries(grouped).map(([day, entries]) => (
                <div key={day}>
                  <div className="fin-sticky fin-top-0 fin-z-1 fin-border-b fin-border-ink-0-05 fin-bg-surface-2-95 fin-px-4 fin-py-2 fin-backdrop-blur">
                    <p className="fin-text-9px fin-font-bold fin-uppercase fin-tracking-0-12em fin-text-muted">{day}</p>
                  </div>
                  <div className="fin-divide-y fin-divide-ink-0-05">
                    {entries.map((entry) => {
                      const meta = ACTION_META[entry.action];
                      const Icon = meta.icon;
                      return (
                        <div key={entry.id} className="fin-flex fin-items-start fin-gap-3 fin-px-4 fin-py-3">
                          <span
                            className="fin-mt-0-5 fin-flex fin-h-8 fin-w-8 fin-shrink-0 fin-items-center fin-justify-center fin-rounded-xl fin-text-14201a"
                            style={{ backgroundColor: meta.color }}
                          >
                            <Icon className="fin-h-3-5 fin-w-3-5" />
                          </span>
                          <div className="fin-min-w-0 fin-flex-1">
                            <p className="fin-text-11px fin-font-semibold fin-leading-5 fin-text-ink">{entry.detail}</p>
                            <p className="fin-mt-0-5 fin-flex fin-flex-wrap fin-items-center fin-gap-1-5 fin-text-8px fin-font-medium fin-text-muted">
                              <span className="fin-rounded-full fin-bg-ink-0-05 fin-px-1-5 fin-py-0-5 fin-font-bold fin-uppercase fin-tracking-0-06em">
                                {entry.entity}
                              </span>
                              <span>{meta.label}</span>
                              <span className="fin-h-0-5 fin-w-0-5 fin-rounded-full fin-bg-current" />
                              <span>{relativeTime(entry.createdAt)}</span>
                            </p>
                          </div>
                          <span className="fin-shrink-0 fin-text-8px fin-font-medium fin-text-muted">
                            {format(parseISO(entry.createdAt), "h:mm a")}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </Card>
        </div>

        <div className="fin-space-y-4 fin-xl-col-span-4">
          <SectionCard title="Workspace activity" subtitle="A quick summary">
            <div className="fin-grid fin-grid-cols-2 fin-gap-2">
              {[
                { label: "Created", value: counts.created, color: "#8FB94E" },
                { label: "Updated", value: counts.updated, color: "#D9C56A" },
                { label: "Deleted", value: counts.deleted, color: "#D98E7A" },
                { label: "Other actions", value: counts.other, color: "#5F8A76" },
              ].map((item) => (
                <div key={item.label} className="fin-rounded-2xl fin-bg-ink-0-03 fin-p-3">
                  <span className="fin-flex fin-items-center fin-gap-1-5 fin-text-9px fin-font-semibold fin-text-muted">
                    <span className="fin-h-1-5 fin-w-1-5 fin-rounded-full" style={{ backgroundColor: item.color }} />
                    {item.label}
                  </span>
                  <p className="fin-mt-1 fin-text-xl fin-font-extrabold fin-text-ink">{item.value}</p>
                </div>
              ))}
            </div>
            <p className="fin-mt-3 fin-text-9px fin-leading-4 fin-text-muted">
              Activity is stored locally in your browser with your finance data.
            </p>
          </SectionCard>

          <SectionCard title="Your data" subtitle="Private by default">
            <div className="fin-rounded-2xl fin-bg-ink-0-03 fin-p-3">
              <div className="fin-flex fin-items-center fin-gap-2">
                <ShieldCheck className="fin-h-4 fin-w-4 fin-text-positive" />
                <p className="fin-text-10px fin-font-bold fin-text-ink">Local workspace</p>
              </div>
              <p className="fin-mt-1 fin-text-9px fin-leading-4 fin-text-muted">
                Accounts, transactions and settings live in your browser's local storage. No bank
                connection or remote server is involved in this demo.
              </p>
            </div>
            <div className="fin-mt-2 fin-flex fin-flex-wrap fin-gap-1-5">
              <Link
                href="/preferences"
                className="fin-flex fin-items-center fin-gap-1 fin-rounded-full fin-bg-ink-0-04 fin-px-2-5 fin-py-1-5 fin-text-9px fin-font-bold fin-text-muted fin-transition fin-hover-text-ink"
              >
                Preferences <ArrowUpRight className="fin-h-3 fin-w-3" />
              </Link>
              <Link
                href="/help"
                className="fin-flex fin-items-center fin-gap-1 fin-rounded-full fin-bg-ink-0-04 fin-px-2-5 fin-py-1-5 fin-text-9px fin-font-bold fin-text-muted fin-transition fin-hover-text-ink"
              >
                Help center <ArrowUpRight className="fin-h-3 fin-w-3" />
              </Link>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
