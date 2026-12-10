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
          <Button variant="soft" size="md" onClick={exportActivity} className="btn-tight">
            <Download className="icon-md" /> Export CSV
          </Button>
        }
      />

      <div className="content-grid">
        <div className="activity-main">
          <div className="activity-filter-row">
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
            <div className="activity-search">
              <Search className="activity-search-icon" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search activity…"
                className="activity-search-input"
                aria-label="Search activity"
              />
            </div>
          </div>

          <Card className="activity-card">
            {filtered.length === 0 ? (
              <div className="activity-empty">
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
                  <div className="activity-day-header">
                    <p className="activity-day-label">{day}</p>
                  </div>
                  <div className="divided-list">
                    {entries.map((entry) => {
                      const meta = ACTION_META[entry.action];
                      const Icon = meta.icon;
                      return (
                        <div key={entry.id} className="activity-entry">
                          <span
                            className="activity-icon"
                            style={{ backgroundColor: meta.color }}
                          >
                            <Icon className="icon-sm" />
                          </span>
                          <div className="activity-copy">
                            <p className="activity-detail">{entry.detail}</p>
                            <p className="activity-meta">
                              <span className="activity-entity">
                                {entry.entity}
                              </span>
                              <span>{meta.label}</span>
                              <span className="activity-meta-dot" />
                              <span>{relativeTime(entry.createdAt)}</span>
                            </p>
                          </div>
                          <span className="activity-time">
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

        <div className="activity-side">
          <SectionCard title="Workspace activity" subtitle="A quick summary">
            <div className="activity-counts">
              {[
                { label: "Created", value: counts.created, color: "#8FB94E" },
                { label: "Updated", value: counts.updated, color: "#D9C56A" },
                { label: "Deleted", value: counts.deleted, color: "#D98E7A" },
                { label: "Other actions", value: counts.other, color: "#5F8A76" },
              ].map((item) => (
                <div key={item.label} className="activity-count-card">
                  <span className="activity-count-label">
                    <span className="activity-count-dot" style={{ backgroundColor: item.color }} />
                    {item.label}
                  </span>
                  <p className="activity-count-value">{item.value}</p>
                </div>
              ))}
            </div>
            <p className="activity-note">
              Activity is stored locally in your browser with your finance data.
            </p>
          </SectionCard>

          <SectionCard title="Your data" subtitle="Private by default">
            <div className="sidebar-data-card">
              <div className="sidebar-data-head">
                <ShieldCheck className="icon-md icon-positive" />
                <p className="sidebar-data-title">Local workspace</p>
              </div>
              <p className="sidebar-data-text">
                Accounts, transactions and settings live in your browser's local storage. No bank
                connection or remote server is involved in this demo.
              </p>
            </div>
            <div className="sidebar-links">
              <Link
                href="/preferences"
                className="sidebar-pill-link"
              >
                Preferences <ArrowUpRight className="icon-xs" />
              </Link>
              <Link
                href="/help"
                className="sidebar-pill-link"
              >
                Help center <ArrowUpRight className="icon-xs" />
              </Link>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
