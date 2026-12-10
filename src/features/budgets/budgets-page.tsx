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
            className="fin-gap-1-5"
          >
            <Plus className="fin-h-4 fin-w-4" /> Add budget
          </Button>
        }
      />

      <div className="fin-mb-4 fin-grid fin-grid-cols-1 fin-gap-3 fin-sm-grid-cols-2 fin-xl-grid-cols-4">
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

      <div className="fin-mb-4 fin-flex fin-flex-wrap fin-items-center fin-justify-between fin-gap-3">
        <Tabs
          items={[
            { value: "monthly", label: "Monthly", count: budgets.filter((budget) => budget.period === "monthly").length },
            { value: "yearly", label: "Yearly", count: budgets.filter((budget) => budget.period === "yearly").length },
          ]}
          value={period}
          onValueChange={(value) => setPeriod(value as "monthly" | "yearly")}
          size="sm"
        />
        <div className="fin-flex fin-items-center fin-gap-1 fin-rounded-full fin-bg-surface fin-p-1 fin-shadow-card">
          <button
            type="button"
            onClick={() => move(-1)}
            aria-label="Previous period"
            className="fin-flex fin-h-7 fin-w-7 fin-items-center fin-justify-center fin-rounded-full fin-text-muted fin-transition fin-hover-bg-ink-5 fin-hover-text-ink"
          >
            <ChevronLeft className="fin-h-3-5 fin-w-3-5" />
          </button>
          <span className="fin-min-w-28 fin-text-center fin-text-10px fin-font-bold fin-text-ink">
            {period === "monthly" ? format(anchor, "MMMM yyyy") : format(anchor, "yyyy")}
          </span>
          <button
            type="button"
            onClick={() => move(1)}
            aria-label="Next period"
            className="fin-flex fin-h-7 fin-w-7 fin-items-center fin-justify-center fin-rounded-full fin-text-muted fin-transition fin-hover-bg-ink-5 fin-hover-text-ink"
          >
            <ChevronRight className="fin-h-3-5 fin-w-3-5" />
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
              <Plus className="fin-h-3-5 fin-w-3-5" /> Add budget
            </Button>
          }
          className="fin-bg-surface"
        />
      ) : (
        <div className="fin-grid fin-grid-cols-1 fin-gap-3 fin-md-grid-cols-2">
          {progress.map(({ budget, spent, remaining: left, percent, over: isOver }) => (
            <Card key={budget.id} className="fin-p-5">
              <div className="fin-flex fin-items-start fin-justify-between">
                <CategoryIcon category={budget.category} size="md" />
                <Dropdown
                  label={`Actions for ${budget.name}`}
                  trigger={<MoreHorizontal className="fin-h-4 fin-w-4" />}
                  triggerClassName="fin-h-8 fin-w-8 fin-text-muted fin-hover-bg-ink-5 fin-hover-text-ink"
                  contentClassName="fin-w-44"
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

              <div className="fin-mt-4 fin-flex fin-items-start fin-justify-between fin-gap-2">
                <div className="fin-min-w-0">
                  <p className="fin-truncate fin-text-12px fin-font-extrabold fin-text-ink">{budget.name}</p>
                  <p className="fin-mt-0-5 fin-text-9px fin-font-medium fin-text-muted">
                    {budget.category} · {budget.period}
                  </p>
                </div>
                <Badge variant={isOver ? "negative" : percent >= 80 ? "warning" : "positive"}>
                  {percent.toFixed(0)}%
                </Badge>
              </div>

              <div className="fin-mt-4 fin-flex fin-items-end fin-justify-between fin-gap-2">
                <Money value={spent} className="fin-text-xl fin-font-extrabold fin-text-ink" />
                <span className="fin-text-9px fin-font-medium fin-text-muted">
                  of <Money value={budget.limit} />
                </span>
              </div>
              <Progress
                value={percent}
                color={isOver ? "#BF5340" : percent >= 80 ? "#D9C56A" : budget.color}
                className="fin-mt-2"
                label={`${budget.name} budget used`}
              />
              <p className={`fin-mt-2 fin-text-9px fin-font-semibold ${isOver ? "text-negative" : "text-muted"}`}>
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
            className="fin-flex fin-min-h-196px fin-flex-col fin-items-center fin-justify-center fin-gap-2 fin-rounded-card fin-border fin-border-dashed fin-border-ink-15 fin-bg-surface-50 fin-text-muted fin-transition fin-hover-border-accent-strong-50 fin-hover-bg-accent-0-04 fin-hover-text-ink"
          >
            <span className="fin-flex fin-h-10 fin-w-10 fin-items-center fin-justify-center fin-rounded-full fin-bg-ink-0-04">
              <Plus className="fin-h-4 fin-w-4" />
            </span>
            <span className="fin-text-11px fin-font-bold">Create {period} budget</span>
            <span className="fin-text-9px">Set a category limit and track it</span>
          </button>
        </div>
      )}

      <div className="fin-mt-4 fin-grid fin-gap-4 fin-xl-grid-cols-12">
        <SectionCard
          className="fin-xl-col-span-7"
          title="Budget vs actual"
          subtitle="Top categories for the selected period"
        >
          {chartData.length === 0 ? (
            <EmptyState icon={BarChart3} title="Nothing to compare yet" description="Add a budget first." compact />
          ) : (
            <>
              <div className="fin-h-260px">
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
              <div className="fin-mt-2 fin-flex fin-items-center fin-justify-center fin-gap-4 fin-text-9px fin-font-semibold fin-text-muted">
                <span className="fin-flex fin-items-center fin-gap-1-5"><span className="fin-h-1-5 fin-w-1-5 fin-rounded-full fin-bg-e6e3da" /> Budget</span>
                <span className="fin-flex fin-items-center fin-gap-1-5"><span className="fin-h-1-5 fin-w-1-5 fin-rounded-full fin-bg-8fb94e" /> Spent</span>
              </div>
            </>
          )}
        </SectionCard>

        <SectionCard
          className="fin-xl-col-span-5"
          title="Alerts"
          subtitle="Budgets that need a look"
        >
          {over.length === 0 && atRisk.length === 0 ? (
            <div className="fin-flex fin-flex-col fin-items-center fin-rounded-2xl fin-bg-positive-10 fin-px-4 fin-py-8 fin-text-center">
              <ShieldCheck className="fin-h-6 fin-w-6 fin-text-positive" />
              <p className="fin-mt-2 fin-text-xs fin-font-bold fin-text-ink">Everything is on track</p>
              <p className="fin-mt-1 fin-text-10px fin-text-muted">No budgets are over or near their limit.</p>
            </div>
          ) : (
            <div className="fin-space-y-2">
              {[...over, ...atRisk].map((item) => (
                <button
                  key={item.budget.id}
                  type="button"
                  onClick={() => router.push(`/transactions?q=${encodeURIComponent(item.budget.category)}`)}
                  className="fin-flex fin-w-full fin-items-center fin-gap-3 fin-rounded-2xl fin-bg-ink-0-03 fin-p-3 fin-text-left fin-transition fin-hover-bg-ink-0-06"
                >
                  <span className={`fin-flex fin-h-8 fin-w-8 fin-shrink-0 fin-items-center fin-justify-center fin-rounded-xl ${item.over ? "bg-negative/15 text-negative" : "bg-sand/50 fin-text-7a5e1e dark:text-sand"}`}>
                    <AlertTriangle className="fin-h-3-5 fin-w-3-5" />
                  </span>
                  <span className="fin-min-w-0 fin-flex-1">
                    <span className="fin-block fin-truncate fin-text-11px fin-font-bold fin-text-ink">{item.budget.name}</span>
                    <span className="fin-block fin-text-9px fin-text-muted">
                      {item.percent.toFixed(0)}% used ·{" "}
                      {item.over ? "over limit" : "approaching limit"}
                    </span>
                  </span>
                  <Money value={item.spent} className="fin-text-10px fin-font-extrabold fin-text-ink" />
                </button>
              ))}
              <p className="fin-pt-1 fin-text-center fin-text-9px fin-text-muted">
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
