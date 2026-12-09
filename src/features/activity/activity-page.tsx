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
          <Button variant="soft" size="md" onClick={exportActivity} className="gap-1.5">
            <Download className="h-4 w-4" /> Export CSV
          </Button>
        }
      />

      <div className="grid gap-4 xl:grid-cols-12">
        <div className="space-y-3 xl:col-span-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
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
            <div className="relative w-full sm:w-52">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search activity…"
                className="h-8 rounded-full pl-8 text-[10px]"
                aria-label="Search activity"
              />
            </div>
          </div>

          <Card className="overflow-hidden p-0">
            {filtered.length === 0 ? (
              <div className="p-4">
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
                  <div className="sticky top-0 z-[1] border-b border-ink/[0.05] bg-surface-2/95 px-4 py-2 backdrop-blur">
                    <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted">{day}</p>
                  </div>
                  <div className="divide-y divide-ink/[0.05]">
                    {entries.map((entry) => {
                      const meta = ACTION_META[entry.action];
                      const Icon = meta.icon;
                      return (
                        <div key={entry.id} className="flex items-start gap-3 px-4 py-3">
                          <span
                            className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[#14201A]"
                            style={{ backgroundColor: meta.color }}
                          >
                            <Icon className="h-3.5 w-3.5" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-[11px] font-semibold leading-5 text-ink">{entry.detail}</p>
                            <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[8px] font-medium text-muted">
                              <span className="rounded-full bg-ink/[0.05] px-1.5 py-0.5 font-bold uppercase tracking-[0.06em]">
                                {entry.entity}
                              </span>
                              <span>{meta.label}</span>
                              <span className="h-0.5 w-0.5 rounded-full bg-current" />
                              <span>{relativeTime(entry.createdAt)}</span>
                            </p>
                          </div>
                          <span className="shrink-0 text-[8px] font-medium text-muted">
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

        <div className="space-y-4 xl:col-span-4">
          <SectionCard title="Workspace activity" subtitle="A quick summary">
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: "Created", value: counts.created, color: "#8FB94E" },
                { label: "Updated", value: counts.updated, color: "#D9C56A" },
                { label: "Deleted", value: counts.deleted, color: "#D98E7A" },
                { label: "Other actions", value: counts.other, color: "#5F8A76" },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl bg-ink/[0.03] p-3">
                  <span className="flex items-center gap-1.5 text-[9px] font-semibold text-muted">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: item.color }} />
                    {item.label}
                  </span>
                  <p className="mt-1 text-xl font-extrabold text-ink">{item.value}</p>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[9px] leading-4 text-muted">
              Activity is stored locally in your browser with your finance data.
            </p>
          </SectionCard>

          <SectionCard title="Your data" subtitle="Private by default">
            <div className="rounded-2xl bg-ink/[0.03] p-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-positive" />
                <p className="text-[10px] font-bold text-ink">Local workspace</p>
              </div>
              <p className="mt-1 text-[9px] leading-4 text-muted">
                Accounts, transactions and settings live in your browser's local storage. No bank
                connection or remote server is involved in this demo.
              </p>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Link
                href="/preferences"
                className="flex items-center gap-1 rounded-full bg-ink/[0.04] px-2.5 py-1.5 text-[9px] font-bold text-muted transition hover:text-ink"
              >
                Preferences <ArrowUpRight className="h-3 w-3" />
              </Link>
              <Link
                href="/help"
                className="flex items-center gap-1 rounded-full bg-ink/[0.04] px-2.5 py-1.5 text-[9px] font-bold text-muted transition hover:text-ink"
              >
                Help center <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
