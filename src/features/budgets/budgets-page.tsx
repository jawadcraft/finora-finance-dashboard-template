"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { addMonths, addYears, format, subMonths, subYears } from "date-fns";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Pencil,
  PieChart,
  Plus,
  ShieldCheck,
  Trash2,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, SectionCard } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs } from "@/components/ui/tabs";
import { StatCard } from "@/components/finance/stat-card";
import { CategoryIcon } from "@/components/finance/icons";
import { Money } from "@/components/finance/money";
import { ChartTooltip } from "@/components/finance/chart-tooltip";
import { Drawer } from "@/components/ui/drawer";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Dropdown,
  DropdownItem,
  DropdownSeparator,
} from "@/components/ui/dropdown";
import { useFinanceStore } from "@/store/finance-store";
import { toast } from "@/store/ui-store";
import { budgetProgress } from "@/lib/selectors";
import { sum } from "@/lib/utils";
import type { Budget } from "@/lib/types";
import { BudgetForm } from "./budget-form";

export function BudgetsPage() {
  const router = useRouter();
  const budgets = useFinanceStore((state) => state.budgets);
  const transactions = useFinanceStore((state) => state.transactions);
  const deleteBudget = useFinanceStore((state) => state.deleteBudget);
  const [period, setPeriod] = useState<"monthly" | "yearly">("monthly");
  const [anchor, setAnchor] = useState(new Date());
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Budget | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Budget | null>(null);

  const visible = budgets.filter((budget) => budget.period === period);
  const progress = visible.map((budget) => ({
    budget,
    ...budgetProgress(budget, transactions, anchor),
  }));
  const totalLimit = sum(visible.map((budget) => budget.limit));
  const totalSpent = sum(progress.map((item) => item.spent));
  const remaining = totalLimit - totalSpent;
  const over = progress.filter((item) => item.over);
  const atRisk = progress.filter((item) => !item.over && item.percent >= 80);

  const chartData = [...progress]
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 6)
    .map((item) => ({
      name: item.budget.name,
      Budget: item.budget.limit,
      Spent: item.spent,
    }));

  const move = (direction: number) => {
    setAnchor((current) =>
      period === "monthly"
        ? direction > 0
          ? addMonths(current, 1)
          : subMonths(current, 1)
        : direction > 0
          ? addYears(current, 1)
          : subYears(current, 1),
    );
  };

  return (
    <div>
      <PageHeader
        title="Budgets"
        description="Set spending limits by category and watch them update as transactions land."
        breadcrumbs={[{ label: "Budgets" }]}
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
            className="btn-tight"
          >
            <Plus className="icon-md" /> Add budget
          </Button>
        }
      />

      <div className="stat-grid">
        <StatCard label="Total budget" value={<Money value={totalLimit} />} hint={`${visible.length} ${period} budgets`} icon={PieChart} />
        <StatCard label="Spent" value={<Money value={totalSpent} />} hint={`${totalLimit > 0 ? ((totalSpent / totalLimit) * 100).toFixed(0) : 0}% of plan`} icon={TrendingUp} accent="rgb(var(--sand))" />
        <StatCard label="Remaining" value={<Money value={remaining} />} hint={remaining < 0 ? "Over your plan" : "Still available"} icon={Wallet} />
        <StatCard
          label="Needs attention"
          value={over.length + atRisk.length}
          hint={`${over.length} over · ${atRisk.length} at risk`}
          icon={AlertTriangle}
          accent="rgb(var(--negative) / 0.16)"
        />
      </div>

      <div className="filter-bar filter-bar-roomy">
        <Tabs
          items={[
            { value: "monthly", label: "Monthly", count: budgets.filter((budget) => budget.period === "monthly").length },
            { value: "yearly", label: "Yearly", count: budgets.filter((budget) => budget.period === "yearly").length },
          ]}
          value={period}
          onValueChange={(value) => setPeriod(value as "monthly" | "yearly")}
          size="sm"
        />
        <div className="period-switcher">
          <button
            type="button"
            onClick={() => move(-1)}
            aria-label="Previous period"
            className="period-nav"
          >
            <ChevronLeft className="icon-sm" />
          </button>
          <span className="period-label">
            {period === "monthly" ? format(anchor, "MMMM yyyy") : format(anchor, "yyyy")}
          </span>
          <button
            type="button"
            onClick={() => move(1)}
            aria-label="Next period"
            className="period-nav"
          >
            <ChevronRight className="icon-sm" />
          </button>
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={PieChart}
          title={`No ${period} budgets yet`}
          description="Create a budget to start tracking category spending."
          action={
            <Button size="sm" onClick={() => setFormOpen(true)}>
              <Plus className="icon-sm" /> Add budget
            </Button>
          }
          className="empty-state-card"
        />
      ) : (
        <div className="budget-grid">
          {progress.map(({ budget, spent, remaining: left, percent, over: isOver }) => (
            <Card key={budget.id} className="budget-card">
              <div className="budget-card-head">
                <CategoryIcon category={budget.category} size="md" />
                <Dropdown
                  label={`Actions for ${budget.name}`}
                  trigger={<MoreHorizontal className="icon-md" />}
                  triggerClassName="widget-menu-trigger"
                  contentClassName="dropdown-panel-narrow"
                >
                  <DropdownItem
                    icon={Pencil}
                    onSelect={() => {
                      setEditing(budget);
                      setFormOpen(true);
                    }}
                  >
                    Edit budget
                  </DropdownItem>
                  <DropdownItem
                    icon={BarChart3}
                    onSelect={() => router.push(`/transactions?q=${encodeURIComponent(budget.category)}`)}
                  >
                    View spending
                  </DropdownItem>
                  <DropdownSeparator />
                  <DropdownItem icon={Trash2} destructive onSelect={() => setDeleteTarget(budget)}>
                    Delete budget
                  </DropdownItem>
                </Dropdown>
              </div>

              <div className="budget-card-title-row">
                <div className="budget-card-copy">
                  <p className="budget-card-name">{budget.name}</p>
                  <p className="budget-card-meta">
                    {budget.category} · {budget.period}
                  </p>
                </div>
                <Badge variant={isOver ? "negative" : percent >= 80 ? "warning" : "positive"}>
                  {percent.toFixed(0)}%
                </Badge>
              </div>

              <div className="budget-card-amounts">
                <Money value={spent} className="budget-card-spent" />
                <span className="budget-card-limit">
                  of <Money value={budget.limit} />
                </span>
              </div>
              <Progress
                value={percent}
                color={isOver ? "#BF5340" : percent >= 80 ? "#D9C56A" : budget.color}
                className="budget-card-progress"
                label={`${budget.name} budget used`}
              />
              <p className={`budget-card-status ${isOver ? "text-negative" : "text-muted"}`}>
                {isOver ? (
                  <>
                    <Money value={Math.abs(left)} /> over budget
                  </>
                ) : (
                  <>
                    <Money value={left} /> left
                  </>
                )}
              </p>
            </Card>
          ))}
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
            className="budget-add-card"
          >
            <span className="budget-add-icon">
              <Plus className="icon-md" />
            </span>
            <span className="budget-add-title">Create {period} budget</span>
            <span className="budget-add-hint">Set a category limit and track it</span>
          </button>
        </div>
      )}

      <div className="budget-charts">
        <SectionCard
          className="budget-chart-card"
          title="Budget vs actual"
          subtitle="Top categories for the selected period"
        >
          {chartData.length === 0 ? (
            <EmptyState icon={BarChart3} title="Nothing to compare yet" description="Add a budget first." compact />
          ) : (
            <>
              <div className="budget-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart accessibilityLayer data={chartData} layout="vertical" margin={{ top: 4, right: 12, left: 0, bottom: 0 }} barGap={3}>
                    <XAxis type="number" hide />
                    <YAxis
                      type="category"
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      width={84}
                      tick={{ fontSize: 9, fill: "rgb(var(--muted))", fontWeight: 600 }}
                    />
                    <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgb(var(--ink) / 0.03)" }} />
                    <Bar dataKey="Budget" name="Budget" fill="#E6E3DA" radius={[6, 6, 6, 6]} barSize={8} />
                    <Bar dataKey="Spent" name="Spent" fill="#8FB94E" radius={[6, 6, 6, 6]} barSize={8} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="budget-legend">
                <span className="budget-legend-item"><span className="budget-legend-dot budget-legend-dot-limit" /> Budget</span>
                <span className="budget-legend-item"><span className="budget-legend-dot budget-legend-dot-spent" /> Spent</span>
              </div>
            </>
          )}
        </SectionCard>

        <SectionCard
          className="budget-alerts-card"
          title="Alerts"
          subtitle="Budgets that need a look"
        >
          {over.length === 0 && atRisk.length === 0 ? (
            <div className="budget-alerts-empty">
              <ShieldCheck className="budget-alerts-empty-icon" />
              <p className="budget-alerts-empty-title">Everything is on track</p>
              <p className="budget-alerts-empty-text">No budgets are over or near their limit.</p>
            </div>
          ) : (
            <div className="budget-alerts-list">
              {[...over, ...atRisk].map((item) => (
                <button
                  key={item.budget.id}
                  type="button"
                  onClick={() => router.push(`/transactions?q=${encodeURIComponent(item.budget.category)}`)}
                  className="budget-alert"
                >
                  <span className={`budget-alert-icon ${item.over ? "bg-negative/15 text-negative" : "budget-alert-icon--risk dark:text-sand"}`}>
                    <AlertTriangle />
                  </span>
                  <span className="budget-alert-copy">
                    <span className="budget-alert-name">{item.budget.name}</span>
                    <span className="budget-alert-meta">
                      {item.percent.toFixed(0)}% used ·{" "}
                      {item.over ? "over limit" : "approaching limit"}
                    </span>
                  </span>
                  <Money value={item.spent} className="budget-alert-amount" />
                </button>
              ))}
              <p className="budget-alerts-note">
                Alerts come from your live transaction data, not external notifications.
              </p>
            </div>
          )}
        </SectionCard>
      </div>

      <Drawer
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        title={editing ? "Edit budget" : "Create budget"}
        description="Budgets are measured against transactions in the matching category."
      >
        <BudgetForm
          key={editing?.id ?? "new"}
          budget={editing}
          onSaved={() => {
            setFormOpen(false);
            setEditing(null);
          }}
          onCancel={() => {
            setFormOpen(false);
            setEditing(null);
          }}
        />
      </Drawer>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title={`Delete ${deleteTarget?.name ?? "budget"}?`}
        description="Transactions are untouched; only the budget and its progress tracking are removed."
        confirmLabel="Delete budget"
        onConfirm={() => {
          if (deleteTarget) {
            deleteBudget(deleteTarget.id);
            toast.success("Budget deleted");
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
}
