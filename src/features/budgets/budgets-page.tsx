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
            className="gap-1.5"
          >
            <Plus className="h-4 w-4" /> Add budget
          </Button>
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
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

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Tabs
          items={[
            { value: "monthly", label: "Monthly", count: budgets.filter((budget) => budget.period === "monthly").length },
            { value: "yearly", label: "Yearly", count: budgets.filter((budget) => budget.period === "yearly").length },
          ]}
          value={period}
          onValueChange={(value) => setPeriod(value as "monthly" | "yearly")}
          size="sm"
        />
        <div className="flex items-center gap-1 rounded-full bg-surface p-1 shadow-card">
          <button
            type="button"
            onClick={() => move(-1)}
            aria-label="Previous period"
            className="flex h-7 w-7 items-center justify-center rounded-full text-muted transition hover:bg-ink/5 hover:text-ink"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-28 text-center text-[10px] font-bold text-ink">
            {period === "monthly" ? format(anchor, "MMMM yyyy") : format(anchor, "yyyy")}
          </span>
          <button
            type="button"
            onClick={() => move(1)}
            aria-label="Next period"
            className="flex h-7 w-7 items-center justify-center rounded-full text-muted transition hover:bg-ink/5 hover:text-ink"
          >
            <ChevronRight className="h-3.5 w-3.5" />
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
              <Plus className="h-3.5 w-3.5" /> Add budget
            </Button>
          }
          className="bg-surface"
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {progress.map(({ budget, spent, remaining: left, percent, over: isOver }) => (
            <Card key={budget.id} className="p-5">
              <div className="flex items-start justify-between">
                <CategoryIcon category={budget.category} size="md" />
                <Dropdown
                  label={`Actions for ${budget.name}`}
                  trigger={<MoreHorizontal className="h-4 w-4" />}
                  triggerClassName="h-8 w-8 text-muted hover:bg-ink/5 hover:text-ink"
                  contentClassName="w-44"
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

              <div className="mt-4 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-[12px] font-extrabold text-ink">{budget.name}</p>
                  <p className="mt-0.5 text-[9px] font-medium text-muted">
                    {budget.category} · {budget.period}
                  </p>
                </div>
                <Badge variant={isOver ? "negative" : percent >= 80 ? "warning" : "positive"}>
                  {percent.toFixed(0)}%
                </Badge>
              </div>

              <div className="mt-4 flex items-end justify-between gap-2">
                <Money value={spent} className="text-xl font-extrabold text-ink" />
                <span className="text-[9px] font-medium text-muted">
                  of <Money value={budget.limit} />
                </span>
              </div>
              <Progress
                value={percent}
                color={isOver ? "#BF5340" : percent >= 80 ? "#D9C56A" : budget.color}
                className="mt-2"
                label={`${budget.name} budget used`}
              />
              <p className={`mt-2 text-[9px] font-semibold ${isOver ? "text-negative" : "text-muted"}`}>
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
            className="flex min-h-[196px] flex-col items-center justify-center gap-2 rounded-card border border-dashed border-ink/15 bg-surface/50 text-muted transition hover:border-accent-strong/50 hover:bg-accent/[0.04] hover:text-ink"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink/[0.04]">
              <Plus className="h-4 w-4" />
            </span>
            <span className="text-[11px] font-bold">Create {period} budget</span>
            <span className="text-[9px]">Set a category limit and track it</span>
          </button>
        </div>
      )}

      <div className="mt-4 grid gap-4 xl:grid-cols-12">
        <SectionCard
          className="xl:col-span-7"
          title="Budget vs actual"
          subtitle="Top categories for the selected period"
        >
          {chartData.length === 0 ? (
            <EmptyState icon={BarChart3} title="Nothing to compare yet" description="Add a budget first." compact />
          ) : (
            <>
              <div className="h-[260px]">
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
              <div className="mt-2 flex items-center justify-center gap-4 text-[9px] font-semibold text-muted">
                <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[#E6E3DA]" /> Budget</span>
                <span className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-[#8FB94E]" /> Spent</span>
              </div>
            </>
          )}
        </SectionCard>

        <SectionCard
          className="xl:col-span-5"
          title="Alerts"
          subtitle="Budgets that need a look"
        >
          {over.length === 0 && atRisk.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl bg-positive/10 px-4 py-8 text-center">
              <ShieldCheck className="h-6 w-6 text-positive" />
              <p className="mt-2 text-xs font-bold text-ink">Everything is on track</p>
              <p className="mt-1 text-[10px] text-muted">No budgets are over or near their limit.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {[...over, ...atRisk].map((item) => (
                <button
                  key={item.budget.id}
                  type="button"
                  onClick={() => router.push(`/transactions?q=${encodeURIComponent(item.budget.category)}`)}
                  className="flex w-full items-center gap-3 rounded-2xl bg-ink/[0.03] p-3 text-left transition hover:bg-ink/[0.06]"
                >
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${item.over ? "bg-negative/15 text-negative" : "bg-sand/50 text-[#7A5E1E] dark:text-sand"}`}>
                    <AlertTriangle className="h-3.5 w-3.5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[11px] font-bold text-ink">{item.budget.name}</span>
                    <span className="block text-[9px] text-muted">
                      {item.percent.toFixed(0)}% used ·{" "}
                      {item.over ? "over limit" : "approaching limit"}
                    </span>
                  </span>
                  <Money value={item.spent} className="text-[10px] font-extrabold text-ink" />
                </button>
              ))}
              <p className="pt-1 text-center text-[9px] text-muted">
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
