"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  Check,
  ChevronLeft,
  ChevronRight,
  GripVertical,
  LayoutGrid,
  Plus,
  RotateCcw,
  Settings2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/avatar";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Dropdown,
  DropdownItem,
  DropdownLabel,
} from "@/components/ui/dropdown";
import { useFinanceStore } from "@/store/finance-store";
import { DEFAULT_DASHBOARD_WIDGETS } from "@/lib/defaults";
import { cn } from "@/lib/utils";
import { BalanceWidget, BankCardWidget, GaugeWidget } from "./widgets-overview";
import {
  CashflowWidget,
  PerformanceWidget,
  SplitWidget,
  TransactionsWidget,
} from "./widgets-activity";
import {
  AccountsWidget,
  GoalsWidget,
  PremiumWidget,
  QuickWidget,
  SpendingWidget,
} from "./widgets-planning";

interface WidgetDef {
  id: string;
  title: string;
  span: string;
  component: React.ComponentType;
}

const WIDGETS: WidgetDef[] = [
  { id: "balance", title: "Balance statistics", span: "md:col-span-1 xl:col-span-6", component: BalanceWidget },
  { id: "card", title: "Bank card", span: "md:col-span-1 xl:col-span-6", component: BankCardWidget },
  { id: "gauge", title: "Analytics gauge", span: "md:col-span-1 xl:col-span-6", component: GaugeWidget },
  { id: "transactions", title: "Last transactions", span: "md:col-span-1 xl:col-span-6", component: TransactionsWidget },
  { id: "split", title: "Expenses & income", span: "md:col-span-1 xl:col-span-6", component: SplitWidget },
  { id: "cashflow", title: "Cash flow", span: "md:col-span-1 xl:col-span-6", component: CashflowWidget },
  { id: "premium", title: "Premium promo", span: "md:col-span-1 xl:col-span-6", component: PremiumWidget },
  { id: "goals", title: "Financial goals", span: "md:col-span-1 xl:col-span-6", component: GoalsWidget },
  { id: "spending", title: "Spending breakdown", span: "md:col-span-1 xl:col-span-6", component: SpendingWidget },
  { id: "accounts", title: "Accounts", span: "md:col-span-1 xl:col-span-6", component: AccountsWidget },
  { id: "quick", title: "Quick actions", span: "md:col-span-1 xl:col-span-6", component: QuickWidget },
  { id: "performance", title: "Monthly performance", span: "md:col-span-1 xl:col-span-6", component: PerformanceWidget },
];

const WIDGET_MAP = Object.fromEntries(WIDGETS.map((widget) => [widget.id, widget]));
const DEFAULT_WIDGETS = DEFAULT_DASHBOARD_WIDGETS;

const HOUSEHOLD = [
  { name: "Maya Ellison", color: "#D8F26B" },
  { name: "Jordan Reed", color: "#F0B67F" },
  { name: "Priya Shah", color: "#A8C8B4" },
  { name: "Sam Okafor", color: "#C9B8E8" },
  { name: "Noor Haddad", color: "#E8A08A" },
];

export function DashboardPage() {
  const router = useRouter();
  const profile = useFinanceStore((state) => state.profile);
  const preferences = useFinanceStore((state) => state.preferences);
  const setPreferences = useFinanceStore((state) => state.setPreferences);
  const [editMode, setEditMode] = useState(false);
  const [dragging, setDragging] = useState<string | null>(null);

  const order = preferences.dashboardWidgets.filter((id) => WIDGET_MAP[id]);
  const hidden = WIDGETS.filter((widget) => !order.includes(widget.id));
  const firstName = profile.name.split(" ")[0];

  const move = (id: string, direction: number) => {
    const next = [...order];
    const from = next.indexOf(id);
    const to = from + direction;
    if (from < 0 || to < 0 || to >= next.length) return;
    next.splice(from, 1);
    next.splice(to, 0, id);
    setPreferences({ dashboardWidgets: next });
  };

  const handleDrop = (event: React.DragEvent, targetId: string) => {
    event.preventDefault();
    const source = event.dataTransfer.getData("text/plain") || dragging;
    setDragging(null);
    if (!source || source === targetId) return;
    const next = [...order];
    const from = next.indexOf(source);
    const to = next.indexOf(targetId);
    if (from < 0 || to < 0) return;
    next.splice(from, 1);
    next.splice(to, 0, source);
    setPreferences({ dashboardWidgets: next });
  };

  return (
    <div>
      <section className="mb-7 flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div className="min-w-0">
          <p className="eyebrow mb-2">Your money, in focus</p>
          <h1 className="font-display text-[36px] font-semibold leading-[1.03] tracking-[-0.03em] text-ink sm:text-[46px]">
            Hello,{" "}
            <span className="text-accent-strong dark:text-accent">{firstName}</span>
          </h1>
          <p className="mt-2 text-xs font-medium text-muted sm:text-sm">
            A calm, complete view of everything you&apos;ve built.
          </p>
        </div>

        <div className="dashboard-actions">
          <Link href="/profile" aria-label="View household profiles" className="household-card">
            <span className="household-avatars">
              {HOUSEHOLD.map((member) => (
                <Avatar
                  key={member.name}
                  name={member.name}
                  color={member.color}
                  size="sm"
                  className="household-avatar"
                />
              ))}
            </span>
            <span className="household-copy">
              <span className="household-title">Household</span>
              <span className="household-meta">5 profiles · shared workspace</span>
            </span>
            <span className="household-chevron">
              <ChevronRight className="h-3 w-3" />
            </span>
          </Link>
          <div className="dashboard-action-buttons">
            <Button
              variant="outline"
              onClick={() => router.push("/accounts/transfers")}
              className="dashboard-secondary-action"
            >
              <ArrowLeftRight className="h-4 w-4" /> Transfer
            </Button>
            <Button onClick={() => router.push("/transactions?new=1")} className="dashboard-primary-action">
              <Plus className="h-4 w-4" /> Add transaction
            </Button>
          </div>
        </div>
      </section>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-extrabold tracking-tight text-ink">Your overview</h2>
          {editMode ? (
            <span className="rounded-full bg-accent/25 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-accent-strong dark:text-accent">
              Editing layout
            </span>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {editMode ? (
            <>
              <Dropdown
                label="Add widget"
                trigger={
                  <>
                    <Plus className="h-3.5 w-3.5" /> Add widget
                  </>
                }
                triggerClassName="h-8 gap-1.5 rounded-full border border-ink/15 px-3 text-[11px] font-bold text-ink hover:bg-ink/[0.03]"
                contentClassName="w-52"
              >
                <DropdownLabel>Hidden widgets</DropdownLabel>
                {hidden.length === 0 ? (
                  <p className="px-3 py-2 text-[10px] text-muted">All widgets are visible.</p>
                ) : (
                  hidden.map((widget) => (
                    <DropdownItem
                      key={widget.id}
                      icon={LayoutGrid}
                      onSelect={() =>
                        setPreferences({ dashboardWidgets: [...order, widget.id] })
                      }
                    >
                      {widget.title}
                    </DropdownItem>
                  ))
                )}
              </Dropdown>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setPreferences({ dashboardWidgets: DEFAULT_WIDGETS })}
                className="gap-1.5"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </Button>
            </>
          ) : null}
          <Button
            variant={editMode ? "accent" : "soft"}
            size="sm"
            onClick={() => setEditMode((value) => !value)}
            className="gap-1.5"
          >
            {editMode ? (
              <>
                <Check className="h-3.5 w-3.5" /> Done
              </>
            ) : (
              <>
                <Settings2 className="h-3.5 w-3.5" /> Customize
              </>
            )}
          </Button>
        </div>
      </div>

      {editMode ? (
        <p className="mb-3 text-[10px] font-medium text-muted">
          Drag cards to reorder, or use the arrows. Hide anything you don&apos;t need.
        </p>
      ) : null}

      {order.length === 0 ? (
        <EmptyState
          icon={LayoutGrid}
          title="Your dashboard is empty"
          description="Add widgets back to build your perfect overview."
          action={
            <Button size="sm" onClick={() => setPreferences({ dashboardWidgets: DEFAULT_WIDGETS })}>
              Restore default layout
            </Button>
          }
          className="bg-surface"
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-12">
          {order.map((id, index) => {
            const definition = WIDGET_MAP[id];
            if (!definition) return null;
            const Widget = definition.component;
            return (
              <div
                key={id}
                draggable={editMode}
                onDragStart={(event) => {
                  if (!editMode) return;
                  event.dataTransfer.setData("text/plain", id);
                  event.dataTransfer.effectAllowed = "move";
                  setDragging(id);
                }}
                onDragOver={(event) => {
                  if (editMode) event.preventDefault();
                }}
                onDrop={(event) => {
                  if (editMode) handleDrop(event, id);
                }}
                onDragEnd={() => setDragging(null)}
                className={cn(
                  definition.span,
                  "min-w-0 transition-opacity",
                  dragging === id && "opacity-40",
                )}
              >
                <div className="relative h-full">
                  {editMode ? (
                    <>
                      <div className="pointer-events-none absolute inset-0 z-10 rounded-card ring-2 ring-dashed ring-accent/70" />
                      <div className="absolute right-3 top-3 z-20 flex items-center gap-0.5 rounded-full bg-surface/95 p-1 shadow-pop">
                        <span
                          className="flex h-7 w-7 cursor-grab items-center justify-center text-muted active:cursor-grabbing"
                          title="Drag to reorder"
                        >
                          <GripVertical className="h-3.5 w-3.5" />
                        </span>
                        <button
                          type="button"
                          onClick={() => move(id, -1)}
                          disabled={index === 0}
                          aria-label={`Move ${definition.title} earlier`}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-muted transition hover:bg-ink/5 hover:text-ink disabled:opacity-30"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => move(id, 1)}
                          disabled={index === order.length - 1}
                          aria-label={`Move ${definition.title} later`}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-muted transition hover:bg-ink/5 hover:text-ink disabled:opacity-30"
                        >
                          <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setPreferences({
                              dashboardWidgets: order.filter((widgetId) => widgetId !== id),
                            })
                          }
                          aria-label={`Hide ${definition.title}`}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-muted transition hover:bg-negative/10 hover:text-negative"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </>
                  ) : null}
                  <div className={cn("h-full", editMode && "pointer-events-none select-none")}>
                    <Widget />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
