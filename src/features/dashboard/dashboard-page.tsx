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
  { id: "balance", title: "Balance statistics", span: "fin-md-col-span-1 fin-xl-col-span-6", component: BalanceWidget },
  { id: "card", title: "Bank card", span: "fin-md-col-span-1 fin-xl-col-span-6", component: BankCardWidget },
  { id: "gauge", title: "Analytics gauge", span: "fin-md-col-span-1 fin-xl-col-span-6", component: GaugeWidget },
  { id: "transactions", title: "Last transactions", span: "fin-md-col-span-1 fin-xl-col-span-6", component: TransactionsWidget },
  { id: "split", title: "Expenses & income", span: "fin-md-col-span-1 fin-xl-col-span-6", component: SplitWidget },
  { id: "cashflow", title: "Cash flow", span: "fin-md-col-span-1 fin-xl-col-span-6", component: CashflowWidget },
  { id: "premium", title: "Premium promo", span: "fin-md-col-span-1 fin-xl-col-span-6", component: PremiumWidget },
  { id: "goals", title: "Financial goals", span: "fin-md-col-span-1 fin-xl-col-span-6", component: GoalsWidget },
  { id: "spending", title: "Spending breakdown", span: "fin-md-col-span-1 fin-xl-col-span-6", component: SpendingWidget },
  { id: "accounts", title: "Accounts", span: "fin-md-col-span-1 fin-xl-col-span-6", component: AccountsWidget },
  { id: "quick", title: "Quick actions", span: "fin-md-col-span-1 fin-xl-col-span-6", component: QuickWidget },
  { id: "performance", title: "Monthly performance", span: "fin-md-col-span-1 fin-xl-col-span-6", component: PerformanceWidget },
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
      <section className="fin-mb-7 fin-flex fin-flex-col fin-gap-5 fin-xl-flex-row fin-xl-items-end fin-xl-justify-between">
        <div className="fin-min-w-0">
          <p className="fin-eyebrow fin-mb-2">Your money, in focus</p>
          <h1 className="fin-font-display fin-text-36px fin-font-semibold fin-leading-1-03 fin-tracking-0-03em fin-text-ink fin-sm-text-46px">
            Hello,{" "}
            <span className="fin-text-accent-strong fin-dark-text-accent">{firstName}</span>
          </h1>
          <p className="fin-mt-2 fin-text-xs fin-font-medium fin-text-muted fin-sm-text-sm">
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
              <ChevronRight className="fin-h-3 fin-w-3" />
            </span>
          </Link>
          <div className="dashboard-action-buttons">
            <Button
              variant="outline"
              onClick={() => router.push("/accounts/transfers")}
              className="dashboard-secondary-action"
            >
              <ArrowLeftRight className="fin-h-4 fin-w-4" /> Transfer
            </Button>
            <Button onClick={() => router.push("/transactions?new=1")} className="dashboard-primary-action">
              <Plus className="fin-h-4 fin-w-4" /> Add transaction
            </Button>
          </div>
        </div>
      </section>

      <div className="fin-mb-4 fin-flex fin-flex-wrap fin-items-center fin-justify-between fin-gap-2">
        <div className="fin-flex fin-items-center fin-gap-2">
          <h2 className="fin-text-sm fin-font-extrabold fin-tracking-tight fin-text-ink">Your overview</h2>
          {editMode ? (
            <span className="fin-rounded-full fin-bg-accent-25 fin-px-2 fin-py-0-5 fin-text-9px fin-font-bold fin-uppercase fin-tracking-0-08em fin-text-accent-strong fin-dark-text-accent">
              Editing layout
            </span>
          ) : null}
        </div>
        <div className="fin-flex fin-flex-wrap fin-items-center fin-gap-1-5">
          {editMode ? (
            <>
              <Dropdown
                label="Add widget"
                trigger={
                  <>
                    <Plus className="fin-h-3-5 fin-w-3-5" /> Add widget
                  </>
                }
                triggerClassName="fin-h-8 fin-gap-1-5 fin-rounded-full fin-border fin-border-ink-15 fin-px-3 fin-text-11px fin-font-bold fin-text-ink fin-hover-bg-ink-0-03"
                contentClassName="fin-w-52"
              >
                <DropdownLabel>Hidden widgets</DropdownLabel>
                {hidden.length === 0 ? (
                  <p className="fin-px-3 fin-py-2 fin-text-10px fin-text-muted">All widgets are visible.</p>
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
                className="fin-gap-1-5"
              >
                <RotateCcw className="fin-h-3-5 fin-w-3-5" /> Reset
              </Button>
            </>
          ) : null}
          <Button
            variant={editMode ? "accent" : "soft"}
            size="sm"
            onClick={() => setEditMode((value) => !value)}
            className="fin-gap-1-5"
          >
            {editMode ? (
              <>
                <Check className="fin-h-3-5 fin-w-3-5" /> Done
              </>
            ) : (
              <>
                <Settings2 className="fin-h-3-5 fin-w-3-5" /> Customize
              </>
            )}
          </Button>
        </div>
      </div>

      {editMode ? (
        <p className="fin-mb-3 fin-text-10px fin-font-medium fin-text-muted">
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
          className="fin-bg-surface"
        />
      ) : (
        <div className="fin-grid fin-grid-cols-1 fin-gap-4 fin-md-grid-cols-2 fin-xl-grid-cols-12">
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
                  "fin-min-w-0 fin-transition-opacity",
                  dragging === id && "fin-opacity-40",
                )}
              >
                <div className="fin-relative fin-h-full">
                  {editMode ? (
                    <>
                      <div className="fin-pointer-events-none fin-absolute fin-inset-0 fin-z-10 fin-rounded-card fin-ring-2 ring-dashed fin-ring-accent-70" />
                      <div className="fin-absolute fin-right-3 fin-top-3 fin-z-20 fin-flex fin-items-center fin-gap-0-5 fin-rounded-full fin-bg-surface-95 fin-p-1 fin-shadow-pop">
                        <span
                          className="fin-flex fin-h-7 fin-w-7 fin-cursor-grab fin-items-center fin-justify-center fin-text-muted fin-active-cursor-grabbing"
                          title="Drag to reorder"
                        >
                          <GripVertical className="fin-h-3-5 fin-w-3-5" />
                        </span>
                        <button
                          type="button"
                          onClick={() => move(id, -1)}
                          disabled={index === 0}
                          aria-label={`Move ${definition.title} earlier`}
                          className="fin-flex fin-h-7 fin-w-7 fin-items-center fin-justify-center fin-rounded-full fin-text-muted fin-transition fin-hover-bg-ink-5 fin-hover-text-ink fin-disabled-opacity-30"
                        >
                          <ChevronLeft className="fin-h-3-5 fin-w-3-5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => move(id, 1)}
                          disabled={index === order.length - 1}
                          aria-label={`Move ${definition.title} later`}
                          className="fin-flex fin-h-7 fin-w-7 fin-items-center fin-justify-center fin-rounded-full fin-text-muted fin-transition fin-hover-bg-ink-5 fin-hover-text-ink fin-disabled-opacity-30"
                        >
                          <ChevronRight className="fin-h-3-5 fin-w-3-5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setPreferences({
                              dashboardWidgets: order.filter((widgetId) => widgetId !== id),
                            })
                          }
                          aria-label={`Hide ${definition.title}`}
                          className="fin-flex fin-h-7 fin-w-7 fin-items-center fin-justify-center fin-rounded-full fin-text-muted fin-transition fin-hover-bg-negative-10 fin-hover-text-negative"
                        >
                          <X className="fin-h-3-5 fin-w-3-5" />
                        </button>
                      </div>
                    </>
                  ) : null}
                  <div className={cn("fin-h-full", editMode && "fin-pointer-events-none fin-select-none")}>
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
