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
  { id: "balance", title: "Balance statistics", span: "dash-widget-span", component: BalanceWidget },
  { id: "card", title: "Bank card", span: "dash-widget-span", component: BankCardWidget },
  { id: "gauge", title: "Analytics gauge", span: "dash-widget-span", component: GaugeWidget },
  { id: "transactions", title: "Last transactions", span: "dash-widget-span", component: TransactionsWidget },
  { id: "split", title: "Expenses & income", span: "dash-widget-span", component: SplitWidget },
  { id: "cashflow", title: "Cash flow", span: "dash-widget-span", component: CashflowWidget },
  { id: "premium", title: "Premium promo", span: "dash-widget-span", component: PremiumWidget },
  { id: "goals", title: "Financial goals", span: "dash-widget-span", component: GoalsWidget },
  { id: "spending", title: "Spending breakdown", span: "dash-widget-span", component: SpendingWidget },
  { id: "accounts", title: "Accounts", span: "dash-widget-span", component: AccountsWidget },
  { id: "quick", title: "Quick actions", span: "dash-widget-span", component: QuickWidget },
  { id: "performance", title: "Monthly performance", span: "dash-widget-span", component: PerformanceWidget },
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
      <section className="dash-hero">
        <div className="dash-hero-copy">
          <p className="eyebrow dash-hero-eyebrow">Your money, in focus</p>
          <h1 className="dash-hero-title">
            Hello, <span className="dash-hero-name">{firstName}</span>
          </h1>
          <p className="dash-hero-lede">A calm, complete view of everything you&apos;ve built.</p>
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
              <ChevronRight className="icon-xs" />
            </span>
          </Link>
          <div className="dashboard-action-buttons">
            <Button variant="outline" onClick={() => router.push("/accounts/transfers")}>
              <ArrowLeftRight className="icon-md" /> Transfer
            </Button>
            <Button onClick={() => router.push("/transactions?new=1")}>
              <Plus className="icon-md" /> Add transaction
            </Button>
          </div>
        </div>
      </section>

      <div className="dash-overview-bar">
        <div className="dash-overview-heading">
          <h2 className="dash-overview-title">Your overview</h2>
          {editMode ? <span className="dash-edit-badge">Editing layout</span> : null}
        </div>
        <div className="dash-overview-tools">
          {editMode ? (
            <>
              <Dropdown
                label="Add widget"
                trigger={
                  <>
                    <Plus className="icon-sm" /> Add widget
                  </>
                }
                triggerClassName="dash-add-widget"
                contentClassName="dash-add-widget-menu"
              >
                <DropdownLabel>Hidden widgets</DropdownLabel>
                {hidden.length === 0 ? (
                  <p className="dash-hidden-note">All widgets are visible.</p>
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
                className="btn-tight"
              >
                <RotateCcw className="icon-sm" /> Reset
              </Button>
            </>
          ) : null}
          <Button
            variant={editMode ? "accent" : "soft"}
            size="sm"
            onClick={() => setEditMode((value) => !value)}
            className="btn-tight"
          >
            {editMode ? (
              <>
                <Check className="icon-sm" /> Done
              </>
            ) : (
              <>
                <Settings2 className="icon-sm" /> Customize
              </>
            )}
          </Button>
        </div>
      </div>

      {editMode ? (
        <p className="dash-hint">Drag cards to reorder, or use the arrows. Hide anything you don&apos;t need.</p>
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
          className="empty-state-card"
        />
      ) : (
        <div className="dash-widget-grid">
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
                  "dash-widget",
                  dragging === id && "is-dragging",
                )}
              >
                <div className="dash-widget-frame">
                  {editMode ? (
                    <>
                      <div className="dash-widget-outline ring-dashed" />
                      <div className="dash-widget-toolbar">
                        <span className="dash-widget-grip" title="Drag to reorder">
                          <GripVertical className="icon-sm" />
                        </span>
                        <button
                          type="button"
                          onClick={() => move(id, -1)}
                          disabled={index === 0}
                          aria-label={`Move ${definition.title} earlier`}
                          className="dash-widget-tool"
                        >
                          <ChevronLeft className="icon-sm" />
                        </button>
                        <button
                          type="button"
                          onClick={() => move(id, 1)}
                          disabled={index === order.length - 1}
                          aria-label={`Move ${definition.title} later`}
                          className="dash-widget-tool"
                        >
                          <ChevronRight className="icon-sm" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setPreferences({
                              dashboardWidgets: order.filter((widgetId) => widgetId !== id),
                            })
                          }
                          aria-label={`Hide ${definition.title}`}
                          className="dash-widget-tool dash-widget-tool-danger"
                        >
                          <X className="icon-sm" />
                        </button>
                      </div>
                    </>
                  ) : null}
                  <div className={cn("dash-widget-body", editMode && "dash-widget-body-editing")}>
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
